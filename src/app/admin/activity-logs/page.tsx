'use client';

import { Activity, Bell, Check, MessageSquare, ShieldCheck, Star } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import AdminShell from '@/components/admin/AdminShell';

interface AuditRow {
  id: number;
  admin_name: string;
  action: string;
  target_type: string;
  target_label: string | null;
  result: string;
  ip_address: string | null;
  created_at: string;
}

interface NotifRow {
  id: number;
  type: string;
  title: string;
  message: string;
  is_read: number;
  created_at: string;
}

interface TicketRow {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  admin_reply: string | null;
  created_at: string;
}

interface ReviewRow {
  id: number;
  full_name: string;
  template_title: string;
  rating: number;
  comment: string;
  status: string;
}

export default function AdminActivityLogsPage() {
  const [tab, setTab] = useState<'audit' | 'notifications' | 'tickets' | 'reviews'>('audit');
  const [logs, setLogs] = useState<AuditRow[]>([]);
  const [notifications, setNotifications] = useState<NotifRow[]>([]);
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [health, setHealth] = useState<{ databaseConnected: boolean; serverTimeUtc: string } | null>(null);

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/audit');
    if (res.ok) {
      const data = await res.json();
      setLogs(data.logs || []);
      setNotifications(data.notifications || []);
      setTickets(data.tickets || []);
      setReviews(data.reviews || []);
      setHealth(data.systemHealth || null);
    }
  }, []);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      load();
    });
    return () => cancelAnimationFrame(raf);
  }, [load]);

  const markAllRead = async () => {
    await fetch('/api/admin/audit', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'mark_notifications_read' }),
    });
    load();
  };

  const updateTicket = async (ticketId: number, status: string) => {
    await fetch('/api/admin/audit', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'update_ticket', ticketId, status }),
    });
    load();
  };

  const moderateReview = async (reviewId: number, status: string) => {
    await fetch('/api/admin/audit', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'moderate_review', reviewId, status }),
    });
    load();
  };

  return (
    <AdminShell
      title="Audit Logs, Notifications & Health"
      subtitle="Immutable administration history, notification center, support tickets, and review moderation"
    >
      {() => (
        <div className="space-y-6">
          {/* System Health Bar */}
          {health && (
            <div className="bg-alabaster border border-sand rounded-2xl px-5 py-4 flex flex-wrap items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-2.5">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    health.databaseConnected ? 'bg-emerald-500' : 'bg-red-500'
                  }`}
                />
                <span className="font-semibold">
                  MySQL Connection: {health.databaseConnected ? 'Healthy' : 'Disconnected'}
                </span>
              </div>
              <div className="font-mono text-inksubtle flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-brassdeep" />
                <span>Audit Logs Immutable · UTC {health.serverTimeUtc.slice(0, 19)}</span>
              </div>
            </div>
          )}

          {/* Tabs */}
          <div className="flex flex-wrap gap-2">
            {(
              [
                { k: 'audit', l: `Audit Logs (${logs.length})`, icon: Activity },
                { k: 'notifications', l: `Notifications (${notifications.length})`, icon: Bell },
                { k: 'tickets', l: `Support Tickets (${tickets.length})`, icon: MessageSquare },
                { k: 'reviews', l: `Reviews (${reviews.length})`, icon: Star },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.k}
                  type="button"
                  onClick={() => setTab(t.k)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold cursor-pointer ${
                    tab === t.k
                      ? 'bg-obsidian text-porcelain'
                      : 'bg-alabaster border border-sand text-inkmuted'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.l}</span>
                </button>
              );
            })}
          </div>

          {tab === 'audit' && (
            <div className="bg-alabaster border border-sand rounded-2xl overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-xs">
                <thead className="bg-stone border-b border-sand text-[10px] uppercase tracking-[0.18em] text-inksubtle">
                  <tr>
                    <th className="py-3.5 px-4">Admin</th>
                    <th className="py-3.5 px-4">Action</th>
                    <th className="py-3.5 px-4">Target</th>
                    <th className="py-3.5 px-4">Result</th>
                    <th className="py-3.5 px-4">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand">
                  {logs.map((l) => (
                    <tr key={l.id} className="hover:bg-porcelain">
                      <td className="py-3 px-4 font-semibold">{l.admin_name}</td>
                      <td className="py-3 px-4 font-mono">{l.action}</td>
                      <td className="py-3 px-4 text-inkmuted">
                        {l.target_type} {l.target_label ? `· ${l.target_label}` : ''}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                            l.result === 'success'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-red-50 text-red-700'
                          }`}
                        >
                          {l.result}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-inksubtle">
                        {new Date(l.created_at).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'notifications' && (
            <div className="space-y-3">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={markAllRead}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-obsidian text-porcelain text-xs font-semibold cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5 text-brasslight" />
                  <span>Mark All Read</span>
                </button>
              </div>
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={`rounded-2xl p-4 border text-xs flex items-start justify-between gap-4 ${
                    n.is_read
                      ? 'bg-alabaster border-sand opacity-75'
                      : 'bg-brasstint border-brass/40'
                  }`}
                >
                  <div>
                    <div className="font-semibold text-ink">{n.title}</div>
                    <div className="text-inkmuted mt-0.5">{n.message}</div>
                  </div>
                  <span className="font-mono text-[10px] text-inksubtle shrink-0">
                    {new Date(n.created_at).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}

          {tab === 'tickets' && (
            <div className="space-y-3">
              {tickets.length === 0 ? (
                <div className="bg-alabaster border border-sand rounded-2xl py-12 text-center text-xs text-inksubtle">
                  No support tickets submitted yet.
                </div>
              ) : (
                tickets.map((tk) => (
                  <div
                    key={tk.id}
                    className="bg-alabaster border border-sand rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-ink">
                        #{tk.id} · {tk.subject}
                      </div>
                      <div className="text-inkmuted mt-1">{tk.message}</div>
                      <div className="text-inksubtle mt-1">
                        {tk.name} ({tk.email})
                      </div>
                    </div>
                    <select
                      value={tk.status}
                      onChange={(e) => updateTicket(tk.id, e.target.value)}
                      className="bg-porcelain border border-sand rounded-lg px-3 py-1.5 font-semibold"
                    >
                      <option value="open">Open</option>
                      <option value="in_progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                    </select>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'reviews' && (
            <div className="space-y-3">
              {reviews.length === 0 ? (
                <div className="bg-alabaster border border-sand rounded-2xl py-12 text-center text-xs text-inksubtle">
                  No template reviews submitted yet.
                </div>
              ) : (
                reviews.map((rv) => (
                  <div
                    key={rv.id}
                    className="bg-alabaster border border-sand rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-ink">
                        {rv.template_title} · {rv.rating}/5 ★ by {rv.full_name}
                      </div>
                      <p className="text-inkmuted mt-1">{rv.comment}</p>
                    </div>
                    <select
                      value={rv.status}
                      onChange={(e) => moderateReview(rv.id, e.target.value)}
                      className="bg-porcelain border border-sand rounded-lg px-3 py-1.5 font-semibold"
                    >
                      <option value="approved">Approved</option>
                      <option value="pending">Pending</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}
    </AdminShell>
  );
}
