import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2/promise';
import { execSql, queryOne, queryRows, withTransaction } from '@/lib/db';
import { createNotification, logAdminActivity, requireAdminUser } from '@/lib/auth';
import { getClientIp, verifySameOrigin } from '@/lib/security';
import { validateAndSaveUploadedFile } from '@/lib/storage';

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export async function GET(req: NextRequest) {
  const auth = await requireAdminUser('templates.view');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const sp = req.nextUrl.searchParams;
  const kind = sp.get('kind'); // graphic | video | wedding_invitation
  const status = sp.get('status'); // draft | published | unpublished | archived
  const search = (sp.get('search') || '').trim();

  const where: string[] = ['t.deleted_at IS NULL'];
  const params: unknown[] = [];

  if (kind && ['graphic', 'video', 'wedding_invitation'].includes(kind)) {
    where.push('t.kind = ?');
    params.push(kind);
  }
  if (status && ['draft', 'published', 'unpublished', 'archived'].includes(status)) {
    where.push('t.status = ?');
    params.push(status);
  }
  if (search) {
    where.push('(t.title LIKE ? OR t.description LIKE ?)');
    params.push(`%${search}%`, `%${search}%`);
  }

  const templates = await queryRows<RowDataPacket[]>(
    `SELECT t.*, c.name AS category_name,
            (SELECT COUNT(*) FROM template_editable_fields tef WHERE tef.template_id = t.id) AS editable_fields_count
     FROM templates t
     LEFT JOIN template_categories c ON c.id = t.category_id
     WHERE ${where.join(' AND ')}
     ORDER BY t.updated_at DESC`,
    params
  );

  const categories = await queryRows<RowDataPacket[]>(
    'SELECT id, slug, name, kind, is_active FROM template_categories ORDER BY kind, sort_order, name'
  );

  return NextResponse.json({ templates, categories });
}

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  }
  const auth = await requireAdminUser('templates.manage');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const ip = getClientIp(req);
  const contentType = req.headers.get('content-type') || '';

  let payload: {
    title: string;
    kind: 'graphic' | 'video' | 'wedding_invitation';
    categoryId: number | null;
    collectionName: string;
    description: string;
    aspectRatio: string;
    width: number;
    height: number;
    durationSec: number;
    accessTier: 'free' | 'premium' | 'approval_required' | 'unavailable';
    priceInr: number;
    status: 'draft' | 'published' | 'unpublished' | 'archived';
    isFeatured: boolean;
    isTrending: boolean;
    tags: string[];
    editableFields: {
      field_key: string;
      field_label: string;
      field_type: string;
      default_value: string;
      is_required: boolean;
    }[];
    thumbnailUrl?: string;
    previewUrl?: string;
    allowPreview?: boolean;
    allowEditing?: boolean;
    allowSaving?: boolean;
    allowDownload?: boolean;
    allowPng?: boolean;
    allowJpg?: boolean;
    allowPdf?: boolean;
    allowVideo?: boolean;
    watermarkPreview?: boolean;
  };

  let uploadedSource: Awaited<ReturnType<typeof validateAndSaveUploadedFile>> | null = null;
  let uploadedThumb: Awaited<ReturnType<typeof validateAndSaveUploadedFile>> | null = null;
  let uploadedPreview: Awaited<ReturnType<typeof validateAndSaveUploadedFile>> | null = null;

  try {
    if (contentType.includes('multipart/form-data')) {
      const form = await req.formData();
      const metaRaw = form.get('metadata');
      if (typeof metaRaw !== 'string') {
        return NextResponse.json({ error: 'Missing metadata JSON.' }, { status: 400 });
      }
      payload = JSON.parse(metaRaw);

      const thumbFile = form.get('thumbnailFile');
      if (thumbFile instanceof File && thumbFile.size > 0) {
        uploadedThumb = await validateAndSaveUploadedFile(thumbFile, 'public_thumb');
      }
      const sourceFile = form.get('sourceFile');
      if (sourceFile instanceof File && sourceFile.size > 0) {
        uploadedSource = await validateAndSaveUploadedFile(sourceFile, 'private');
      }
      const previewFile = form.get('previewFile');
      if (previewFile instanceof File && previewFile.size > 0) {
        uploadedPreview = await validateAndSaveUploadedFile(previewFile, 'public_thumb');
      }
    } else {
      payload = await req.json();
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Upload validation failed.';
    await createNotification({
      audience: 'admin',
      type: 'upload_failed',
      title: 'Template Upload Validation Failed',
      message: `${auth.admin.fullName}: ${msg}`,
      linkUrl: '/admin/templates',
    });
    return NextResponse.json({ error: msg }, { status: 400 });
  }

  if (!payload.title?.trim() || !payload.description?.trim()) {
    return NextResponse.json({ error: 'Title and description are required.' }, { status: 422 });
  }

  if (payload.status === 'published' && !auth.admin.isSuperAdmin && !auth.admin.permissions.includes('templates.publish')) {
    payload.status = 'draft';
  }

  const baseSlug = slugify(payload.title);
  const existingSlug = await queryOne<RowDataPacket>('SELECT id FROM templates WHERE slug = ?', [
    baseSlug,
  ]);
  const finalSlug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

  const finalThumb =
    uploadedThumb?.publicUrl || payload.thumbnailUrl || '/images/generated/tpl-luxury-perfume.jpg';
  const finalPreview = uploadedPreview?.publicUrl || payload.previewUrl || finalThumb;

  const templateId = await withTransaction(async (conn) => {
    const [res] = await conn.execute(
      `INSERT INTO templates (
         slug, title, kind, category_id, collection_name, description,
         aspect_ratio, width, height, resolution_label, duration_sec,
         access_tier, price_inr, status, is_featured, is_trending,
         allow_preview, allow_editing, allow_saving, allow_download,
         allow_png, allow_jpg, allow_pdf, allow_video, watermark_preview,
         thumbnail_url, preview_url, created_by
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        finalSlug,
        payload.title.trim(),
        payload.kind,
        payload.categoryId || null,
        payload.collectionName || 'Editorial Minimal',
        payload.description.trim(),
        payload.aspectRatio || '1:1',
        Number(payload.width || 1080),
        Number(payload.height || 1080),
        `${payload.width || 1080}×${payload.height || 1080}`,
        Number(payload.durationSec || 0),
        payload.accessTier || 'free',
        Number(payload.priceInr || 0),
        payload.status || 'draft',
        payload.isFeatured ? 1 : 0,
        payload.isTrending ? 1 : 0,
        payload.allowPreview !== false ? 1 : 0,
        payload.allowEditing !== false ? 1 : 0,
        payload.allowSaving !== false ? 1 : 0,
        payload.allowDownload !== false ? 1 : 0,
        payload.allowPng !== false ? 1 : 0,
        payload.allowJpg !== false ? 1 : 0,
        payload.allowPdf !== false ? 1 : 0,
        payload.allowVideo ? 1 : 0,
        payload.watermarkPreview ? 1 : 0,
        finalThumb,
        finalPreview,
        auth.admin.id,
      ]
    );

    const newId = (res as { insertId: number }).insertId;

    for (const tag of payload.tags || []) {
      if (tag.trim()) {
        await conn.execute('INSERT INTO template_tags (template_id, tag) VALUES (?, ?)', [
          newId,
          tag.trim().slice(0, 60),
        ]);
      }
    }

    const fields = payload.editableFields || [];
    for (let i = 0; i < fields.length; i++) {
      const f = fields[i];
      if (!f.field_key?.trim() || !f.field_label?.trim()) continue;
      await conn.execute(
        `INSERT INTO template_editable_fields (template_id, field_key, field_label, field_type, default_value, is_required, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [newId, f.field_key.trim(), f.field_label.trim(), f.field_type || 'text', f.default_value || '', f.is_required ? 1 : 0, i + 1]
      );
    }

    if (uploadedSource) {
      await conn.execute(
        `INSERT INTO template_files (template_id, file_role, storage_driver, storage_path, original_name, mime_type, file_size_bytes, sha256_hash)
         VALUES (?, 'source_asset', 'local_private', ?, ?, ?, ?, ?)`,
        [newId, uploadedSource.storagePath, `${finalSlug}-source`, uploadedSource.mimeType, uploadedSource.sizeBytes, uploadedSource.sha256Hash]
      );
    }

    return newId;
  });

  await logAdminActivity({
    adminUserId: auth.admin.id,
    adminName: auth.admin.fullName,
    action: 'TEMPLATE_UPLOAD',
    targetType: 'template',
    targetId: templateId,
    targetLabel: payload.title,
    details: {
      kind: payload.kind,
      status: payload.status,
      duplicateWarning: uploadedSource?.duplicateOfTemplateId ?? null,
    },
    result: 'success',
    ipAddress: ip,
  });

  return NextResponse.json({
    ok: true,
    templateId,
    duplicateWarning: uploadedSource?.duplicateOfTemplateId
      ? `Matches SHA-256 of existing template #${uploadedSource.duplicateOfTemplateId}`
      : null,
  });
}

