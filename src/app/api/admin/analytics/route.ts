import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2/promise';
import { queryRows } from '@/lib/db';
import { requireAdminUser } from '@/lib/auth';
import { getStorageUsageSummary } from '@/lib/storage';

export async function GET(req: NextRequest) {
  const auth = await requireAdminUser('analytics.view');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const exportType = req.nextUrl.searchParams.get('export');

  if (exportType === 'users') {
    const rows = await queryRows<RowDataPacket[]>(
      `SELECT id, full_name, email, account_type, status, last_login_at, created_at
       FROM users WHERE deleted_at IS NULL ORDER BY created_at DESC`
    );
    const csv = [
      'id,full_name,email,account_type,status,last_login_at,created_at',
      ...rows.map((r) =>
        [r.id, `"${String(r.full_name).replace(/"/g, '""')}"`, r.email, r.account_type, r.status, r.last_login_at || '', r.created_at].join(',')
      ),
    ].join('\n');
    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="aurel-users-report.csv"',
      },
    });
  }

  if (exportType === 'downloads') {
    const rows = await queryRows<RowDataPacket[]>(
      `SELECT d.id, d.user_id, u.email, d.template_id, t.title, d.file_type, d.access_method, d.permission_result, d.created_at
       FROM downloads d
       LEFT JOIN users u ON u.id = d.user_id
       LEFT JOIN templates t ON t.id = d.template_id
       ORDER BY d.created_at DESC`
    );
    const csv = [
      'id,user_id,email,template_id,template_title,file_type,access_method,permission_result,created_at',
      ...rows.map((r) =>
        [r.id, r.user_id || '', r.email || '', r.template_id, `"${String(r.title || '').replace(/"/g, '""')}"`, r.file_type, r.access_method, r.permission_result, r.created_at].join(',')
      ),
    ].join('\n');
    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="aurel-downloads-report.csv"',
      },
    });
  }

  const byKind = await queryRows<RowDataPacket[]>(
    `SELECT kind, COUNT(*) AS count, SUM(views_count) AS total_views, SUM(downloads_count) AS total_downloads
     FROM templates WHERE deleted_at IS NULL GROUP BY kind`
  );

  const byTier = await queryRows<RowDataPacket[]>(
    `SELECT access_tier, COUNT(*) AS count FROM templates WHERE deleted_at IS NULL GROUP BY access_tier`
  );

  const storage = await getStorageUsageSummary();

  return NextResponse.json({ byKind, byTier, storage });
}
