'use client';

import { CheckCircle2, CreditCard, KeyRound, ShieldAlert } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import AdminShell from '@/components/admin/AdminShell';

interface PaymentRow {
  id: number;
  order_number: string;
  full_name: string;
  provider: string;
  provider_payment_id: string | null;
  amount_inr: string;
  status: string;
  verified_server_side: number;
  created_at: string;
}

interface GrantRow {
  id: number;
  full_name: string;
  template_title: string;
  grant_type: string;
  reason: string | null;
  max_downloads: number | null;
  downloads_used: number;
  is_active: number;
}

export default function AdminPaymentsPage() {
  const [gatewayConfigured, setGatewayConfigured] = useState(false);
  const [keyPreview, setKeyPreview] = useState<string | null>(null);
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [grants, setGrants] = useState<GrantRow[]>([]);
  const [userId, setUserId] = useState('');
  const [templateId, setTemplateId] = useState('');
  const [maxDownloads, setMaxDownloads] = useState('3');
  const [reason, setReason] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/payments');
    if (res.ok) {
      const data = await res.json();
      setGatewayConfigured(Boolean(data.gatewayConfigured));
      setKeyPreview(data.razorpayKeyPreview || null);
      setPayments(data.payments || []);
      setGrants(data.grants || []);
    }
  }, []);

  useEffect(() => {
    const raf = requestAnimationFrame(() => void load());
    return () => cancelAnimationFrame(raf);
  }, [load]);

  const handleGrant = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/payments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: Number(userId),
        templateId: Number(templateId),
        maxDownloads: maxDownloads ? Number(maxDownloads) : null,
        reason,
      }),
    });
    if (res.ok) {
      setMsg('User-specific access grant recorded in MySQL.');
      setUserId('');
      setTemplateId('');
      setReason('');
      await load();
    }
  };

  return (
    <AdminShell
      title="Payments, Webhooks & Access Grants"
      subtitle="Modular Razorpay gateway readiness, server-verified transactions, and user grants"
    >
      {() => (
        <div className="space-y-6">
          <div className="bg-alabaster border border-sand rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              {gatewayConfigured ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0" />
              ) : (
                <ShieldAlert className="w-6 h-6 text-garnet shrink-0" />
              )}
              <div>
                <h2 className="font-display text-2xl text-obsidian">
                  Razorpay Payment Gateway: {gatewayConfigured ? 'Configured' : 'Awaiting Live Keys'}
                </h2>
                <p className="text-xs text-inkmuted mt-1">
                  {gatewayConfigured
                    ? `Active Key ID: ${keyPreview}. Server-side HMAC signature & webhook verification enabled.`
                    : 'Set RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, and RAZORPAY_WEBHOOK_SECRET in .env to enable paid unlocks. Payments are never simulated.'}
                </p>
              </div>
            </div>
            <span className="font-mono text-xs px-3 py-1.5 rounded-full bg-porcelain border border-sand">
              Webhook: /api/payments/webhook
            </span>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <form onSubmit={handleGrant} className="bg-alabaster border border-sand rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2 font-display text-2xl text-obsidian">
                <KeyRound className="w-5 h-5 text-brassdeep" />
                <h3>Grant User-Specific Download Access</h3>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <input
                  type="number"
                  required
                  placeholder="User ID"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-sand bg-porcelain text-xs"
                />
                <input
                  type="number"
                  required
                  placeholder="Template ID"
                  value={templateId}
                  onChange={(e) => setTemplateId(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-sand bg-porcelain text-xs"
                />
                <input
                  type="number"
                  placeholder="Max downloads"
                  value={maxDownloads}
                  onChange={(e) => setMaxDownloads(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-sand bg-porcelain text-xs"
                />
              </div>
              <input
                type="text"
                placeholder="Reason (e.g. Manual bank transfer verified)"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-sand bg-porcelain text-xs"
              />
              {msg && <p className="text-xs text-emerald-700">{msg}</p>}
              <button
                type="submit"
                className="bg-obsidian text-porcelain px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.16em] font-semibold cursor-pointer"
              >
                Issue Access Grant
              </button>
            </form>

            <div className="bg-alabaster border border-sand rounded-2xl p-6 space-y-3">
              <div className="flex items-center gap-2 font-display text-2xl text-obsidian">
                <CreditCard className="w-5 h-5 text-brassdeep" />
                <h3>Verified Payments ({payments.length})</h3>
              </div>
              {payments.length === 0 ? (
                <p className="text-xs text-inkmuted">No gateway payments recorded yet.</p>
              ) : (
                <div className="space-y-2 max-h-56 overflow-y-auto">
                  {payments.map((p) => (
                    <div key={p.id} className="border border-sand rounded-xl p-3 bg-porcelain text-xs flex justify-between">
                      <div>
                        <div className="font-semibold">{p.order_number} · {p.full_name}</div>
                        <div className="text-inksubtle">{p.provider_payment_id || 'Unpaid'}</div>
                      </div>
                      <span className="font-mono">₹{p.amount_inr} · {p.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="bg-alabaster border border-sand rounded-2xl p-6">
            <h3 className="font-display text-2xl text-obsidian mb-4">Active User Access Grants ({grants.length})</h3>
            {grants.length === 0 ? (
              <p className="text-xs text-inkmuted">No explicit user grants issued yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-sand text-[10px] uppercase text-inksubtle">
                    <tr>
                      <th className="py-2 pr-4">User</th>
                      <th className="py-2 pr-4">Template</th>
                      <th className="py-2 pr-4">Type</th>
                      <th className="py-2 pr-4">Usage</th>
                      <th className="py-2">Reason</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sand">
                    {grants.map((g) => (
                      <tr key={g.id}>
                        <td className="py-2.5 pr-4">{g.full_name}</td>
                        <td className="py-2.5 pr-4">{g.template_title}</td>
                        <td className="py-2.5 pr-4 font-mono">{g.grant_type}</td>
                        <td className="py-2.5 pr-4 font-mono">{g.downloads_used} / {g.max_downloads ?? '∞'}</td>
                        <td className="py-2.5 text-inkmuted">{g.reason || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </AdminShell>
  );
}
