import { cookies } from 'next/headers';
import type { NextRequest } from 'next/server';
import type { RowDataPacket } from 'mysql2/promise';
import { execSql, queryOne, queryRows } from '@/lib/db';
import { generateToken, getClientIp, sha256 } from '@/lib/security';

export const CUSTOMER_COOKIE = 'aurel_customer_session';
export const ADMIN_COOKIE = 'aurel_admin_session';

export interface AuthUser {
  id: number;
  fullName: string;
  email: string;
  avatarUrl: string | null;
  accountType: 'customer' | 'admin';
  status: 'active' | 'suspended' | 'deactivated';
  twoFactorEnabled: boolean;
  roles: string[];
  permissions: string[];
  isSuperAdmin: boolean;
}

interface UserRow extends RowDataPacket {
  id: number;
  full_name: string;
  email: string;
  avatar_url: string | null;
  account_type: 'customer' | 'admin';
  status: 'active' | 'suspended' | 'deactivated';
  two_factor_enabled: number;
}

export async function createSession(
  userId: number,
  scope: 'customer' | 'admin',
  req: NextRequest,
  rememberMe = false
): Promise<{ token: string; expiresAt: Date }> {
  const token = generateToken(32);
  const tokenHash = sha256(token);
  const ttlHours = rememberMe ? 24 * 30 : scope === 'admin' ? 12 : 24 * 7;
  const expiresAt = new Date(Date.now() + ttlHours * 3600 * 1000);
  const ip = getClientIp(req);
  const ua = (req.headers.get('user-agent') || '').slice(0, 500);

  await execSql(
    `INSERT INTO sessions (user_id, token_hash, session_scope, ip_address, user_agent, remember_me, expires_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [userId, tokenHash, scope, ip, ua, rememberMe ? 1 : 0, expiresAt]
  );

  await execSql('UPDATE users SET last_login_at = NOW() WHERE id = ?', [userId]);

  return { token, expiresAt };
}

export async function setSessionCookie(
  scope: 'customer' | 'admin',
  token: string,
  expiresAt: Date
) {
  const cookieStore = await cookies();
  cookieStore.set(scope === 'admin' ? ADMIN_COOKIE : CUSTOMER_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: expiresAt,
  });
}

export async function clearSessionCookie(scope: 'customer' | 'admin') {
  const cookieStore = await cookies();
  const cookieName = scope === 'admin' ? ADMIN_COOKIE : CUSTOMER_COOKIE;
  const raw = cookieStore.get(cookieName)?.value;
  if (raw) {
    await execSql(
      'UPDATE sessions SET revoked_at = NOW() WHERE token_hash = ? AND session_scope = ?',
      [sha256(raw), scope]
    );
  }
  cookieStore.delete(cookieName);
}

export async function getSessionUser(scope: 'customer' | 'admin'): Promise<AuthUser | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(scope === 'admin' ? ADMIN_COOKIE : CUSTOMER_COOKIE)?.value;
  if (!raw) return null;

  const tokenHash = sha256(raw);
  const row = await queryOne<UserRow>(
    `SELECT u.id, u.full_name, u.email, u.avatar_url, u.account_type, u.status, u.two_factor_enabled
     FROM sessions s
     INNER JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ?
       AND s.session_scope = ?
       AND s.revoked_at IS NULL
       AND s.expires_at > NOW()
       AND u.deleted_at IS NULL
     LIMIT 1`,
    [tokenHash, scope]
  );

  if (!row) return null;
  if (scope === 'admin' && row.account_type !== 'admin') return null;

  const roleRows = await queryRows<(RowDataPacket & { slug: string })[]>(
    `SELECT r.slug
     FROM user_roles ur
     INNER JOIN roles r ON r.id = ur.role_id
     WHERE ur.user_id = ?`,
    [row.id]
  );
  const roles = roleRows.map((r) => r.slug);
  const isSuperAdmin = roles.includes('super_admin');

  const permRows = await queryRows<(RowDataPacket & { key_name: string })[]>(
    `SELECT DISTINCT p.key_name
     FROM user_roles ur
     INNER JOIN role_permissions rp ON rp.role_id = ur.role_id
     INNER JOIN permissions p ON p.id = rp.permission_id
     WHERE ur.user_id = ?`,
    [row.id]
  );
  const permissions = permRows.map((p) => p.key_name);

  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    avatarUrl: row.avatar_url,
    accountType: row.account_type,
    status: row.status,
    twoFactorEnabled: Boolean(row.two_factor_enabled),
    roles,
    permissions,
    isSuperAdmin,
  };
}

export async function requireCustomerUser(): Promise<
  { ok: true; user: AuthUser } | { ok: false; status: number; error: string }
> {
  const user = await getSessionUser('customer');
  if (!user) {
    return { ok: false, status: 401, error: 'Please sign in to your account to continue.' };
  }
  if (user.status !== 'active') {
    return {
      ok: false,
      status: 403,
      error: 'Your account is currently suspended or deactivated. Contact support for assistance.',
    };
  }
  return { ok: true, user };
}

export async function requireAdminUser(requiredPermission?: string): Promise<
  { ok: true; admin: AuthUser } | { ok: false; status: number; error: string }
> {
  const admin = await getSessionUser('admin');
  if (!admin) {
    return { ok: false, status: 401, error: 'Admin authentication required.' };
  }
  if (admin.status !== 'active' || admin.accountType !== 'admin') {
    return { ok: false, status: 403, error: 'Admin account is inactive or unauthorized.' };
  }
  if (
    requiredPermission &&
    !admin.isSuperAdmin &&
    !admin.permissions.includes(requiredPermission)
  ) {
    await logAdminActivity({
      adminUserId: admin.id,
      adminName: admin.fullName,
      action: `PERMISSION_DENIED:${requiredPermission}`,
      targetType: 'security',
      targetLabel: requiredPermission,
      result: 'denied',
    });
    return {
      ok: false,
      status: 403,
      error: `Missing required permission: ${requiredPermission}`,
    };
  }
  return { ok: true, admin };
}

export async function logAdminActivity({
  adminUserId,
  adminName,
  action,
  targetType,
  targetId = null,
  targetLabel = null,
  details = null,
  result = 'success',
  ipAddress = null,
}: {
  adminUserId: number | null;
  adminName: string;
  action: string;
  targetType: string;
  targetId?: string | number | null;
  targetLabel?: string | null;
  details?: Record<string, unknown> | null;
  result?: 'success' | 'denied' | 'error';
  ipAddress?: string | null;
}) {
  try {
    await execSql(
      `INSERT INTO admin_activity_logs (admin_user_id, admin_name, action, target_type, target_id, target_label, details_json, result, ip_address)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        adminUserId,
        adminName,
        action,
        targetType,
        targetId !== null ? String(targetId) : null,
        targetLabel,
        details ? JSON.stringify(details) : null,
        result,
        ipAddress,
      ]
    );
  } catch (err) {
    console.error('[audit] Failed to log admin activity:', err);
  }
}

export async function createNotification({
  audience = 'admin',
  userId = null,
  type,
  title,
  message,
  linkUrl = null,
}: {
  audience?: 'admin' | 'user';
  userId?: number | null;
  type: string;
  title: string;
  message: string;
  linkUrl?: string | null;
}) {
  try {
    await execSql(
      `INSERT INTO notifications (audience, user_id, type, title, message, link_url)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [audience, userId, type, title, message, linkUrl]
    );
  } catch (err) {
    console.error('[notifications] Failed:', err);
  }
}
