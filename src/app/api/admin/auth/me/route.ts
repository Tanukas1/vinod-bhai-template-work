import { NextRequest, NextResponse } from 'next/server';
import { clearSessionCookie, getSessionUser, logAdminActivity } from '@/lib/auth';
import { getClientIp } from '@/lib/security';

export async function GET() {
  try {
    const admin = await getSessionUser('admin');
    return NextResponse.json({ admin });
  } catch {
    return NextResponse.json({ admin: null });
  }
}

export async function POST(req: NextRequest) {
  const admin = await getSessionUser('admin');
  if (admin) {
    await logAdminActivity({
      adminUserId: admin.id,
      adminName: admin.fullName,
      action: 'ADMIN_LOGOUT',
      targetType: 'auth',
      targetId: admin.id,
      targetLabel: admin.email,
      result: 'success',
      ipAddress: getClientIp(req),
    });
  }
  await clearSessionCookie('admin');
  return NextResponse.json({ ok: true });
}
