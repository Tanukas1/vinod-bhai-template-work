import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2/promise';
import { execSql, queryOne } from '@/lib/db';
import { createNotification, createSession, setSessionCookie } from '@/lib/auth';
import { checkRateLimit, getClientIp, hashPassword, verifySameOrigin } from '@/lib/security';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const ip = getClientIp(req);
  const rl = checkRateLimit(`register:${ip}`, 10, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many registration attempts. Try again in ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  const regSetting = await queryOne<RowDataPacket & { setting_value: string }>(
    "SELECT setting_value FROM website_settings WHERE setting_key = 'registration_enabled'"
  );
  if (regSetting && regSetting.setting_value === 'false') {
    return NextResponse.json(
      { error: 'New user registrations are temporarily disabled by the administrator.' },
      { status: 403 }
    );
  }

  let body: { fullName?: string; email?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }

  const fullName = (body.fullName || '').trim();
  const email = (body.email || '').trim().toLowerCase();
  const password = body.password || '';

  if (fullName.length < 2) {
    return NextResponse.json({ error: 'Please enter your full name.' }, { status: 422 });
  }
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 422 });
  }
  if (password.length < 8) {
    return NextResponse.json(
      { error: 'Password must be at least 8 characters long.' },
      { status: 422 }
    );
  }

  const existing = await queryOne<RowDataPacket & { id: number }>(
    'SELECT id FROM users WHERE email = ? LIMIT 1',
    [email]
  );
  if (existing) {
    return NextResponse.json(
      { error: 'An account with this email already exists.' },
      { status: 409 }
    );
  }

  const passHash = hashPassword(password);
  const res = await execSql(
    `INSERT INTO users (full_name, email, password_hash, account_type, status)
     VALUES (?, ?, ?, 'customer', 'active')`,
    [fullName, email, passHash]
  );
  const userId = res.insertId;

  const customerRole = await queryOne<RowDataPacket & { id: number }>(
    "SELECT id FROM roles WHERE slug = 'customer' LIMIT 1"
  );
  if (customerRole) {
    await execSql('INSERT IGNORE INTO user_roles (user_id, role_id) VALUES (?, ?)', [
      userId,
      customerRole.id,
    ]);
  }

  await execSql(
    `INSERT INTO login_activity (user_id, email_attempted, scope, success, ip_address, user_agent)
     VALUES (?, ?, 'customer', 1, ?, ?)`,
    [userId, email, ip, (req.headers.get('user-agent') || '').slice(0, 500)]
  );

  await createNotification({
    audience: 'admin',
    type: 'user_registered',
    title: 'New User Registered',
    message: `${fullName} (${email}) joined AUREL Creative Studio.`,
    linkUrl: `/admin/users/${userId}`,
  });

  const { token, expiresAt } = await createSession(userId, 'customer', req, true);
  await setSessionCookie('customer', token, expiresAt);

  return NextResponse.json({
    ok: true,
    user: { id: userId, fullName, email, accountType: 'customer' },
  });
}
