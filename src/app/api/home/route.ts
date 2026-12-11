import { NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2/promise';
import { queryRows } from '@/lib/db';

export async function GET() {
  const [
    collections,
    featuredGraphics,
    weddingVideos,
    mostLovedWeddings,
    trendingDesigns,
    weddingCategories,
    graphicCategories,
    galleryPreview,
    recentlyAdded,
    reviews,
  ] = await Promise.all([
    queryRows<RowDataPacket[]>(
      `SELECT id, slug, name, subtitle, description, cover_image
       FROM collections WHERE is_active = 1
       ORDER BY is_featured DESC, sort_order ASC LIMIT 6`
    ),
    queryRows<RowDataPacket[]>(
      `SELECT t.id, t.slug, t.title, t.kind, t.aspect_ratio, t.resolution_label, t.access_tier,
              t.thumbnail_url, t.views_count, t.downloads_count, c.name AS category_name
       FROM templates t
       LEFT JOIN template_categories c ON c.id = t.category_id
       WHERE t.kind = 'graphic' AND t.status = 'published' AND t.show_in_homepage = 1 AND t.deleted_at IS NULL
       ORDER BY t.is_featured DESC, t.downloads_count DESC LIMIT 8`
    ),
    queryRows<RowDataPacket[]>(
      `SELECT t.id, t.slug, t.title, t.kind, t.aspect_ratio, t.resolution_label, t.duration_sec,
              t.access_tier, t.price_inr, t.thumbnail_url, t.views_count, t.downloads_count,
              c.name AS category_name
       FROM templates t
       LEFT JOIN template_categories c ON c.id = t.category_id
       WHERE t.kind = 'wedding_invitation' AND t.status = 'published' AND t.show_in_homepage = 1 AND t.deleted_at IS NULL
       ORDER BY t.is_featured DESC, t.views_count DESC LIMIT 8`
    ),
    queryRows<RowDataPacket[]>(
      `SELECT t.id, t.slug, t.title, t.kind, t.aspect_ratio, t.duration_sec, t.access_tier,
              t.price_inr, t.thumbnail_url, t.views_count, t.downloads_count, c.name AS category_name
       FROM templates t
       LEFT JOIN template_categories c ON c.id = t.category_id
       WHERE t.kind = 'wedding_invitation' AND t.status = 'published' AND t.deleted_at IS NULL
       ORDER BY t.downloads_count DESC, t.views_count DESC LIMIT 4`
    ),
    queryRows<RowDataPacket[]>(
      `SELECT t.id, t.slug, t.title, t.kind, t.aspect_ratio, t.duration_sec, t.access_tier,
              t.thumbnail_url, t.views_count, t.downloads_count, c.name AS category_name
       FROM templates t
       LEFT JOIN template_categories c ON c.id = t.category_id
       WHERE t.status = 'published' AND t.is_trending = 1 AND t.deleted_at IS NULL
       ORDER BY t.views_count DESC LIMIT 6`
    ),
    queryRows<RowDataPacket[]>(
      `SELECT c.id, c.slug, c.name, COUNT(t.id) AS template_count
       FROM template_categories c
       LEFT JOIN templates t ON t.category_id = c.id AND t.status = 'published' AND t.deleted_at IS NULL
       WHERE c.kind = 'wedding_invitation' AND c.is_active = 1
       GROUP BY c.id, c.slug, c.name
       ORDER BY c.sort_order ASC LIMIT 12`
    ),
    queryRows<RowDataPacket[]>(
      `SELECT c.id, c.slug, c.name, COUNT(t.id) AS template_count
       FROM template_categories c
       LEFT JOIN templates t ON t.category_id = c.id AND t.status = 'published' AND t.deleted_at IS NULL
       WHERE c.kind = 'graphic' AND c.is_active = 1
       GROUP BY c.id, c.slug, c.name
       ORDER BY c.sort_order ASC LIMIT 14`
    ),
    queryRows<RowDataPacket[]>(
      `SELECT g.id, g.slug, g.title, g.category, g.description, g.dimensions, g.tags_json,
              g.image_url, g.template_id, g.likes_count, g.views_count
       FROM gallery_items g
       WHERE g.status = 'published' AND g.show_in_homepage = 1 AND g.deleted_at IS NULL
       ORDER BY g.is_featured DESC, g.created_at DESC LIMIT 6`
    ),
    queryRows<RowDataPacket[]>(
      `SELECT t.id, t.slug, t.title, t.kind, t.aspect_ratio, t.duration_sec, t.access_tier,
              t.thumbnail_url, t.created_at, c.name AS category_name
       FROM templates t
       LEFT JOIN template_categories c ON c.id = t.category_id
       WHERE t.status = 'published' AND t.deleted_at IS NULL
       ORDER BY t.created_at DESC LIMIT 8`
    ),
    queryRows<RowDataPacket[]>(
      `SELECT r.id, r.rating, r.comment, r.created_at, u.full_name, t.title AS template_title
       FROM template_reviews r
       INNER JOIN users u ON u.id = r.user_id
       INNER JOIN templates t ON t.id = r.template_id
       WHERE r.status = 'approved'
       ORDER BY r.created_at DESC LIMIT 6`
    ),
  ]);

  return NextResponse.json({
    collections,
    featuredGraphics,
    weddingVideos,
    mostLovedWeddings,
    trendingDesigns,
    weddingCategories,
    graphicCategories,
    galleryPreview,
    recentlyAdded,
    reviews,
  });
}
