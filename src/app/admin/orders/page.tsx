'use client';

import { Info, ShoppingBag } from 'lucide-react';
import { useEffect, useState } from 'react';
import AdminShell from '@/components/admin/AdminShell';

interface OrderRow {
  id: number;
  order_number: string;
  full_name: string;
  email: string;
  total_amount_inr: string;
  status: string;
  payment_provider: string | null;
  created_at: string;
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);

  useEffect(() => {
    fetch('/api/admin/orders')
      .then((r) => r.json())
      .then((d) => setOrders(d.orders || []))
      .catch(() => {});
  }, []);

  return (
    <AdminShell
      title="Orders & Payment Architecture"
      subtitle="Modular order ledger prepared for server-verified Razorpay / payment gateway integration"
    >
      {() => (
        <div className="space-y-6">
          <div className="bg-brasstint border border-brass/40 rounded-2xl p-5 flex items-start gap-3 text-xs text-ink">
            <Info className="w-5 h-5 text-brassdeep shrink-0 mt-0.5" />
            <div>
              <strong>Payment Gateway Not Enabled Yet:</strong> Paid downloads remain locked until a
              server-verified payment gateway (such as Razorpay webhook + signature verification) is
              connected. No fake completed orders or synthetic revenue figures are generated.
            </div>
          </div>

          <div className="bg-alabaster border border-sand rounded-2xl overflow-hidden">
            {orders.length === 0 ? (
              <div className="py-16 px-6 text-center">
                <ShoppingBag className="w-8 h-8 text-brass mx-auto mb-3" />
                <h2 className="font-display text-2xl text-obsidian">No Orders Yet</h2>
                <p className="text-xs text-inkmuted mt-1 max-w-md mx-auto">
                  Orders will populate automatically once payment checkout is enabled in Phase 2.
                </p>
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-stone border-b border-sand uppercase text-[10px] tracking-[0.18em] text-inksubtle">
                  <tr>
                    <th className="py-3.5 px-4">Order #</th>
                    <th className="py-3.5 px-4">Customer</th>
                    <th className="py-3.5 px-4">Amount</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand">
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td className="py-3 px-4 font-mono">{o.order_number}</td>
                      <td className="py-3 px-4">
                        {o.full_name} ({o.email})
                      </td>
                      <td className="py-3 px-4 font-mono">₹{o.total_amount_inr}</td>
                      <td className="py-3 px-4 uppercase">{o.status}</td>
                      <td className="py-3 px-4 font-mono">
                        {new Date(o.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </AdminShell>
  );
}
