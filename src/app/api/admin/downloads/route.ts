import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2/promise';
import { execSql, queryOne, queryRows } from '@/lib/db';
import { createNotification, logAdminActivity, requireAdminUser } from '@/lib/auth';
import { getClientIp, verifySameOrigin } from '@/lib/security';

export async function GET() {
  const auth = await requireAdminUser('downloads.view');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const requests = await queryRows<RowDataPacket[]>(
    `SELECT dr.*, u.full_name, u.email, t.title AS template_title, t.kind,
            a.full_name AS reviewed_by_name
     FROM download_requests dr
     INNER JOIN users u ON u.id = dr.user_id
     INNER JOIN templates t ON t.id = dr.template_id
     LEFT JOIN users a ON a.id = dr.admin_id
     ORDER BY FIELD(dr.status, 'pending', 'approved', 'rejected', 'revoked'), dr.created_at DESC`
  );

  const logs = await queryRows<RowDataPacket[]>(
    `SELECT d.*, u.full_name, u.email, t.title AS template_title, t.kind
     FROM downloads d
     LEFT JOIN users u ON u.id = d.user_id
     LEFT JOIN templates t ON t.id = d.template_id
     ORDER BY d.created_at DESC
     LIMIT 80`
  );

  const templates = await queryRows<RowDataPacket[]>(
    `SELECT id, title, kind, access_tier, allow_preview, allow_editing, allow_saving,
            allow_download, allow_png, allow_jpg, allow_pdf, allow_video, watermark_preview, downloads_count
     FROM templates
     WHERE deleted_at IS NULL
     ORDER BY updated_at DESC`
  );

  return NextResponse.json({ requests, logs, templates });
}

export async function PATCH(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  }
  const auth = await requireAdminUser('downloads.approve');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await req.json()) as {
    requestId?: number;
    decision?: 'approved' | 'rejected' | 'revoked';
    adminNote?: string;
  };

  if (!body.requestId || !body.decision) {
    return NextResponse.json({ error: 'requestId and decision are required.' }, { status: 422 });
  }

  const reqRow = await queryOne<RowDataPacket & { user_id: number; template_id: number }>(
    'SELECT user_id, template_id FROM download_requests WHERE id = ? LIMIT 1',
    [body.requestId]
  );
  if (!reqRow) {
    return NextResponse.json({ error: 'Download request not found.' }, { status: 404 });
  }

  await execSql(
    `UPDATE download_requests
     SET status = ?, admin_id = ?, admin_note = ?, reviewed_at = NOW()
     WHERE id = ?`,
    [body.decision, auth.admin.id, (body.adminNote || '').trim(), body.requestId]
  );

  await logAdminActivity({
    adminUserId: auth.admin.id,
    adminName: auth.admin.fullName,
    action: `DOWNLOAD_REQUEST_${body.decision.toUpperCase()}`,
    targetType: 'download_request',
    targetId: body.requestId,
    details: { userId: reqRow.user_id, templateId: reqRow.template_id, note: body.adminNote },
    result: 'success',
    ipAddress: getClientIp(req),
  });

  await createNotification({
    audience: 'user',
    userId: reqRow.user_id,
    type: `download_${body.decision}`,
    title: `Download Request ${body.decision.charAt(0).toUpperCase() + body.decision.slice(1)}`,
    message:
      body.decision === 'approved'
        ? 'Your template download request was approved by the administrator.'
        : body.decision === 'revoked'
        ? 'Your future download access for this template has been revoked.'
        : 'Your template download request was declined.',
    linkUrl: '/my-designs',
  });

  return NextResponse.json({ ok: true });
}
