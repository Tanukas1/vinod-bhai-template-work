import { NextRequest, NextResponse } from 'next/server';
import { execSql } from '@/lib/db';
import { requireCustomerUser } from '@/lib/auth';
import { verifySameOrigin } from '@/lib/security';

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  }
  const auth = await requireCustomerUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await req.json()) as { templateId?: number; rating?: number; comment?: string };
  const rating = Math.min(5, Math.max(1, Number(body.rating || 5)));
  const comment = (body.comment || '').trim();

  if (!body.templateId || comment.length < 4) {
    return NextResponse.json(
      { error: 'Please select a template and write a short review.' },
      { status: 422 }
    );
  }

  await execSql(
    `INSERT INTO template_reviews (template_id, user_id, rating, comment, status)
     VALUES (?, ?, ?, ?, 'approved')`,
    [body.templateId, auth.user.id, rating, comment.slice(0, 1000)]
  );

  return NextResponse.json({ ok: true });
}
