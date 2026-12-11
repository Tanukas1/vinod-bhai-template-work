import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2/promise';
import { queryOne, queryRows } from '@/lib/db';
import { requireAdminUser } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const auth = await requireAdminUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const sp = req.nextUrl.searchParams;
  const range = sp.get('range') || '30d'; // today | 7d | 30d | 90d | custom
  const fromParam = sp.get('from');
  const toParam = sp.get('to');

  let rangeClause = 'created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)';
  const rangeParams: unknown[] = [];

  if (range === 'today') {
    rangeClause = 'DATE(created_at) = CURDATE()';
  } else if (range === '7d') {
    rangeClause = 'created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)';
  } else if (range === '90d') {
    rangeClause = 'created_at >= DATE_SUB(NOW(), INTERVAL 90 DAY)';
  } else if (range === 'custom' && fromParam && toParam) {
    rangeClause = 'DATE(created_at) BETWEEN ? AND ?';
    rangeParams.push(fromParam, toParam);
  }

  const userStats = await queryOne<RowDataPacket>(
    `SELECT
       COUNT(*) AS total_users,
       SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) AS active_users,
       SUM(CASE WHEN status = 'suspended' THEN 1 ELSE 0 END) AS suspended_users,
       SUM(CASE WHEN DATE(created_at) = CURDATE() THEN 1 ELSE 0 END) AS new_today,
       SUM(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY) THEN 1 ELSE 0 END) AS new_week,
       SUM(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY) THEN 1 ELSE 0 END) AS new_month
     FROM users
     WHERE deleted_at IS NULL AND account_type = 'customer'`
  );

  const templateStats = await queryOne<RowDataPacket>(
    `SELECT
       SUM(CASE WHEN kind = 'graphic' THEN 1 ELSE 0 END) AS total_graphic,
       SUM(CASE WHEN kind = 'video' THEN 1 ELSE 0 END) AS total_video,
       SUM(CASE WHEN kind = 'wedding_invitation' THEN 1 ELSE 0 END) AS total_wedding,
       SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END) AS published_templates,
       SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) AS draft_templates
     FROM templates
     WHERE deleted_at IS NULL`
  );

  const downloadStats = await queryOne<RowDataPacket>(
    `SELECT
       COUNT(*) AS total_downloads,
       SUM(CASE WHEN DATE(created_at) = CURDATE() AND permission_result = 'allowed' THEN 1 ELSE 0 END) AS downloads_today
     FROM downloads
     WHERE permission_result = 'allowed'`
  );

  const pendingReqRow = await queryOne<RowDataPacket & { cnt: number }>(
    "SELECT COUNT(*) AS cnt FROM download_requests WHERE status = 'pending'"
  );

  const orderStats = await queryOne<RowDataPacket>(
    `SELECT
       COUNT(*) AS total_orders,
       SUM(CASE WHEN status IN ('pending', 'awaiting_gateway') THEN 1 ELSE 0 END) AS pending_orders,
       0 AS completed_orders
     FROM orders`
  );

  const registrationChart = await queryRows<RowDataPacket[]>(
    `SELECT DATE_FORMAT(created_at, '%Y-%m-%d') AS day, COUNT(*) AS count
     FROM users
     WHERE deleted_at IS NULL AND ${rangeClause}
     GROUP BY day
     ORDER BY day ASC`,
    rangeParams
  );

  const dailyActivityChart = await queryRows<RowDataPacket[]>(
    `SELECT DATE_FORMAT(created_at, '%Y-%m-%d') AS day, COUNT(*) AS logins
     FROM login_activity
     WHERE success = 1 AND ${rangeClause}
     GROUP BY day
     ORDER BY day ASC`,
    rangeParams
  );

  const mostDownloaded = await queryRows<RowDataPacket[]>(
    `SELECT id, title, kind, downloads_count, views_count, access_tier, thumbnail_url
     FROM templates
     WHERE deleted_at IS NULL
     ORDER BY downloads_count DESC
     LIMIT 5`
  );

  const popularWeddings = await queryRows<RowDataPacket[]>(
    `SELECT t.id, t.title, t.duration_sec, t.aspect_ratio, t.access_tier, t.views_count, t.downloads_count, t.thumbnail_url, c.name AS category_name
     FROM templates t
     LEFT JOIN template_categories c ON c.id = t.category_id
     WHERE t.kind = 'wedding_invitation' AND t.deleted_at IS NULL
     ORDER BY t.views_count DESC, t.downloads_count DESC
     LIMIT 5`
  );

  const recentUsers = await queryRows<RowDataPacket[]>(
    `SELECT id, full_name, email, status, last_login_at, created_at
     FROM users
     WHERE deleted_at IS NULL AND account_type = 'customer'
     ORDER BY created_at DESC
     LIMIT 6`
  );

  const recentDownloads = await queryRows<RowDataPacket[]>(
    `SELECT d.id, d.file_type, d.permission_result, d.created_at, u.full_name, t.title AS template_title
     FROM downloads d
     LEFT JOIN users u ON u.id = d.user_id
     LEFT JOIN templates t ON t.id = d.template_id
     ORDER BY d.created_at DESC
     LIMIT 6`
  );

  const recentTemplates = await queryRows<RowDataPacket[]>(
    `SELECT id, title, kind, status, access_tier, created_at
     FROM templates
     WHERE deleted_at IS NULL
     ORDER BY created_at DESC
     LIMIT 5`
  );

  const recentAuditLogs = await queryRows<RowDataPacket[]>(
    `SELECT id, admin_name, action, target_type, target_label, result, created_at
     FROM admin_activity_logs
     ORDER BY created_at DESC
     LIMIT 8`
  );

  const pendingApprovals = await queryRows<RowDataPacket[]>(
    `SELECT dr.id, dr.requested_format, dr.user_note, dr.created_at, u.full_name, u.email, t.title AS template_title
     FROM download_requests dr
     INNER JOIN users u ON u.id = dr.user_id
     INNER JOIN templates t ON t.id = dr.template_id
     WHERE dr.status = 'pending'
     ORDER BY dr.created_at ASC
     LIMIT 6`
  );

  const unreadNotifications = await queryOne<RowDataPacket & { cnt: number }>(
    "SELECT COUNT(*) AS cnt FROM notifications WHERE audience = 'admin' AND is_read = 0"
  );

  return NextResponse.json({
    kpis: {
      totalUsers: Number(userStats?.total_users || 0),
      activeUsers: Number(userStats?.active_users || 0),
      suspendedUsers: Number(userStats?.suspended_users || 0),
      newToday: Number(userStats?.new_today || 0),
      newWeek: Number(userStats?.new_week || 0),
      newMonth: Number(userStats?.new_month || 0),
      totalGraphic: Number(templateStats?.total_graphic || 0),
      totalVideo: Number(templateStats?.total_video || 0),
      totalWedding: Number(templateStats?.total_wedding || 0),
      publishedTemplates: Number(templateStats?.published_templates || 0),
      draftTemplates: Number(templateStats?.draft_templates || 0),
      totalDownloads: Number(downloadStats?.total_downloads || 0),
      downloadsToday: Number(downloadStats?.downloads_today || 0),
      pendingRequests: Number(pendingReqRow?.cnt || 0),
      totalOrders: Number(orderStats?.total_orders || 0),
      pendingOrders: Number(orderStats?.pending_orders || 0),
      completedOrders: Number(orderStats?.completed_orders || 0),
      revenueEnabled: false,
      unreadNotifications: Number(unreadNotifications?.cnt || 0),
    },
    charts: {
      registrationGrowth: registrationChart,
      dailyActivity: dailyActivityChart,
    },
    lists: {
      mostDownloaded,
      popularWeddings,
      recentUsers,
      recentDownloads,
      recentTemplates,
      recentAuditLogs,
      pendingApprovals,
    },
  });
}
