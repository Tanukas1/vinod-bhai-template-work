import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2/promise';
import { execSql, queryOne, queryRows, withTransaction } from '@/lib/db';
import { logAdminActivity, requireAdminUser } from '@/lib/auth';
import { getClientIp, verifySameOrigin } from '@/lib/security';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminUser('users.view');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const userId = Number(id);

  const user = await queryOne<RowDataPacket>(
    `SELECT id, full_name, email, avatar_url, account_type, status, two_factor_enabled, admin_notes, last_login_at, deleted_at, created_at, updated_at
     FROM users WHERE id = ? LIMIT 1`,
    [userId]
  );
  if (!user) {
    return NextResponse.json({ error: 'User not found.' }, { status: 404 });
  }

  const roles = await queryRows<RowDataPacket[]>(
    `SELECT r.id, r.slug, r.name FROM user_roles ur INNER JOIN roles r ON r.id = ur.role_id WHERE ur.user_id = ?`,
    [userId]
  );

  const loginActivity = await queryRows<RowDataPacket[]>(
    'SELECT * FROM login_activity WHERE user_id = ? ORDER BY created_at DESC LIMIT 25',
    [userId]
  );

  const templatesViewed = await queryRows<RowDataPacket[]>(
    `SELECT tv.template_id, MAX(tv.viewed_at) AS viewed_at, t.title, t.kind
     FROM template_views tv INNER JOIN templates t ON t.id = tv.template_id
     WHERE tv.user_id = ? GROUP BY tv.template_id, t.title, t.kind ORDER BY viewed_at DESC LIMIT 15`,
    [userId]
  );

  const favorites = await queryRows<RowDataPacket[]>(
    `SELECT f.*, t.title, t.kind FROM favorites f INNER JOIN templates t ON t.id = f.template_id WHERE f.user_id = ? ORDER BY f.created_at DESC`,
    [userId]
  );

  const savedDesigns = await queryRows<RowDataPacket[]>(
    `SELECT id, template_id, kind, title, render_status, updated_at, created_at
     FROM user_projects WHERE user_id = ? AND deleted_at IS NULL ORDER BY updated_at DESC`,
    [userId]
  );

  const downloads = await queryRows<RowDataPacket[]>(
    `SELECT d.*, t.title AS template_title FROM downloads d LEFT JOIN templates t ON t.id = d.template_id WHERE d.user_id = ? ORDER BY d.created_at DESC LIMIT 30`,
    [userId]
  );

  const downloadRequests = await queryRows<RowDataPacket[]>(
    `SELECT dr.*, t.title AS template_title FROM download_requests dr LEFT JOIN templates t ON t.id = dr.template_id WHERE dr.user_id = ? ORDER BY dr.created_at DESC`,
    [userId]
  );

  const orders = await queryRows<RowDataPacket[]>(
    'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
    [userId]
  );

  return NextResponse.json({
    user,
    roles,
    loginActivity,
    templatesViewed,
    favorites,
    savedDesigns,
    downloads,
    downloadRequests,
    orders,
  });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  }
  const auth = await requireAdminUser('users.manage');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const targetUserId = Number(id);
  const ip = getClientIp(req);

  const targetRoles = await queryRows<(RowDataPacket & { slug: string })[]>(
    `SELECT r.slug FROM user_roles ur INNER JOIN roles r ON r.id = ur.role_id WHERE ur.user_id = ?`,
    [targetUserId]
  );
  const targetIsSuperAdmin = targetRoles.some((r) => r.slug === 'super_admin');

  if (targetIsSuperAdmin && !auth.admin.isSuperAdmin) {
    await logAdminActivity({
      adminUserId: auth.admin.id,
      adminName: auth.admin.fullName,
      action: 'BLOCKED_SUPER_ADMIN_MODIFICATION',
      targetType: 'user',
      targetId: targetUserId,
      result: 'denied',
      ipAddress: ip,
    });
    return NextResponse.json(
      { error: 'Forbidden: Only a Super Admin can modify a Super Admin account.' },
      { status: 403 }
    );
  }

  const body = (await req.json()) as {
    action?: 'update_profile' | 'activate' | 'suspend' | 'deactivate' | 'restore' | 'change_role' | 'revoke_downloads';
    fullName?: string;
    adminNotes?: string;
    roleSlug?: string;
    templateId?: number;
  };

  if (body.action === 'suspend' || body.action === 'deactivate' || body.action === 'activate' || body.action === 'restore') {
    const nextStatus =
      body.action === 'suspend' ? 'suspended' : body.action === 'deactivate' ? 'deactivated' : 'active';

    if (targetIsSuperAdmin && nextStatus !== 'active') {
      return NextResponse.json(
        { error: 'Super Admin accounts cannot be suspended or deactivated.' },
        { status: 400 }
      );
    }

    await execSql('UPDATE users SET status = ?, deleted_at = NULL WHERE id = ?', [
      nextStatus,
      targetUserId,
    ]);
    if (nextStatus !== 'active') {
      await execSql('UPDATE sessions SET revoked_at = NOW() WHERE user_id = ?', [targetUserId]);
    }
    await logAdminActivity({
      adminUserId: auth.admin.id,
      adminName: auth.admin.fullName,
      action: `USER_STATUS_${nextStatus.toUpperCase()}`,
      targetType: 'user',
      targetId: targetUserId,
      result: 'success',
      ipAddress: ip,
    });
    return NextResponse.json({ ok: true, status: nextStatus });
  }

  if (body.action === 'change_role' && body.roleSlug) {
    if (!auth.admin.isSuperAdmin && !auth.admin.permissions.includes('roles.manage')) {
      return NextResponse.json({ error: 'Permission roles.manage required.' }, { status: 403 });
    }
    if (body.roleSlug === 'super_admin' && !auth.admin.isSuperAdmin) {
      return NextResponse.json({ error: 'Only Super Admin can assign Super Admin role.' }, { status: 403 });
    }
    const roleRow = await queryOne<RowDataPacket & { id: number }>(
      'SELECT id FROM roles WHERE slug = ? LIMIT 1',
      [body.roleSlug]
    );
    if (!roleRow) {
      return NextResponse.json({ error: 'Role not found.' }, { status: 404 });
    }
    await withTransaction(async (conn) => {
      await conn.execute('DELETE FROM user_roles WHERE user_id = ?', [targetUserId]);
      await conn.execute('INSERT INTO user_roles (user_id, role_id, assigned_by) VALUES (?, ?, ?)', [
        targetUserId,
        roleRow.id,
        auth.admin.id,
      ]);
      await conn.execute('UPDATE users SET account_type = ? WHERE id = ?', [
        body.roleSlug === 'customer' ? 'customer' : 'admin',
        targetUserId,
      ]);
    });
    await logAdminActivity({
      adminUserId: auth.admin.id,
      adminName: auth.admin.fullName,
      action: 'USER_ROLE_CHANGE',
      targetType: 'user',
      targetId: targetUserId,
      targetLabel: body.roleSlug,
      result: 'success',
      ipAddress: ip,
    });
    return NextResponse.json({ ok: true });
  }

  if (body.action === 'revoke_downloads') {
    if (body.templateId) {
      await execSql(
        `INSERT INTO download_requests (user_id, template_id, requested_format, status, admin_id, admin_note, reviewed_at)
         VALUES (?, ?, 'all', 'revoked', ?, 'Future download access revoked by administrator.', NOW())`,
        [targetUserId, body.templateId, auth.admin.id]
      );
    } else {
      await execSql(
        `UPDATE download_requests SET status = 'revoked', admin_id = ?, admin_note = 'Revoked by administrator', reviewed_at = NOW()
         WHERE user_id = ? AND status IN ('approved', 'pending')`,
        [auth.admin.id, targetUserId]
      );
    }
    await logAdminActivity({
      adminUserId: auth.admin.id,
      adminName: auth.admin.fullName,
      action: 'DOWNLOAD_ACCESS_REVOKED',
      targetType: 'user',
      targetId: targetUserId,
      result: 'success',
      ipAddress: ip,
    });
    return NextResponse.json({ ok: true });
  }

  await execSql(
    `UPDATE users SET full_name = COALESCE(?, full_name), admin_notes = COALESCE(?, admin_notes) WHERE id = ?`,
    [body.fullName?.trim() || null, body.adminNotes ?? null, targetUserId]
  );

  await logAdminActivity({
    adminUserId: auth.admin.id,
    adminName: auth.admin.fullName,
    action: 'USER_PROFILE_UPDATE',
    targetType: 'user',
    targetId: targetUserId,
    result: 'success',
    ipAddress: ip,
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  }
  const auth = await requireAdminUser('users.manage');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const targetUserId = Number(id);

  const targetRoles = await queryRows<(RowDataPacket & { slug: string })[]>(
    `SELECT r.slug FROM user_roles ur INNER JOIN roles r ON r.id = ur.role_id WHERE ur.user_id = ?`,
    [targetUserId]
  );
  if (targetRoles.some((r) => r.slug === 'super_admin')) {
    return NextResponse.json(
      { error: 'Super Admin accounts cannot be deleted.' },
      { status: 403 }
    );
  }

  await execSql(
    "UPDATE users SET status = 'deactivated', deleted_at = NOW() WHERE id = ?",
    [targetUserId]
  );
  await execSql('UPDATE sessions SET revoked_at = NOW() WHERE user_id = ?', [targetUserId]);

  await logAdminActivity({
    adminUserId: auth.admin.id,
    adminName: auth.admin.fullName,
    action: 'USER_SOFT_DELETE',
    targetType: 'user',
    targetId: targetUserId,
    result: 'success',
    ipAddress: getClientIp(req),
  });

  return NextResponse.json({ ok: true });
}
