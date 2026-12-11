'use client';

import { Check, ShieldAlert, XCircle } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import AdminShell from '@/components/admin/AdminShell';

interface ReqRow {
  id: number;
  full_name: string;
  email: string;
  template_title: string;
  requested_format: string;
  user_note: string | null;
  status: 'pending' | 'approved' | 'rejected' | 'revoked';
  admin_note: string | null;
  created_at: string;
}

export default function AdminDownloadRequestsPage() {
  const [requests, setRequests] = useState<ReqRow[]>([]);
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch('/api/admin/downloads');
    if (res.ok) {
      const data = await res.json();
      setRequests(data.requests || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const raf = requestAnimationFrame(() => void load());
    return () => cancelAnimationFrame(raf);
  }, [load]);

  const handleDecision = async (requestId: number, decision: 'approved' | 'rejected' | 'revoked') => {
    await fetch('/api/admin/downloads', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requestId, decision, adminNote: notes[requestId] || '' }),
    });
    await load();
  };

  return (
    <AdminShell
      title="Download Approval Requests"
      subtitle="Approve, reject, or revoke customer requests for approval-gated templates"
    >
      {() => (
        <div className="bg-alabaster border border-sand rounded-2xl p-6 space-y-4">
          {loading ? (
            <p className="text-xs text-inkmuted">Loading approval queue…</p>
          ) : requests.length === 0 ? (
            <p className="text-xs text-inkmuted">No manual download requests found.</p>
          ) : (
            <div className="space-y-4">
              {requests.map((r) => (
                <div key={r.id} className="border border-sand rounded-2xl p-4 bg-porcelain space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="font-semibold text-sm text-obsidian">
                        {r.template_title} · <span className="font-mono text-xs">{r.requested_format.toUpperCase()}</span>
                      </div>
                      <div className="text-xs text-inkmuted">
                        Requested by {r.full_name} ({r.email}) · {new Date(r.created_at).toLocaleString()}
                      </div>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-[10px] uppercase font-semibold ${
                        r.status === 'approved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : r.status === 'pending'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {r.status}
                    </span>
                  </div>
                  {r.user_note && (
                    <p className="text-xs text-ink bg-alabaster border border-sand rounded-xl p-3">
                      Customer Note: &ldquo;{r.user_note}&rdquo;
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      placeholder="Optional admin decision note..."
                      value={notes[r.id] ?? r.admin_note ?? ''}
                      onChange={(e) => setNotes((p) => ({ ...p, [r.id]: e.target.value }))}
                      className="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl border border-sand bg-alabaster text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => void handleDecision(r.id, 'approved')}
                      className="inline-flex items-center gap-1 bg-emerald-700 text-white px-4 py-2 rounded-full text-xs font-semibold cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" /> Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDecision(r.id, 'rejected')}
                      className="inline-flex items-center gap-1 bg-red-700 text-white px-4 py-2 rounded-full text-xs font-semibold cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Reject
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDecision(r.id, 'revoked')}
                      className="inline-flex items-center gap-1 bg-obsidian text-brasslight px-4 py-2 rounded-full text-xs font-semibold cursor-pointer"
                    >
                      <ShieldAlert className="w-3.5 h-3.5" /> Revoke
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </AdminShell>
  );
}
