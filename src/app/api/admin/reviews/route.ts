import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2/promise';
import { execSql, queryRows } from '@/lib/db';
import { logAdminActivity, requireAdminUser } from '@/lib/auth';
import { getClientIp, verifySameOrigin } from '@/lib/security';

export async function GET() {
  const auth = await requireAdminUser('support.manage');
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const reviews = await queryRows<RowDataPacket[]>(
    `SELECT r.*, u.full_name, u.email, t.title AS template_title
     FROM template_reviews r
     INNER JOIN users u ON u.id = r.user_id
     INNER JOIN templates t ON t.id = r.template_id
     ORDER BY FIELD(r.status, 'pending', 'approved', 'rejected'), r.created_at DESC`
  );

  return NextResponse.json({ reviews });
}

export async function PATCH(req: NextRequest) {
  if (!verifySameOrigin(req)) return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  const auth = await requireAdminUser('support.manage');
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const body = (await req.json()) as { id?: number; status?: 'approved' | 'rejected' | 'pending' };
  if (!body.id || !body.status) {
    return NextResponse.json({ error: 'id and status are required.' }, { status: 422 });
  }

  await execSql('UPDATE template_reviews SET status = ? WHERE id = ?', [body.status, body.id]);
  await logAdminActivity({
    adminUserId: auth.admin.id,
    adminName: auth.admin.fullName,
    action: 'REVIEW_MODERATE',
    targetType: 'template_review',
    targetId: body.id,
    details: { status: body.status },
    result: 'success',
    ipAddress: getClientIp(req),
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  if (!verifySameOrigin(req)) return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  const auth = await requireAdminUser('support.manage');
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const id = Number(req.nextUrl.searchParams.get('id'));
  if (!id) return NextResponse.json({ error: 'id is required.' }, { status: 422 });

  await execSql('DELETE FROM template_reviews WHERE id = ?', [id]);
  return NextResponse.json({ ok: true });
}
