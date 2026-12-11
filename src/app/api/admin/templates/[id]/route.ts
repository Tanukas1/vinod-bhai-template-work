import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2/promise';
import { execSql, queryOne, queryRows } from '@/lib/db';
import { logAdminActivity, requireAdminUser } from '@/lib/auth';
import { getClientIp, verifySameOrigin } from '@/lib/security';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminUser('templates.view');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const { id } = await context.params;
  const tpl = await queryOne<RowDataPacket>('SELECT * FROM templates WHERE id = ? LIMIT 1', [
    Number(id),
  ]);
  if (!tpl) return NextResponse.json({ error: 'Template not found.' }, { status: 404 });

  const editableFields = await queryRows<RowDataPacket[]>(
    'SELECT * FROM template_editable_fields WHERE template_id = ? ORDER BY sort_order ASC',
    [tpl.id]
  );
  const files = await queryRows<RowDataPacket[]>(
    'SELECT * FROM template_files WHERE template_id = ? ORDER BY created_at DESC',
    [tpl.id]
  );

  return NextResponse.json({ template: tpl, editableFields, files });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  }

  const { id } = await context.params;
  const tplId = Number(id);
  const body = (await req.json()) as Record<string, unknown>;

  // Distinguish download-policy update vs general edit
  const isPolicyUpdate =
    'allow_preview' in body ||
    'allow_editing' in body ||
    'allow_saving' in body ||
    'allow_download' in body ||
    'allow_png' in body ||
    'allow_jpg' in body ||
    'allow_pdf' in body ||
    'allow_video' in body ||
    'access_tier' in body;

  const permNeeded = isPolicyUpdate ? 'downloads.policy' : 'templates.manage';
  const auth = await requireAdminUser(permNeeded);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const allowedCols: Record<string, string> = {
    title: 'title',
    description: 'description',
    category_id: 'category_id',
    collection_name: 'collection_name',
    aspect_ratio: 'aspect_ratio',
    width: 'width',
    height: 'height',
    duration_sec: 'duration_sec',
    access_tier: 'access_tier',
    price_inr: 'price_inr',
    status: 'status',
    is_featured: 'is_featured',
    is_trending: 'is_trending',
    allow_preview: 'allow_preview',
    allow_editing: 'allow_editing',
    allow_saving: 'allow_saving',
    allow_download: 'allow_download',
    allow_png: 'allow_png',
    allow_jpg: 'allow_jpg',
    allow_pdf: 'allow_pdf',
    allow_video: 'allow_video',
    watermark_preview: 'watermark_preview',
  };

  const sets: string[] = [];
  const params: unknown[] = [];

  for (const [k, col] of Object.entries(allowedCols)) {
    if (k in body) {
      sets.push(`${col} = ?`);
      const val = body[k];
      params.push(typeof val === 'boolean' ? (val ? 1 : 0) : val);
    }
  }

  if (sets.length > 0) {
    sets.push('version_number = version_number + 1');
    await execSql(`UPDATE templates SET ${sets.join(', ')} WHERE id = ?`, [...params, tplId]);
  }

  await logAdminActivity({
    adminUserId: auth.admin.id,
    adminName: auth.admin.fullName,
    action: isPolicyUpdate ? 'TEMPLATE_PERMISSION_UPDATE' : 'TEMPLATE_UPDATE',
    targetType: 'template',
    targetId: tplId,
    details: body,
    result: 'success',
    ipAddress: getClientIp(req),
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  }
  const auth = await requireAdminUser('templates.manage');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const tplId = Number(id);
  await execSql('UPDATE templates SET deleted_at = NOW(), status = \'archived\' WHERE id = ?', [
    tplId,
  ]);

  await logAdminActivity({
    adminUserId: auth.admin.id,
    adminName: auth.admin.fullName,
    action: 'TEMPLATE_DELETE',
    targetType: 'template',
    targetId: tplId,
    result: 'success',
    ipAddress: getClientIp(req),
  });

  return NextResponse.json({ ok: true });
}
