import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2/promise';
import { execSql, queryOne } from '@/lib/db';
import { createSession, logAdminActivity, setSessionCookie } from '@/lib/auth';
import {
  checkRateLimit,
  getClientIp,
  verifyPassword,
  verifySameOrigin,
  verifyTotpCode,
} from '@/lib/security';

interface AdminUserRow extends RowDataPacket {
  id: number;
  full_name: string;
  email: string;
  password_hash: string;
  account_type: 'customer' | 'admin';
  status: 'active' | 'suspended' | 'deactivated';
  two_factor_enabled: number;
  two_factor_secret: string | null;
  deleted_at: string | null;
}

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const ip = getClientIp(req);
  const rl = checkRateLimit(`admin-login:${ip}`, 8, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many admin login attempts. Wait ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  let body: { email?: string; password?: string; rememberMe?: boolean; totpCode?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const email = (body.email || '').trim().toLowerCase();
  const password = body.password || '';
  const ua = (req.headers.get('user-agent') || '').slice(0, 500);

  if (!email || !password) {
    return NextResponse.json({ error: 'Email and password are required.' }, { status: 422 });
  }

  const user = await queryOne<AdminUserRow>(
    `SELECT id, full_name, email, password_hash, account_type, status, two_factor_enabled, two_factor_secret, deleted_at
     FROM users WHERE email = ? LIMIT 1`,
    [email]
  );

  if (!user || user.deleted_at || !verifyPassword(password, user.password_hash)) {
    await execSql(
      `INSERT INTO login_activity (user_id, email_attempted, scope, success, ip_address, user_agent, failure_reason)
       VALUES (?, ?, 'admin', 0, ?, ?, 'invalid_credentials')`,
      [user?.id ?? null, email, ip, ua]
    );
    return NextResponse.json({ error: 'Invalid admin credentials.' }, { status: 401 });
  }

  if (user.account_type !== 'admin') {
    await execSql(
      `INSERT INTO login_activity (user_id, email_attempted, scope, success, ip_address, user_agent, failure_reason)
       VALUES (?, ?, 'admin', 0, ?, ?, 'non_admin_account')`,
      [user.id, email, ip, ua]
    );
    await logAdminActivity({
      adminUserId: user.id,
      adminName: user.full_name,
      action: 'ADMIN_LOGIN_BLOCKED',
      targetType: 'auth',
      targetLabel: email,
      result: 'denied',
      ipAddress: ip,
    });
    return NextResponse.json(
      { error: 'Unauthorized: Customer accounts cannot access the Admin Portal.' },
      { status: 403 }
    );
  }

  if (user.status !== 'active') {
    return NextResponse.json(
      { error: `Admin account is ${user.status}.` },
      { status: 403 }
    );
  }

  if (user.two_factor_enabled && user.two_factor_secret) {
    if (!body.totpCode) {
      return NextResponse.json({ requiresTwoFactor: true }, { status: 200 });
    }
    if (!verifyTotpCode(user.two_factor_secret, body.totpCode)) {
      await logAdminActivity({
        adminUserId: user.id,
        adminName: user.full_name,
        action: 'ADMIN_2FA_FAILED',
        targetType: 'auth',
        targetLabel: email,
        result: 'denied',
        ipAddress: ip,
      });
      return NextResponse.json({ error: 'Invalid 2FA verification code.' }, { status: 401 });
    }
  }

  await execSql(
    `INSERT INTO login_activity (user_id, email_attempted, scope, success, ip_address, user_agent)
     VALUES (?, ?, 'admin', 1, ?, ?)`,
    [user.id, email, ip, ua]
  );

  await logAdminActivity({
    adminUserId: user.id,
    adminName: user.full_name,
    action: 'ADMIN_LOGIN',
    targetType: 'auth',
    targetId: user.id,
    targetLabel: email,
    result: 'success',
    ipAddress: ip,
  });

  const { token, expiresAt } = await createSession(
    user.id,
    'admin',
    req,
    Boolean(body.rememberMe)
  );
  await setSessionCookie('admin', token, expiresAt);

  return NextResponse.json({
    ok: true,
    admin: { id: user.id, fullName: user.full_name, email: user.email },
  });
}
