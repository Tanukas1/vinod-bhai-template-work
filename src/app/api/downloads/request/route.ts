import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2/promise';
import { execSql, queryOne, queryRows } from '@/lib/db';
import { createNotification, requireCustomerUser } from '@/lib/auth';
import { verifySameOrigin } from '@/lib/security';

export async function GET() {
  const auth = await requireCustomerUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const requests = await queryRows<RowDataPacket[]>(
    `SELECT dr.*, t.title AS template_title
     FROM download_requests dr
     LEFT JOIN templates t ON t.id = dr.template_id
     WHERE dr.user_id = ?
     ORDER BY dr.created_at DESC`,
    [auth.user.id]
  );
  return NextResponse.json({ requests });
}

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  }
  const auth = await requireCustomerUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await req.json()) as {
    templateId?: number;
    projectId?: number | null;
    requestedFormat?: string;
    userNote?: string;
  };

  if (!body.templateId) {
    return NextResponse.json({ error: 'templateId is required.' }, { status: 422 });
  }

  const tpl = await queryOne<RowDataPacket & { id: number; title: string }>(
    "SELECT id, title FROM templates WHERE id = ? AND status = 'published' AND deleted_at IS NULL LIMIT 1",
    [body.templateId]
  );
  if (!tpl) {
    return NextResponse.json({ error: 'Template not found.' }, { status: 404 });
  }

  const pending = await queryOne<RowDataPacket & { id: number }>(
    "SELECT id FROM download_requests WHERE user_id = ? AND template_id = ? AND status = 'pending' LIMIT 1",
    [auth.user.id, tpl.id]
  );
  if (pending) {
    return NextResponse.json({
      ok: true,
      requestId: pending.id,
      message: 'You already have a pending request for this template.',
    });
  }

  const res = await execSql(
    `INSERT INTO download_requests (user_id, template_id, project_id, requested_format, user_note, status)
     VALUES (?, ?, ?, ?, ?, 'pending')`,
    [
      auth.user.id,
      tpl.id,
      body.projectId ?? null,
      (body.requestedFormat || 'mp4').slice(0, 20),
      (body.userNote || '').trim().slice(0, 600),
    ]
  );

  await createNotification({
    audience: 'admin',
    type: 'download_request',
    title: 'New Download Approval Request',
    message: `${auth.user.fullName} requested download access for "${tpl.title}".`,
    linkUrl: '/admin/downloads',
  });

  return NextResponse.json({
    ok: true,
    requestId: res.insertId,
    message: 'Download request submitted for administrator review.',
  });
}
