import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2/promise';
import { execSql, queryOne } from '@/lib/db';
import { requireCustomerUser } from '@/lib/auth';
import { verifySameOrigin } from '@/lib/security';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  }
  const auth = await requireCustomerUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const projectId = Number(id);
  const existing = await queryOne<RowDataPacket>(
    'SELECT * FROM user_projects WHERE id = ? AND user_id = ? AND deleted_at IS NULL LIMIT 1',
    [projectId, auth.user.id]
  );

  if (!existing) {
    return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
  }

  const body = (await req.json()) as { action?: 'rename' | 'duplicate'; title?: string };

  if (body.action === 'duplicate') {
    const asJsonOrNull = (val: unknown) => {
      if (val === null || val === undefined) return null;
      return typeof val === 'string' ? val : JSON.stringify(val);
    };
    const res = await execSql(
      `INSERT INTO user_projects (user_id, template_id, kind, title, custom_data_json, graphic_data_json, video_data_json, thumbnail_url, render_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        auth.user.id,
        existing.template_id,
        existing.kind,
        `${existing.title} (Copy)`.slice(0, 190),
        asJsonOrNull(existing.custom_data_json),
        asJsonOrNull(existing.graphic_data_json),
        asJsonOrNull(existing.video_data_json),
        existing.thumbnail_url,
        existing.render_status,
      ]
    );
    return NextResponse.json({ ok: true, duplicatedId: res.insertId });
  }

  if (body.title?.trim()) {
    await execSql('UPDATE user_projects SET title = ? WHERE id = ? AND user_id = ?', [
      body.title.trim().slice(0, 190),
      projectId,
      auth.user.id,
    ]);
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  }
  const auth = await requireCustomerUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const projectId = Number(id);
  const res = await execSql(
    'UPDATE user_projects SET deleted_at = NOW() WHERE id = ? AND user_id = ? AND deleted_at IS NULL',
    [projectId, auth.user.id]
  );

  if (res.affectedRows === 0) {
    return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
