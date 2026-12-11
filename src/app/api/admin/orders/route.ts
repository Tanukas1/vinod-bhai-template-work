import { NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2/promise';
import { queryRows } from '@/lib/db';
import { requireAdminUser } from '@/lib/auth';

export async function GET() {
  const auth = await requireAdminUser('orders.manage');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const orders = await queryRows<RowDataPacket[]>(
    `SELECT o.*, u.full_name, u.email
     FROM orders o
     INNER JOIN users u ON u.id = o.user_id
     ORDER BY o.created_at DESC`
  );

  const payments = await queryRows<RowDataPacket[]>(
    'SELECT * FROM payment_records ORDER BY created_at DESC LIMIT 50'
  );

  return NextResponse.json({
    orders,
    payments,
    paymentGatewayConfigured: false,
  });
}
