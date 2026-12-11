import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2/promise';
import { execSql, queryRows } from '@/lib/db';
import { logAdminActivity, requireAdminUser } from '@/lib/auth';
import { getClientIp, verifySameOrigin } from '@/lib/security';
import { validateAndSaveUploadedFile } from '@/lib/storage';

function slugify(str: string) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export async function GET(req: NextRequest) {
  const auth = await requireAdminUser('templates.view');
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const search = (req.nextUrl.searchParams.get('search') || '').trim();
  const where: string[] = ['g.deleted_at IS NULL'];
  const params: unknown[] = [];

  if (search) {
    where.push('(g.title LIKE ? OR g.category LIKE ?)');
    params.push(`%${search}%`, `%${search}%`);
  }

  const items = await queryRows<RowDataPacket[]>(
    `SELECT g.*, t.title AS linked_template_title
     FROM gallery_items g
     LEFT JOIN templates t ON t.id = g.template_id
     WHERE ${where.join(' AND ')}
     ORDER BY g.created_at DESC`,
    params
  );

  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  const auth = await requireAdminUser('templates.manage');
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const contentType = req.headers.get('content-type') || '';
  let body: {
    title: string;
    category: string;
    description: string;
    dimensions?: string;
    tags?: string[];
    imageUrl?: string;
    templateId?: number | null;
    showInGallery?: boolean;
    showInHomepage?: boolean;
    showInMarketplace?: boolean;
    isFeatured?: boolean;
    status?: 'draft' | 'published' | 'archived';
  };
  let imageUrl = '';

  if (contentType.includes('multipart/form-data')) {
    const form = await req.formData();
    const meta = form.get('metadata');
    if (typeof meta !== 'string') return NextResponse.json({ error: 'Missing metadata JSON.' }, { status: 400 });
    body = JSON.parse(meta);
    const imgFile = form.get('imageFile');
    if (imgFile instanceof File && imgFile.size > 0) {
      const saved = await validateAndSaveUploadedFile(imgFile, 'public_thumb');
      imageUrl = saved.publicUrl || '/images/generated/tpl-luxury-perfume.jpg';
    } else {
      imageUrl = body.imageUrl || '/images/generated/tpl-luxury-perfume.jpg';
    }
  } else {
    body = await req.json();
    imageUrl = body.imageUrl || '/images/generated/tpl-luxury-perfume.jpg';
  }

  if (!body.title?.trim() || !body.category?.trim()) {
    return NextResponse.json({ error: 'Title and category are required.' }, { status: 422 });
  }

  const slug = `${slugify(body.title)}-${Date.now().toString(36)}`;
  const res = await execSql(
    `INSERT INTO gallery_items (slug, title, category, description, dimensions, tags_json, image_url, template_id, show_in_gallery, show_in_homepage, show_in_marketplace, is_featured, status, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      slug,
      body.title.trim(),
      body.category.trim(),
      (body.description || '').trim(),
      (body.dimensions || '1080 × 1350 px').trim(),
      JSON.stringify(body.tags || []),
      imageUrl,
      body.templateId || null,
      body.showInGallery === false ? 0 : 1,
      body.showInHomepage === false ? 0 : 1,
      body.showInMarketplace === false ? 0 : 1,
      body.isFeatured ? 1 : 0,
      body.status || 'published',
      auth.admin.id,
    ]
  );

  await logAdminActivity({
    adminUserId: auth.admin.id,
    adminName: auth.admin.fullName,
    action: 'GALLERY_ITEM_CREATE',
    targetType: 'gallery_item',
    targetId: res.insertId,
    targetLabel: body.title.trim(),
    result: 'success',
    ipAddress: getClientIp(req),
  });

  return NextResponse.json({ ok: true, id: res.insertId, slug });
}

export async function PATCH(req: NextRequest) {
  if (!verifySameOrigin(req)) return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  const auth = await requireAdminUser('templates.manage');
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const body = (await req.json()) as {
    id: number;
    status?: 'draft' | 'published' | 'archived';
    show_in_gallery?: number;
    show_in_homepage?: number;
    show_in_marketplace?: number;
    is_featured?: number;
    title?: string;
  };

  if (!body.id) return NextResponse.json({ error: 'id is required.' }, { status: 422 });

  const updates: string[] = [];
  const params: unknown[] = [];
  if (body.status) {
    updates.push('status = ?');
    params.push(body.status);
  }
  if (body.show_in_gallery !== undefined) {
    updates.push('show_in_gallery = ?');
    params.push(body.show_in_gallery ? 1 : 0);
  }
  if (body.show_in_homepage !== undefined) {
    updates.push('show_in_homepage = ?');
    params.push(body.show_in_homepage ? 1 : 0);
  }
  if (body.show_in_marketplace !== undefined) {
    updates.push('show_in_marketplace = ?');
    params.push(body.show_in_marketplace ? 1 : 0);
  }
  if (body.is_featured !== undefined) {
    updates.push('is_featured = ?');
    params.push(body.is_featured ? 1 : 0);
  }
  if (body.title?.trim()) {
    updates.push('title = ?');
    params.push(body.title.trim());
  }

  if (updates.length > 0) {
    await execSql(`UPDATE gallery_items SET ${updates.join(', ')} WHERE id = ?`, [...params, body.id]);
    await logAdminActivity({
      adminUserId: auth.admin.id,
      adminName: auth.admin.fullName,
      action: 'GALLERY_ITEM_UPDATE',
      targetType: 'gallery_item',
      targetId: body.id,
      details: body,
      result: 'success',
      ipAddress: getClientIp(req),
    });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  if (!verifySameOrigin(req)) return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  const auth = await requireAdminUser('templates.manage');
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const id = Number(req.nextUrl.searchParams.get('id'));
  if (!id) return NextResponse.json({ error: 'id is required.' }, { status: 422 });

  await execSql('UPDATE gallery_items SET deleted_at = NOW() WHERE id = ?', [id]);
  await logAdminActivity({
    adminUserId: auth.admin.id,
    adminName: auth.admin.fullName,
    action: 'GALLERY_ITEM_DELETE',
    targetType: 'gallery_item',
    targetId: id,
    result: 'success',
    ipAddress: getClientIp(req),
  });

  return NextResponse.json({ ok: true });
}