// Bulk Actions
export async function PATCH(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  }
  const auth = await requireAdminUser('templates.manage');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await req.json()) as {
    ids?: number[];
    bulkAction?: 'publish' | 'unpublish' | 'archive' | 'delete';
  };
  const ids = (body.ids || []).filter((n) => Number.isFinite(n));
  if (ids.length === 0 || !body.bulkAction) {
    return NextResponse.json({ error: 'ids and bulkAction are required.' }, { status: 422 });
  }

  const placeholders = ids.map(() => '?').join(',');
  if (body.bulkAction === 'delete') {
    await execSql(`UPDATE templates SET deleted_at = NOW() WHERE id IN (${placeholders})`, ids);
  } else {
    const nextStatus =
      body.bulkAction === 'publish'
        ? 'published'
        : body.bulkAction === 'unpublish'
        ? 'unpublished'
        : 'archived';
    await execSql(`UPDATE templates SET status = ? WHERE id IN (${placeholders})`, [
      nextStatus,
      ...ids,
    ]);
  }

  await logAdminActivity({
    adminUserId: auth.admin.id,
    adminName: auth.admin.fullName,
    action: `TEMPLATE_BULK_${body.bulkAction.toUpperCase()}`,
    targetType: 'template',
    targetLabel: `${ids.length} templates`,
    result: 'success',
    ipAddress: getClientIp(req),
  });

  return NextResponse.json({ ok: true });
}
