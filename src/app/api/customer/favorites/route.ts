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

  const favorites = await queryRows<RowDataPacket[]>(
    `SELECT f.id, f.template_id, f.collection_label, f.created_at,
            t.slug, t.title, t.kind, t.thumbnail_url, t.aspect_ratio, t.duration_sec, t.access_tier
     FROM favorites f
     INNER JOIN templates t ON t.id = f.template_id
     WHERE f.user_id = ? AND t.deleted_at IS NULL
     ORDER BY f.created_at DESC`,
    [auth.user.id]
  );

  return NextResponse.json({ favorites });
}

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  }
  const auth = await requireCustomerUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { templateId, collectionLabel } = (await req.json()) as {
    templateId?: number;
    collectionLabel?: string;
  };
  if (!templateId) {
    return NextResponse.json({ error: 'templateId is required.' }, { status: 422 });
  }

  const existing = await queryOne<RowDataPacket & { id: number }>(
    'SELECT id FROM favorites WHERE user_id = ? AND template_id = ? LIMIT 1',
    [auth.user.id, templateId]
  );

  if (existing) {
    await execSql('DELETE FROM favorites WHERE id = ?', [existing.id]);
    return NextResponse.json({ favorited: false });
  }

  await execSql(
    'INSERT INTO favorites (user_id, template_id, collection_label) VALUES (?, ?, ?)',
    [auth.user.id, templateId, (collectionLabel || 'Saved').slice(0, 90)]
  );
  return NextResponse.json({ favorited: true });
}
