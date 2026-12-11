import { NextRequest, NextResponse } from 'next/server';
import { execSql } from '@/lib/db';
import { checkRateLimit, getClientIp, verifySameOrigin } from '@/lib/security';

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  }
  const ip = getClientIp(req);
  if (!checkRateLimit(`newsletter:${ip}`, 10, 60_000)) {
    return NextResponse.json({ error: 'Too many requests. Please wait a moment.' }, { status: 429 });
  }

  let body: { email?: string; source?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const email = (body.email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 422 });
  }

  await execSql(
    `INSERT INTO newsletter_subscribers (email, source, is_active)
     VALUES (?, ?, 1)
     ON DUPLICATE KEY UPDATE is_active = 1`,
    [email.slice(0, 190), (body.source || 'footer').slice(0, 60)]
  );

  return NextResponse.json({
    ok: true,
    message: 'Subscribed to AUREL seasonal releases & new invitation drops.',
  });
}
