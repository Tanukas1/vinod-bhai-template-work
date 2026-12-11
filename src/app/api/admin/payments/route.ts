import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2/promise';
import { execSql, queryRows } from '@/lib/db';
import { logAdminActivity, requireAdminUser } from '@/lib/auth';
import { getClientIp, verifySameOrigin } from '@/lib/security';

export async function GET() {
  const auth = await requireAdminUser('orders.manage');
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const [payments, webhooks, grants] = await Promise.all([
    queryRows<RowDataPacket[]>(
      `SELECT p.*, u.full_name, u.email, o.order_number
       FROM payments p
       INNER JOIN users u ON u.id = p.user_id
       INNER JOIN orders o ON o.id = p.order_id
       ORDER BY p.created_at DESC LIMIT 80`
    ),
    queryRows<RowDataPacket[]>(
      `SELECT id, provider, event_id, event_type, signature_valid, processed, created_at
       FROM payment_webhooks ORDER BY created_at DESC LIMIT 40`
    ),
    queryRows<RowDataPacket[]>(
      `SELECT g.*, u.full_name, u.email, t.title AS template_title
       FROM access_grants g
       INNER JOIN users u ON u.id = g.user_id
       INNER JOIN templates t ON t.id = g.template_id
       ORDER BY g.created_at DESC LIMIT 60`
    ),
  ]);

  const gatewayConfigured = Boolean(
    process.env.RAZORPAY_KEY_ID?.trim() && process.env.RAZORPAY_KEY_SECRET?.trim()
  );

  return NextResponse.json({
    gatewayConfigured,
    razorpayKeyPreview: process.env.RAZORPAY_KEY_ID ? `${process.env.RAZORPAY_KEY_ID.slice(0, 8)}…` : null,
    payments,
    webhooks,
    grants,
  });
}

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  const auth = await requireAdminUser('downloads.approve');
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const body = (await req.json()) as {
    userId?: number;
    templateId?: number;
    maxDownloads?: number | null;
    expiresHours?: number | null;
    reason?: string;
  };

  if (!body.userId || !body.templateId) {
    return NextResponse.json({ error: 'userId and templateId are required.' }, { status: 422 });
  }

  const expiresAt = body.expiresHours
    ? new Date(Date.now() + Number(body.expiresHours) * 3600_000)
    : null;

  await execSql(
    `INSERT INTO access_grants (user_id, template_id, grant_type, reason, expires_at, max_downloads, granted_by, is_active)
     VALUES (?, ?, 'admin_grant', ?, ?, ?, ?, 1)`,
    [
      Number(body.userId),
      Number(body.templateId),
      (body.reason || 'Granted by administrator').slice(0, 240),
      expiresAt,
      body.maxDownloads ? Number(body.maxDownloads) : null,
      auth.admin.id,
    ]
  );

  await logAdminActivity({
    adminUserId: auth.admin.id,
    adminName: auth.admin.fullName,
    action: 'ACCESS_GRANT_CREATE',
    targetType: 'access_grant',
    targetId: `${body.userId}:${body.templateId}`,
    result: 'success',
    ipAddress: getClientIp(req),
  });

  return NextResponse.json({ ok: true });
}
