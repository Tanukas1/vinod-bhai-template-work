import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2/promise';
import { execSql, queryOne, queryRows, withTransaction } from '@/lib/db';

export async function POST(req: NextRequest) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
  if (!webhookSecret) {
    return NextResponse.json({ error: 'Webhook secret not configured.' }, { status: 503 });
  }

  const rawBody = await req.text();
  const signature = req.headers.get('x-razorpay-signature') || '';

  const expected = crypto.createHmac('sha256', webhookSecret).update(rawBody).digest('hex');
  const valid =
    expected.length === signature.length &&
    crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));

  const payload = JSON.parse(rawBody || '{}') as {
    event?: string;
    payload?: {
      payment?: { entity?: { id?: string; order_id?: string; status?: string } };
    };
  };

  const eventId =
    req.headers.get('x-razorpay-event-id') ||
    `${payload.event || 'unknown'}:${payload.payload?.payment?.entity?.id || Date.now()}`;

  const existing = await queryOne<RowDataPacket & { id: number }>(
    `SELECT id FROM payment_webhooks WHERE provider = 'razorpay' AND event_id = ? LIMIT 1`,
    [eventId]
  );
  if (existing) {
    return NextResponse.json({ ok: true, duplicate: true });
  }

  await execSql(
    `INSERT INTO payment_webhooks (provider, event_id, event_type, signature_valid, processed, payload_json)
     VALUES ('razorpay', ?, ?, ?, ?, ?)`,
    [eventId, payload.event || 'unknown', valid ? 1 : 0, 0, rawBody]
  );

  if (!valid) {
    return NextResponse.json({ error: 'Invalid webhook signature.' }, { status: 400 });
  }

  const rzOrderId = payload.payload?.payment?.entity?.order_id;
  const rzPaymentId = payload.payload?.payment?.entity?.id;

  if (payload.event === 'payment.captured' && rzOrderId) {
    const payRow = await queryOne<RowDataPacket & { id: number; order_id: number; user_id: number; status: string }>(
      `SELECT id, order_id, user_id, status FROM payments WHERE provider_order_id = ? LIMIT 1`,
      [rzOrderId]
    );
    if (payRow && payRow.status !== 'verified') {
      const items = await queryRows<(RowDataPacket & { template_id: number })[]>(
        'SELECT template_id FROM order_items WHERE order_id = ?',
        [payRow.order_id]
      );
      await withTransaction(async (conn) => {
        await conn.execute(
          `UPDATE payments SET provider_payment_id = COALESCE(?, provider_payment_id), status = 'verified', verified_server_side = 1 WHERE id = ?`,
          [rzPaymentId || null, payRow.id]
        );
        for (const item of items) {
          await conn.execute(
            `INSERT INTO access_grants (user_id, template_id, grant_type, reason, is_active)
             VALUES (?, ?, 'paid_unlock', 'Webhook payment.captured', 1)`,
            [payRow.user_id, item.template_id]
          );
        }
      });
    }
  }

  if (payload.event === 'refund.processed' && rzPaymentId) {
    const payRow = await queryOne<RowDataPacket & { id: number; order_id: number; user_id: number }>(
      `SELECT id, order_id, user_id FROM payments WHERE provider_payment_id = ? LIMIT 1`,
      [rzPaymentId]
    );
    if (payRow) {
      await withTransaction(async (conn) => {
        await conn.execute(`UPDATE payments SET status = 'refunded' WHERE id = ?`, [payRow.id]);
        await conn.execute(`UPDATE orders SET status = 'refunded' WHERE id = ?`, [payRow.order_id]);
        await conn.execute(
          `UPDATE access_grants SET is_active = 0 WHERE user_id = ? AND grant_type = 'paid_unlock'`,
          [payRow.user_id]
        );
      });
    }
  }

  await execSql(
    `UPDATE payment_webhooks SET processed = 1 WHERE provider = 'razorpay' AND event_id = ?`,
    [eventId]
  );

  return NextResponse.json({ ok: true });
}
