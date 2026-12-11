import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2/promise';
import { execSql, queryRows } from '@/lib/db';
import { logAdminActivity, requireAdminUser } from '@/lib/auth';
import { getClientIp, verifySameOrigin } from '@/lib/security';

export async function GET() {
  const auth = await requireAdminUser('templates.view');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const categories = await queryRows<RowDataPacket[]>(
    `SELECT c.*, (SELECT COUNT(*) FROM templates t WHERE t.category_id = c.id AND t.deleted_at IS NULL) AS template_count
     FROM template_categories c
     ORDER BY c.kind ASC, c.sort_order ASC, c.name ASC`
  );
  return NextResponse.json({ categories });
}

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  const auth = await requireAdminUser('categories.manage');
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const body = (await req.json()) as {
    name?: string;
    kind?: 'graphic' | 'video' | 'wedding_invitation';
    description?: string;
    sortOrder?: number;
  };

  if (!body.name?.trim() || !body.kind) {
    return NextResponse.json({ error: 'Category name and kind are required.' }, { status: 422 });
  }

  const slug = body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const res = await execSql(
    `INSERT INTO template_categories (slug, name, kind, description, sort_order, is_active)
     VALUES (?, ?, ?, ?, ?, 1)`,
    [slug, body.name.trim(), body.kind, body.description?.trim() || '', Number(body.sortOrder || 99)]
  );

  await logAdminActivity({
    adminUserId: auth.admin.id,
    adminName: auth.admin.fullName,
    action: 'CATEGORY_CREATE',
    targetType: 'category',
    targetId: res.insertId,
    targetLabel: `${body.name} (${body.kind})`,
    ipAddress: getClientIp(req),
  });

  return NextResponse.json({ ok: true, id: res.insertId });
}

export async function PATCH(req: NextRequest) {
  if (!verifySameOrigin(req)) return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  const auth = await requireAdminUser('categories.manage');
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const body = (await req.json()) as { id?: number; name?: string; description?: string; is_active?: boolean; sort_order?: number };
  if (!body.id) return NextResponse.json({ error: 'Category id required.' }, { status: 422 });

  await execSql(
    `UPDATE template_categories
     SET name = COALESCE(?, name),
         description = COALESCE(?, description),
         is_active = COALESCE(?, is_active),
         sort_order = COALESCE(?, sort_order)
     WHERE id = ?`,
    [
      body.name?.trim() || null,
      body.description ?? null,
      typeof body.is_active === 'boolean' ? (body.is_active ? 1 : 0) : null,
      typeof body.sort_order === 'number' ? body.sort_order : null,
      body.id,
    ]
  );

  await logAdminActivity({
    adminUserId: auth.admin.id,
    adminName: auth.admin.fullName,
    action: 'CATEGORY_UPDATE',
    targetType: 'category',
    targetId: body.id,
    ipAddress: getClientIp(req),
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  if (!verifySameOrigin(req)) return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  const auth = await requireAdminUser('categories.manage');
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const id = Number(req.nextUrl.searchParams.get('id'));
  if (!id) return NextResponse.json({ error: 'id required.' }, { status: 422 });
  await execSql('DELETE FROM template_categories WHERE id = ?', [id]);
  return NextResponse.json({ ok: true });
}
