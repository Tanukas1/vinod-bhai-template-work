import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2/promise';
import { execSql, queryOne } from '@/lib/db';
import { createSession, setSessionCookie } from '@/lib/auth';
import {
  checkRateLimit,
  getClientIp,
  verifyPassword,
  verifySameOrigin,
  verifyTotpCode,
} from '@/lib/security';

interface UserAuthRow extends RowDataPacket {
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
  const rl = checkRateLimit(`cust-login:${ip}`, 15, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many login attempts. Please wait ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  let body: { email?: string; password?: string; rememberMe?: boolean; totpCode?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request.' }, { status: 400 });
  }

  const email = (body.email || '').trim().toLowerCase();
  const password = body.password || '';
  const ua = (req.headers.get('user-agent') || '').slice(0, 500);

  if (!email || !password) {
    return NextResponse.json({ error: 'Email and password are required.' }, { status: 422 });
  }

  const user = await queryOne<UserAuthRow>(
    `SELECT id, full_name, email, password_hash, account_type, status, two_factor_enabled, two_factor_secret, deleted_at
     FROM users WHERE email = ? LIMIT 1`,
    [email]
  );

  if (!user || user.deleted_at || !verifyPassword(password, user.password_hash)) {
    await execSql(
      `INSERT INTO login_activity (user_id, email_attempted, scope, success, ip_address, user_agent, failure_reason)
       VALUES (?, ?, 'customer', 0, ?, ?, 'invalid_credentials')`,
      [user?.id ?? null, email, ip, ua]
    );
    return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
  }

  if (user.status !== 'active') {
    await execSql(
      `INSERT INTO login_activity (user_id, email_attempted, scope, success, ip_address, user_agent, failure_reason)
       VALUES (?, ?, 'customer', 0, ?, ?, ?)`,
      [user.id, email, ip, ua, `account_${user.status}`]
    );
    return NextResponse.json(
      { error: `Your account is currently ${user.status}. Please contact support.` },
      { status: 403 }
    );
  }

  if (user.two_factor_enabled && user.two_factor_secret) {
    if (!body.totpCode) {
      return NextResponse.json({ requiresTwoFactor: true }, { status: 200 });
    }
    if (!verifyTotpCode(user.two_factor_secret, body.totpCode)) {
      await execSql(
        `INSERT INTO login_activity (user_id, email_attempted, scope, success, ip_address, user_agent, failure_reason)
         VALUES (?, ?, 'customer', 0, ?, ?, 'invalid_2fa')`,
        [user.id, email, ip, ua]
      );
      return NextResponse.json({ error: 'Invalid 2FA verification code.' }, { status: 401 });
    }
  }

  await execSql(
    `INSERT INTO login_activity (user_id, email_attempted, scope, success, ip_address, user_agent)
     VALUES (?, ?, 'customer', 1, ?, ?)`,
    [user.id, email, ip, ua]
  );

  const { token, expiresAt } = await createSession(
    user.id,
    'customer',
    req,
    Boolean(body.rememberMe)
  );
  await setSessionCookie('customer', token, expiresAt);

  return NextResponse.json({
    ok: true,
    user: { id: user.id, fullName: user.full_name, email: user.email },
  });
}
