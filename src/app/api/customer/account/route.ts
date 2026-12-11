import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2/promise';
import { execSql, queryOne, queryRows } from '@/lib/db';
import { requireCustomerUser } from '@/lib/auth';
import { generateTotpSecret, verifySameOrigin, verifyTotpCode } from '@/lib/security';

export async function GET() {
  const auth = await requireCustomerUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const uid = auth.user.id;
  const profile = await queryOne<RowDataPacket>(
    `SELECT id, full_name, email, avatar_url, status, two_factor_enabled, last_login_at, created_at
     FROM users WHERE id = ? LIMIT 1`,
    [uid]
  );

  const loginActivity = await queryRows<RowDataPacket[]>(
    `SELECT id, scope, success, ip_address, user_agent, failure_reason, created_at
     FROM login_activity WHERE user_id = ? ORDER BY created_at DESC LIMIT 15`,
    [uid]
  );

  const downloads = await queryRows<RowDataPacket[]>(
    `SELECT d.id, d.template_id, d.file_type, d.access_method, d.permission_result, d.created_at,
            t.title AS template_title, t.kind
     FROM downloads d
     LEFT JOIN templates t ON t.id = d.template_id
     WHERE d.user_id = ?
     ORDER BY d.created_at DESC LIMIT 30`,
    [uid]
  );

  const downloadRequests = await queryRows<RowDataPacket[]>(
    `SELECT dr.id, dr.template_id, dr.requested_format, dr.user_note, dr.status, dr.admin_note, dr.reviewed_at, dr.created_at,
            t.title AS template_title, t.kind
     FROM download_requests dr
     LEFT JOIN templates t ON t.id = dr.template_id
     WHERE dr.user_id = ?
     ORDER BY dr.created_at DESC LIMIT 30`,
    [uid]
  );

  const recentlyViewed = await queryRows<RowDataPacket[]>(
    `SELECT tv.template_id, MAX(tv.viewed_at) AS last_viewed, t.title, t.slug, t.kind, t.thumbnail_url, t.access_tier
     FROM template_views tv
     INNER JOIN templates t ON t.id = tv.template_id
     WHERE tv.user_id = ? AND t.status = 'published' AND t.deleted_at IS NULL
     GROUP BY tv.template_id, t.title, t.slug, t.kind, t.thumbnail_url, t.access_tier
     ORDER BY last_viewed DESC LIMIT 8`,
    [uid]
  );

  const orders = await queryRows<RowDataPacket[]>(
    `SELECT id, order_number, total_amount_inr, currency, status, payment_provider, created_at
     FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 20`,
    [uid]
  );

  const notifications = await queryRows<RowDataPacket[]>(
    `SELECT id, type, title, message, is_read, link_url, created_at
     FROM notifications WHERE audience = 'user' AND user_id = ?
     ORDER BY created_at DESC LIMIT 20`,
    [uid]
  );

  return NextResponse.json({
    profile,
    loginActivity,
    downloads,
    downloadRequests,
    recentlyViewed,
    orders,
    notifications,
  });
}

export async function PATCH(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  }
  const auth = await requireCustomerUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await req.json()) as {
    action?: 'update_profile' | 'setup_2fa' | 'enable_2fa' | 'disable_2fa';
    fullName?: string;
    totpCode?: string;
  };

  if (body.action === 'setup_2fa') {
    const secret = generateTotpSecret();
    await execSql('UPDATE users SET two_factor_secret = ?, two_factor_enabled = 0 WHERE id = ?', [
      secret,
      auth.user.id,
    ]);
    const otpauthUrl = `otpauth://totp/AUREL:${encodeURIComponent(auth.user.email)}?secret=${secret}&issuer=AUREL`;
    return NextResponse.json({ secret, otpauthUrl });
  }

  if (body.action === 'enable_2fa') {
    const row = await queryOne<RowDataPacket & { two_factor_secret: string | null }>(
      'SELECT two_factor_secret FROM users WHERE id = ?',
      [auth.user.id]
    );
    if (!row?.two_factor_secret || !body.totpCode || !verifyTotpCode(row.two_factor_secret, body.totpCode)) {
      return NextResponse.json({ error: 'Invalid 6-digit verification code.' }, { status: 400 });
    }
    await execSql('UPDATE users SET two_factor_enabled = 1 WHERE id = ?', [auth.user.id]);
    return NextResponse.json({ ok: true, twoFactorEnabled: true });
  }

  if (body.action === 'disable_2fa') {
    await execSql('UPDATE users SET two_factor_enabled = 0, two_factor_secret = NULL WHERE id = ?', [
      auth.user.id,
    ]);
    return NextResponse.json({ ok: true, twoFactorEnabled: false });
  }

  if (body.fullName && body.fullName.trim().length >= 2) {
    await execSql('UPDATE users SET full_name = ? WHERE id = ?', [
      body.fullName.trim().slice(0, 150),
      auth.user.id,
    ]);
  }

  return NextResponse.json({ ok: true });
}
