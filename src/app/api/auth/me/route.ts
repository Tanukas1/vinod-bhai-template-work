import { NextResponse } from 'next/server';
import { clearSessionCookie, getSessionUser } from '@/lib/auth';

export async function GET() {
  try {
    const user = await getSessionUser('customer');
    return NextResponse.json({ user });
  } catch {
    return NextResponse.json({ user: null });
  }
}

export async function POST() {
  await clearSessionCookie('customer');
  return NextResponse.json({ ok: true });
}
