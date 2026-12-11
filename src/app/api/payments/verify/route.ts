import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2/promise';
import { queryOne, queryRows, withTransaction } from '@/lib/db';
import { createNotification, requireCustomerUser } from '@/lib/auth';
import { verifySameOrigin } from '@/lib/security';

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  }
  const auth = await requireCustomerUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keySecret) {
    return NextResponse.json({ error: 'Payment gateway secret missing.' }, { status: 503 });
  }

  const body = (await req.json()) as {
    razorpay_order_id?: string;
    razorpay_payment_id?: string;
    razorpay_signature?: string;
  };

  if (!body.razorpay_order_id || !body.razorpay_payment_id || !body.razorpay_signature) {
    return NextResponse.json({ error: 'Missing payment verification fields.' }, { status: 422 });
  }

  const razorpayOrderId = body.razorpay_order_id;
  const razorpayPaymentId = body.razorpay_payment_id;
  const razorpaySignature = body.razorpay_signature;

  const expectedSig = crypto
    .createHmac('sha256', keySecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');

  const sigValid =
    expectedSig.length === razorpaySignature.length &&
    crypto.timingSafeEqual(Buffer.from(expectedSig), Buffer.from(razorpaySignature));

  if (!sigValid) {
    return NextResponse.json({ error: 'Payment signature verification failed.' }, { status: 400 });
  }

  const payRow = await queryOne<RowDataPacket & { id: number; order_id: number; status: string }>(
    `SELECT id, order_id, status FROM payments
     WHERE provider_order_id = ? AND user_id = ? LIMIT 1`,
    [razorpayOrderId, auth.user.id]
  );
  if (!payRow) {
    return NextResponse.json({ error: 'Payment record not found.' }, { status: 404 });
  }
  if (payRow.status === 'verified') {
    return NextResponse.json({ ok: true, alreadyVerified: true });
  }

  const orderItems = await queryRows<(RowDataPacket & { template_id: number })[]>(
    'SELECT template_id FROM order_items WHERE order_id = ?',
    [payRow.order_id]
  );

  await withTransaction(async (conn) => {
    await conn.execute(
      `UPDATE payments
       SET provider_payment_id = ?, provider_signature = ?, status = 'verified', verified_server_side = 1
       WHERE id = ?`,
      [razorpayPaymentId, razorpaySignature, payRow.id]
    );
    await conn.execute(`UPDATE orders SET status = 'pending' WHERE id = ?`, [payRow.order_id]);
    for (const item of orderItems) {
      await conn.execute(
        `INSERT INTO access_grants (user_id, template_id, grant_type, reason, is_active)
         VALUES (?, ?, 'paid_unlock', ?, 1)`,
        [auth.user.id, item.template_id, `Verified Razorpay ${razorpayPaymentId}`]
      );
    }
  });

  await createNotification({
    audience: 'user',
    userId: auth.user.id,
    type: 'payment_verified',
    title: 'Template Unlocked',
    message: 'Your payment has been verified and download access is now active.',
    linkUrl: '/my-designs',
  });

  return NextResponse.json({ ok: true, verified: true });
}
