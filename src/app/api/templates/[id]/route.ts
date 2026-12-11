import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2/promise';
import { execSql, queryOne, queryRows } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const isNumeric = /^\d+$/.test(id);

  const template = await queryOne<RowDataPacket>(
    `SELECT t.*, c.name AS category_name, c.slug AS category_slug
     FROM templates t
     LEFT JOIN template_categories c ON c.id = t.category_id
     WHERE ${isNumeric ? 't.id = ?' : 't.slug = ?'}
       AND t.status = 'published'
       AND t.deleted_at IS NULL
     LIMIT 1`,
    [isNumeric ? Number(id) : id]
  );

  if (!template) {
    return NextResponse.json({ error: 'Template not found.' }, { status: 404 });
  }

  const editableFields = await queryRows<RowDataPacket[]>(
    `SELECT id, field_key, field_label, field_type, default_value, options_json, is_required, sort_order
     FROM template_editable_fields
     WHERE template_id = ?
     ORDER BY sort_order ASC, id ASC`,
    [template.id]
  );

  const reviews = await queryRows<RowDataPacket[]>(
    `SELECT r.id, r.rating, r.comment, r.created_at, u.full_name
     FROM template_reviews r
     INNER JOIN users u ON u.id = r.user_id
     WHERE r.template_id = ? AND r.status = 'approved'
     ORDER BY r.created_at DESC
     LIMIT 20`,
    [template.id]
  );

  const tags = await queryRows<(RowDataPacket & { tag: string })[]>(
    'SELECT tag FROM template_tags WHERE template_id = ?',
    [template.id]
  );

  await execSql('UPDATE templates SET views_count = views_count + 1 WHERE id = ?', [
    template.id,
  ]);

  const user = await getSessionUser('customer');
  if (user) {
    await execSql('INSERT INTO template_views (user_id, template_id) VALUES (?, ?)', [
      user.id,
      template.id,
    ]);
  }

  const similar = await queryRows<RowDataPacket[]>(
    `SELECT t.id, t.slug, t.title, t.kind, t.thumbnail_url, t.aspect_ratio, t.duration_sec, t.access_tier, t.price_inr,
            c.name AS category_name
     FROM templates t
     LEFT JOIN template_categories c ON c.id = t.category_id
     WHERE t.kind = ? AND t.id != ? AND t.status = 'published' AND t.deleted_at IS NULL
     ORDER BY (t.category_id = ?) DESC, t.is_featured DESC, t.downloads_count DESC
     LIMIT 4`,
    [template.kind, template.id, template.category_id ?? 0]
  );

  return NextResponse.json({
    template,
    editableFields,
    reviews,
    tags: tags.map((t) => t.tag),
    similar,
  });
}
