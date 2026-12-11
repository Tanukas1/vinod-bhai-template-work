import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2/promise';
import { execSql, queryRows, withTransaction } from '@/lib/db';
import { logAdminActivity, requireAdminUser } from '@/lib/auth';
import { generateTotpSecret, getClientIp, verifySameOrigin, verifyTotpCode } from '@/lib/security';

export async function GET() {
  const auth = await requireAdminUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const settingsRows = await queryRows<(RowDataPacket & { setting_key: string; setting_value: string })[]>(
    'SELECT setting_key, setting_value FROM website_settings'
  );
  const settings = Object.fromEntries(settingsRows.map((r) => [r.setting_key, r.setting_value]));

  const roles = await queryRows<RowDataPacket[]>('SELECT * FROM roles ORDER BY id ASC');
  const permissions = await queryRows<RowDataPacket[]>(
    'SELECT * FROM permissions ORDER BY group_name ASC, id ASC'
  );
  const rolePermissions = await queryRows<RowDataPacket[]>(
    'SELECT role_id, permission_id FROM role_permissions'
  );

  return NextResponse.json({
    settings,
    roles,
    permissions,
    rolePermissions,
    currentAdmin: auth.admin,
  });
}

export async function PATCH(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  }

  const body = (await req.json()) as {
    action?: 'save_settings' | 'save_role_permissions' | 'setup_2fa' | 'enable_2fa' | 'disable_2fa';
    settings?: Record<string, string>;
    roleId?: number;
    permissionIds?: number[];
    totpCode?: string;
  };

  if (body.action === 'setup_2fa' || body.action === 'enable_2fa' || body.action === 'disable_2fa') {
    const auth = await requireAdminUser();
    if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

    if (body.action === 'setup_2fa') {
      const secret = generateTotpSecret();
      await execSql('UPDATE users SET two_factor_secret = ?, two_factor_enabled = 0 WHERE id = ?', [
        secret,
        auth.admin.id,
      ]);
      return NextResponse.json({
        secret,
        otpauthUrl: `otpauth://totp/AUREL-Admin:${encodeURIComponent(auth.admin.email)}?secret=${secret}&issuer=AUREL`,
      });
    }

    if (body.action === 'enable_2fa') {
      const rows = await queryRows<(RowDataPacket & { two_factor_secret: string | null })[]>(
        'SELECT two_factor_secret FROM users WHERE id = ?',
        [auth.admin.id]
      );
      const sec = rows[0]?.two_factor_secret;
      if (!sec || !body.totpCode || !verifyTotpCode(sec, body.totpCode)) {
        return NextResponse.json({ error: 'Invalid 6-digit TOTP code.' }, { status: 400 });
      }
      await execSql('UPDATE users SET two_factor_enabled = 1 WHERE id = ?', [auth.admin.id]);
      return NextResponse.json({ ok: true, twoFactorEnabled: true });
    }

    await execSql('UPDATE users SET two_factor_enabled = 0, two_factor_secret = NULL WHERE id = ?', [
      auth.admin.id,
    ]);
    return NextResponse.json({ ok: true, twoFactorEnabled: false });
  }

  if (body.action === 'save_role_permissions' && body.roleId && Array.isArray(body.permissionIds)) {
    const auth = await requireAdminUser('roles.manage');
    if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });
    if (!auth.admin.isSuperAdmin) {
      return NextResponse.json(
        { error: 'Only Super Admin can modify role permission matrices.' },
        { status: 403 }
      );
    }

    const roleRows = await queryRows<(RowDataPacket & { slug: string })[]>(
      'SELECT slug FROM roles WHERE id = ?',
      [body.roleId]
    );
    if (roleRows[0]?.slug === 'super_admin') {
      return NextResponse.json(
        { error: 'Super Admin always retains complete permissions.' },
        { status: 400 }
      );
    }

    const roleId = Number(body.roleId);
    const permissionIds = body.permissionIds.map((pid) => Number(pid));

    await withTransaction(async (conn) => {
      await conn.execute('DELETE FROM role_permissions WHERE role_id = ?', [roleId]);
      for (const pid of permissionIds) {
        await conn.execute('INSERT IGNORE INTO role_permissions (role_id, permission_id) VALUES (?, ?)', [
          roleId,
          pid,
        ]);
      }
    });

    await logAdminActivity({
      adminUserId: auth.admin.id,
      adminName: auth.admin.fullName,
      action: 'ROLE_PERMISSIONS_UPDATE',
      targetType: 'role',
      targetId: body.roleId,
      result: 'success',
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ ok: true });
  }

  const auth = await requireAdminUser('settings.manage');
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  for (const [k, v] of Object.entries(body.settings || {})) {
    await execSql(
      `INSERT INTO website_settings (setting_key, setting_value, updated_by)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), updated_by = VALUES(updated_by)`,
      [k, String(v), auth.admin.id]
    );
  }

  await logAdminActivity({
    adminUserId: auth.admin.id,
    adminName: auth.admin.fullName,
    action: 'WEBSITE_SETTINGS_UPDATE',
    targetType: 'settings',
    details: body.settings || null,
    result: 'success',
    ipAddress: getClientIp(req),
  });

  return NextResponse.json({ ok: true });
}
