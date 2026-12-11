import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2/promise';
import { queryRows } from '@/lib/db';

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const kind = sp.get('kind'); // graphic | video | wedding_invitation
  const category = sp.get('category');
  const tier = sp.get('tier'); // free | premium | approval_required
  const trending = sp.get('trending');
  const featured = sp.get('featured');
  const search = (sp.get('search') || '').trim();
  const sort = sp.get('sort') || 'popular'; // popular | newest | duration | title

  const collection = sp.get('collection');
  const limitParam = Number(sp.get('limit') || 0);
  const marketplaceOnly = sp.get('marketplace') === '1';

  const where: string[] = ["t.status = 'published'", 't.deleted_at IS NULL'];
  const params: unknown[] = [];

  if (marketplaceOnly) {
    where.push('t.show_in_marketplace = 1');
  }
  if (kind && ['graphic', 'video', 'wedding_invitation'].includes(kind)) {
    where.push('t.kind = ?');
    params.push(kind);
  }
  if (collection && collection !== 'All') {
    where.push('t.collection_name = ?');
    params.push(collection);
  }
  if (category && category !== 'All') {
    where.push('(c.name = ? OR c.slug = ?)');
    params.push(category, category);
  }
  if (tier && ['free', 'premium', 'approval_required'].includes(tier)) {
    where.push('t.access_tier = ?');
    params.push(tier);
  }
  if (trending === '1' || trending === 'true') {
    where.push('t.is_trending = 1');
  }
  if (featured === '1' || featured === 'true') {
    where.push('t.is_featured = 1');
  }
  if (search) {
    where.push('(t.title LIKE ? OR t.description LIKE ? OR c.name LIKE ?)');
    const like = `%${search}%`;
    params.push(like, like, like);
  }

  let orderBy = 't.is_featured DESC, t.downloads_count DESC, t.views_count DESC';
  if (sort === 'newest') orderBy = 't.created_at DESC';
  if (sort === 'duration') orderBy = 't.duration_sec ASC';
  if (sort === 'title') orderBy = 't.title ASC';

  const limitSql = limitParam > 0 ? ` LIMIT ${Math.min(limitParam, 100)}` : '';

  const templates = await queryRows<RowDataPacket[]>(
    `SELECT t.id, t.slug, t.title, t.kind, t.collection_name, t.description,
            t.aspect_ratio, t.width, t.height, t.resolution_label, t.duration_sec, t.fps, t.audio_track,
            t.access_tier, t.price_inr, t.is_featured, t.is_trending,
            t.show_in_gallery, t.show_in_homepage, t.show_in_marketplace, t.max_downloads,
            t.allow_preview, t.allow_editing, t.allow_saving, t.allow_download,
            t.allow_png, t.allow_jpg, t.allow_pdf, t.allow_video, t.watermark_preview,
            t.views_count, t.downloads_count, t.thumbnail_url, t.preview_url, t.background_color,
            t.layers_json, t.scenes_json, t.created_at,
            c.id AS category_id, c.name AS category_name, c.slug AS category_slug
     FROM templates t
     LEFT JOIN template_categories c ON c.id = t.category_id
     WHERE ${where.join(' AND ')}
     ORDER BY ${orderBy}${limitSql}`,
    params
  );

  const categories = await queryRows<RowDataPacket[]>(
    `SELECT id, slug, name, kind, description, sort_order
     FROM template_categories
     WHERE is_active = 1
     ${kind ? 'AND kind = ?' : ''}
     ORDER BY sort_order ASC, name ASC`,
    kind ? [kind] : []
  );

  return NextResponse.json({ templates, categories });
}
