import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2/promise';
import { execSql, queryOne, queryRows } from '@/lib/db';
import { requireCustomerUser } from '@/lib/auth';
import { verifySameOrigin } from '@/lib/security';

export async function GET() {
  const auth = await requireCustomerUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const projects = await queryRows<RowDataPacket[]>(
    `SELECT p.*, t.title AS template_title, t.access_tier, t.allow_download, t.allow_editing
     FROM user_projects p
     LEFT JOIN templates t ON t.id = p.template_id
     WHERE p.user_id = ? AND p.deleted_at IS NULL
     ORDER BY p.updated_at DESC`,
    [auth.user.id]
  );

  return NextResponse.json({ projects });
}

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }
  const auth = await requireCustomerUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: {
    projectId?: number;
    templateId?: number;
    kind?: 'graphic' | 'video' | 'wedding_invitation';
    title?: string;
    customData?: Record<string, unknown>;
    graphicData?: Record<string, unknown>;
    videoData?: Record<string, unknown>;
    thumbnailUrl?: string;
    renderStatus?: 'draft' | 'saved' | 'render_pending_integration';
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request.' }, { status: 400 });
  }

  if (body.templateId) {
    const tpl = await queryOne<RowDataPacket & { allow_editing: number; allow_saving: number }>(
      'SELECT allow_editing, allow_saving FROM templates WHERE id = ? AND deleted_at IS NULL LIMIT 1',
      [body.templateId]
    );
    if (tpl && (!tpl.allow_editing || !tpl.allow_saving)) {
      return NextResponse.json(
        { error: 'Editing or saving is disabled by the administrator for this template.' },
        { status: 403 }
      );
    }
  }

  const title = (body.title || 'Untitled Project').trim().slice(0, 190);
  const kind = body.kind || 'wedding_invitation';
  const renderStatus = body.renderStatus || 'saved';

  if (body.projectId) {
    const existing = await queryOne<RowDataPacket & { user_id: number }>(
      'SELECT user_id FROM user_projects WHERE id = ? AND deleted_at IS NULL LIMIT 1',
      [body.projectId]
    );
    if (!existing || existing.user_id !== auth.user.id) {
      return NextResponse.json({ error: 'Project not found or forbidden.' }, { status: 404 });
    }

    await execSql(
      `UPDATE user_projects
       SET title = ?, custom_data_json = ?, graphic_data_json = ?, video_data_json = ?,
           thumbnail_url = COALESCE(?, thumbnail_url), render_status = ?, last_opened_at = NOW()
       WHERE id = ? AND user_id = ?`,
      [
        title,
        body.customData ? JSON.stringify(body.customData) : null,
        body.graphicData ? JSON.stringify(body.graphicData) : null,
        body.videoData ? JSON.stringify(body.videoData) : null,
        body.thumbnailUrl || null,
        renderStatus,
        body.projectId,
        auth.user.id,
      ]
    );

    return NextResponse.json({ ok: true, projectId: body.projectId });
  }

  const res = await execSql(
    `INSERT INTO user_projects (user_id, template_id, kind, title, custom_data_json, graphic_data_json, video_data_json, thumbnail_url, render_status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      auth.user.id,
      body.templateId || null,
      kind,
      title,
      body.customData ? JSON.stringify(body.customData) : null,
      body.graphicData ? JSON.stringify(body.graphicData) : null,
      body.videoData ? JSON.stringify(body.videoData) : null,
      body.thumbnailUrl || null,
      renderStatus,
    ]
  );

  return NextResponse.json({ ok: true, projectId: res.insertId });
}
