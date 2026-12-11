import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2/promise';
import { execSql, queryOne, queryRows } from '@/lib/db';
import { logAdminActivity, requireAdminUser } from '@/lib/auth';
import { getClientIp, hashPassword, verifySameOrigin } from '@/lib/security';

export async function GET(req: NextRequest) {
  const auth = await requireAdminUser('users.view');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const sp = req.nextUrl.searchParams;
  const search = (sp.get('search') || '').trim();
  const filter = sp.get('filter') || 'all'; // all | active | suspended | new | recently_active | with_downloads | with_pending_requests
  const sort = sp.get('sort') || 'newest';
  const page = Math.max(1, Number(sp.get('page') || 1));
  const limit = 20;
  const offset = (page - 1) * limit;

  const where: string[] = ['u.deleted_at IS NULL'];
  const params: unknown[] = [];

  if (search) {
    where.push('(u.full_name LIKE ? OR u.email LIKE ?)');
    params.push(`%${search}%`, `%${search}%`);
  }

  if (filter === 'active') where.push("u.status = 'active'");
  if (filter === 'suspended') where.push("u.status = 'suspended'");
  if (filter === 'new') where.push('u.created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)');
  if (filter === 'recently_active') where.push('u.last_login_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)');
  if (filter === 'with_downloads') {
    where.push('EXISTS (SELECT 1 FROM downloads d WHERE d.user_id = u.id)');
  }
  if (filter === 'with_pending_requests') {
    where.push("EXISTS (SELECT 1 FROM download_requests dr WHERE dr.user_id = u.id AND dr.status = 'pending')");
  }

  let orderBy = 'u.created_at DESC';
  if (sort === 'name') orderBy = 'u.full_name ASC';
  if (sort === 'last_login') orderBy = 'u.last_login_at DESC';

  const countRow = await queryOne<RowDataPacket & { total: number }>(
    `SELECT COUNT(*) AS total FROM users u WHERE ${where.join(' AND ')}`,
    params
  );

  const users = await queryRows<RowDataPacket[]>(
    `SELECT u.id, u.full_name, u.email, u.avatar_url, u.account_type, u.status, u.last_login_at, u.created_at,
            GROUP_CONCAT(DISTINCT r.slug) AS role_slugs,
            GROUP_CONCAT(DISTINCT r.name) AS role_names,
            (SELECT COUNT(*) FROM user_projects up WHERE up.user_id = u.id AND up.deleted_at IS NULL) AS saved_designs_count,
            (SELECT COUNT(*) FROM downloads d WHERE d.user_id = u.id AND d.permission_result = 'allowed') AS downloads_count,
            (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id) AS orders_count
     FROM users u
     LEFT JOIN user_roles ur ON ur.user_id = u.id
     LEFT JOIN roles r ON r.id = ur.role_id
     WHERE ${where.join(' AND ')}
     GROUP BY u.id
     ORDER BY ${orderBy}
     LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );

  const roles = await queryRows<RowDataPacket[]>('SELECT id, slug, name, description FROM roles ORDER BY id ASC');

  return NextResponse.json({
    users,
    roles,
    total: Number(countRow?.total || 0),
    page,
    totalPages: Math.max(1, Math.ceil(Number(countRow?.total || 0) / limit)),
  });
}

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  }
  const auth = await requireAdminUser('users.manage');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await req.json()) as {
    fullName?: string;
    email?: string;
    password?: string;
    roleSlug?: string;
  };

  const fullName = (body.fullName || '').trim();
  const email = (body.email || '').trim().toLowerCase();
  const password = body.password || '';
  const roleSlug = body.roleSlug || 'customer';

  if (!fullName || !email || password.length < 8) {
    return NextResponse.json(
      { error: 'Full name, valid email, and password (min 8 chars) are required.' },
      { status: 422 }
    );
  }

  if (roleSlug !== 'customer' && !auth.admin.isSuperAdmin && !auth.admin.permissions.includes('roles.manage')) {
    return NextResponse.json(
      { error: 'Only Super Admin or authorized role managers can create admin accounts.' },
      { status: 403 }
    );
  }

  if (roleSlug === 'super_admin' && !auth.admin.isSuperAdmin) {
    return NextResponse.json(
      { error: 'Only a Super Admin can provision another Super Admin.' },
      { status: 403 }
    );
  }

  const existing = await queryOne<RowDataPacket>('SELECT id FROM users WHERE email = ? LIMIT 1', [
    email,
  ]);
  if (existing) {
    return NextResponse.json({ error: 'Email already exists.' }, { status: 409 });
  }

  const accountType = roleSlug === 'customer' ? 'customer' : 'admin';
  const res = await execSql(
    `INSERT INTO users (full_name, email, password_hash, account_type, status)
     VALUES (?, ?, ?, ?, 'active')`,
    [fullName, email, hashPassword(password), accountType]
  );
  const newUserId = res.insertId;

  const roleRow = await queryOne<RowDataPacket & { id: number }>(
    'SELECT id FROM roles WHERE slug = ? LIMIT 1',
    [roleSlug]
  );
  if (roleRow) {
    await execSql('INSERT INTO user_roles (user_id, role_id, assigned_by) VALUES (?, ?, ?)', [
      newUserId,
      roleRow.id,
      auth.admin.id,
    ]);
  }

  await logAdminActivity({
    adminUserId: auth.admin.id,
    adminName: auth.admin.fullName,
    action: 'USER_CREATE',
    targetType: 'user',
    targetId: newUserId,
    targetLabel: `${fullName} (${roleSlug})`,
    result: 'success',
    ipAddress: getClientIp(req),
  });

  return NextResponse.json({ ok: true, userId: newUserId });
}
