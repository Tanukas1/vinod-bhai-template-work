import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2/promise';
import { execSql, queryOne, queryRows } from '@/lib/db';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const isNumeric = /^\d+$/.test(slug);

  const item = await queryOne<RowDataPacket>(
    `SELECT g.*, t.slug AS template_slug, t.access_tier, t.kind AS template_kind
     FROM gallery_items g
     LEFT JOIN templates t ON t.id = g.template_id
     WHERE ${isNumeric ? 'g.id = ?' : 'g.slug = ?'}
       AND g.status = 'published' AND g.deleted_at IS NULL
     LIMIT 1`,
    [isNumeric ? Number(slug) : slug]
  );

  if (!item) {
    return NextResponse.json({ error: 'Gallery item not found.' }, { status: 404 });
  }

  await execSql('UPDATE gallery_items SET views_count = views_count + 1 WHERE id = ?', [item.id]);

  const related = await queryRows<RowDataPacket[]>(
    `SELECT id, slug, title, category, dimensions, image_url
     FROM gallery_items
     WHERE id != ? AND status = 'published' AND show_in_gallery = 1 AND deleted_at IS NULL
     ORDER BY (category = ?) DESC, is_featured DESC
     LIMIT 4`,
    [item.id, item.category]
  );

  return NextResponse.json({ item, related });
}
