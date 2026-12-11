import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2/promise';
import { queryOne, withTransaction } from '@/lib/db';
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

  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keyId || !keySecret) {
    return NextResponse.json(
      {
        error:
          'Payment gateway credentials (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET) are not configured on the server. Payments are never simulated.',
        gatewayConfigured: false,
      },
      { status: 503 }
    );
  }

  let body: { templateId?: number };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request.' }, { status: 400 });
  }

  const tpl = await queryOne<RowDataPacket & { id: number; title: string; price_inr: string; access_tier: string }>(
    `SELECT id, title, price_inr, access_tier
     FROM templates WHERE id = ? AND status = 'published' AND deleted_at IS NULL LIMIT 1`,
    [Number(body.templateId)]
  );

  if (!tpl || tpl.access_tier !== 'premium' || Number(tpl.price_inr) <= 0) {
    return NextResponse.json(
      { error: 'Template is not a purchasable premium item.' },
      { status: 400 }
    );
  }

  const amountPaise = Math.round(Number(tpl.price_inr) * 100);
  const receipt = `AUR-${Date.now()}-${auth.user.id}`;
  const basicAuth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');

  const rzRes = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basicAuth}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency: 'INR',
      receipt,
      notes: { templateId: String(tpl.id), userId: String(auth.user.id) },
    }),
  });

  if (!rzRes.ok) {
    const errText = await rzRes.text();
    return NextResponse.json(
      { error: `Razorpay order creation failed: ${errText.slice(0, 240)}` },
      { status: 502 }
    );
  }

  const rzOrder = (await rzRes.json()) as { id: string; amount: number; currency: string };

  const orderId = await withTransaction(async (conn) => {
    const [oRes] = await conn.execute(
      `INSERT INTO orders (order_number, user_id, total_amount_inr, currency, status, payment_provider)
       VALUES (?, ?, ?, 'INR', 'pending', 'razorpay')`,
      [receipt, auth.user.id, Number(tpl.price_inr)]
    );
    const newOrderId = (oRes as { insertId: number }).insertId;
    await conn.execute(
      `INSERT INTO order_items (order_id, template_id, unit_price_inr) VALUES (?, ?, ?)`,
      [newOrderId, tpl.id, Number(tpl.price_inr)]
    );
    await conn.execute(
      `INSERT INTO payments (order_id, user_id, provider, provider_order_id, amount_inr, currency, status, verified_server_side)
       VALUES (?, ?, 'razorpay', ?, ?, 'INR', 'created', 0)`,
      [newOrderId, auth.user.id, rzOrder.id, Number(tpl.price_inr)]
    );
    return newOrderId;
  });

  return NextResponse.json({
    ok: true,
    orderId,
    razorpayOrderId: rzOrder.id,
    amountPaise: rzOrder.amount,
    currency: rzOrder.currency,
    keyId,
  });
}
