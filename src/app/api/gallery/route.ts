import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2/promise';
import { queryRows } from '@/lib/db';

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const category = sp.get('category');
  const search = (sp.get('search') || '').trim();
  const sort = sp.get('sort') || 'featured';

  const where: string[] = [
    "g.status = 'published'",
    'g.show_in_gallery = 1',
    'g.deleted_at IS NULL',
  ];
  const params: unknown[] = [];

  if (category && category !== 'All') {
    where.push('g.category = ?');
    params.push(category);
  }
  if (search) {
    where.push('(g.title LIKE ? OR g.description LIKE ? OR g.category LIKE ?)');
    const like = `%${search}%`;
    params.push(like, like, like);
  }

  let orderBy = 'g.is_featured DESC, g.created_at DESC';
  if (sort === 'latest') orderBy = 'g.created_at DESC';
  if (sort === 'popular') orderBy = 'g.views_count DESC, g.likes_count DESC';

  const items = await queryRows<RowDataPacket[]>(
    `SELECT g.id, g.slug, g.title, g.category, g.description, g.dimensions, g.tags_json,
            g.image_url, g.template_id, g.is_featured, g.views_count, g.likes_count, g.created_at,
            t.slug AS template_slug, t.access_tier
     FROM gallery_items g
     LEFT JOIN templates t ON t.id = g.template_id
     WHERE ${where.join(' AND ')}
     ORDER BY ${orderBy}`,
    params
  );

  const cats = await queryRows<(RowDataPacket & { category: string; cnt: number })[]>(
    `SELECT category, COUNT(*) AS cnt
     FROM gallery_items
     WHERE status = 'published' AND show_in_gallery = 1 AND deleted_at IS NULL
     GROUP BY category
     ORDER BY cnt DESC, category ASC`
  );

  return NextResponse.json({
    items,
    categories: cats,
  });
}
