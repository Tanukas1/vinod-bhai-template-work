import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2/promise';
import { execSql, queryRows } from '@/lib/db';
import { logAdminActivity, requireAdminUser } from '@/lib/auth';
import { getClientIp, verifySameOrigin } from '@/lib/security';

export async function GET() {
  const auth = await requireAdminUser('users.view');
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const [projects, renderJobs] = await Promise.all([
    queryRows<RowDataPacket[]>(
      `SELECT p.id, p.user_id, p.template_id, p.kind, p.title, p.render_status, p.thumbnail_url, p.updated_at,
              u.full_name AS user_name, u.email AS user_email, t.title AS template_title
       FROM user_projects p
       INNER JOIN users u ON u.id = p.user_id
       LEFT JOIN templates t ON t.id = p.template_id
       WHERE p.deleted_at IS NULL
       ORDER BY p.updated_at DESC
       LIMIT 100`
    ),
    queryRows<RowDataPacket[]>(
      `SELECT r.*, u.full_name AS user_name, u.email AS user_email, t.title AS template_title
       FROM render_jobs r
       INNER JOIN users u ON u.id = r.user_id
       LEFT JOIN templates t ON t.id = r.template_id
       ORDER BY r.created_at DESC
       LIMIT 60`
    ),
  ]);

  return NextResponse.json({ projects, renderJobs });
}

export async function DELETE(req: NextRequest) {
  if (!verifySameOrigin(req)) return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  const auth = await requireAdminUser('users.manage');
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const id = Number(req.nextUrl.searchParams.get('id'));
  if (!id) return NextResponse.json({ error: 'id is required.' }, { status: 422 });

  await execSql('UPDATE user_projects SET deleted_at = NOW() WHERE id = ?', [id]);
  await logAdminActivity({
    adminUserId: auth.admin.id,
    adminName: auth.admin.fullName,
    action: 'ADMIN_PROJECT_DELETE',
    targetType: 'user_project',
    targetId: id,
    result: 'success',
    ipAddress: getClientIp(req),
  });

  return NextResponse.json({ ok: true });
}
