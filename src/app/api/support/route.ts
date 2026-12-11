import { NextRequest, NextResponse } from 'next/server';
import { execSql } from '@/lib/db';
import { createNotification, getSessionUser } from '@/lib/auth';
import { verifySameOrigin } from '@/lib/security';

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  }
  const user = await getSessionUser('customer');
  const body = (await req.json()) as {
    name?: string;
    email?: string;
    subject?: string;
    message?: string;
  };

  const name = (body.name || user?.fullName || '').trim();
  const email = (body.email || user?.email || '').trim();
  const subject = (body.subject || '').trim();
  const message = (body.message || '').trim();

  if (!name || !email || !subject || !message) {
    return NextResponse.json({ error: 'All support ticket fields are required.' }, { status: 422 });
  }

  const res = await execSql(
    `INSERT INTO support_tickets (user_id, name, email, subject, message, status)
     VALUES (?, ?, ?, ?, ?, 'open')`,
    [user?.id ?? null, name.slice(0, 150), email.slice(0, 180), subject.slice(0, 190), message.slice(0, 2000)]
  );

  await createNotification({
    audience: 'admin',
    type: 'support_ticket',
    title: 'New Support Request',
    message: `${name} opened ticket #${res.insertId}: "${subject}"`,
    linkUrl: '/admin/activity-logs',
  });

  return NextResponse.json({ ok: true, ticketId: res.insertId });
}
