import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2/promise';
import { execSql, queryOne, queryRows } from '@/lib/db';
import { logAdminActivity, requireAdminUser } from '@/lib/auth';
import { getClientIp, verifySameOrigin } from '@/lib/security';

export async function GET() {
  const auth = await requireAdminUser('audit.view');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const logs = await queryRows<RowDataPacket[]>(
    'SELECT * FROM admin_activity_logs ORDER BY created_at DESC LIMIT 120'
  );

  const notifications = await queryRows<RowDataPacket[]>(
    "SELECT * FROM notifications WHERE audience = 'admin' ORDER BY created_at DESC LIMIT 40"
  );

  const tickets = await queryRows<RowDataPacket[]>(
    'SELECT * FROM support_tickets ORDER BY created_at DESC LIMIT 40'
  );

  const reviews = await queryRows<RowDataPacket[]>(
    `SELECT r.*, u.full_name, t.title AS template_title
     FROM template_reviews r
     INNER JOIN users u ON u.id = r.user_id
     INNER JOIN templates t ON t.id = r.template_id
     ORDER BY r.created_at DESC LIMIT 40`
  );

  // Live DB health check
  const dbPing = await queryOne<RowDataPacket & { ok: number }>('SELECT 1 AS ok');

  return NextResponse.json({
    logs,
    notifications,
    tickets,
    reviews,
    systemHealth: {
      databaseConnected: dbPing?.ok === 1,
      serverTimeUtc: new Date().toISOString(),
    },
  });
}

export async function PATCH(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  }
  const body = (await req.json()) as {
    action?: 'mark_notifications_read' | 'update_ticket' | 'moderate_review';
    ticketId?: number;
    status?: string;
    adminReply?: string;
    reviewId?: number;
  };

  if (body.action === 'mark_notifications_read') {
    const auth = await requireAdminUser('notifications.view');
    if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });
    await execSql("UPDATE notifications SET is_read = 1 WHERE audience = 'admin'");
    return NextResponse.json({ ok: true });
  }

  if (body.action === 'update_ticket' && body.ticketId) {
    const auth = await requireAdminUser('support.manage');
    if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });
    await execSql(
      'UPDATE support_tickets SET status = COALESCE(?, status), admin_reply = COALESCE(?, admin_reply) WHERE id = ?',
      [body.status || null, body.adminReply ?? null, body.ticketId]
    );
    await logAdminActivity({
      adminUserId: auth.admin.id,
      adminName: auth.admin.fullName,
      action: 'SUPPORT_TICKET_UPDATE',
      targetType: 'support_ticket',
      targetId: body.ticketId,
      ipAddress: getClientIp(req),
    });
    return NextResponse.json({ ok: true });
  }

  if (body.action === 'moderate_review' && body.reviewId && body.status) {
    const auth = await requireAdminUser('support.manage');
    if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });
    await execSql('UPDATE template_reviews SET status = ? WHERE id = ?', [
      body.status,
      body.reviewId,
    ]);
    await logAdminActivity({
      adminUserId: auth.admin.id,
      adminName: auth.admin.fullName,
      action: `REVIEW_${body.status.toUpperCase()}`,
      targetType: 'review',
      targetId: body.reviewId,
      ipAddress: getClientIp(req),
    });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: 'Unsupported action.' }, { status: 400 });
}
