'use client';

import Link from 'next/link';
import { Bell, CheckCheck } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import AdminShell from '@/components/admin/AdminShell';

interface NotifRow {
  id: number;
  type: string;
  title: string;
  message: string;
  is_read: number;
  link_url: string | null;
  created_at: string;
}

export default function AdminNotificationsPage() {
  const [notifications, setNotifications] = useState<NotifRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch('/api/admin/audit');
    if (res.ok) {
      const data = await res.json();
      setNotifications(data.notifications || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const raf = requestAnimationFrame(() => void load());
    return () => cancelAnimationFrame(raf);
  }, [load]);

  const markAllRead = async () => {
    await fetch('/api/admin/audit', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'mark_notifications_read' }),
    });
    await load();
  };

  return (
    <AdminShell
      title="Admin Notifications"
      subtitle="Real-time operational alerts for signups, support tickets, and download requests"
    >
      {() => (
        <div className="bg-alabaster border border-sand rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-display text-2xl text-obsidian">
              <Bell className="w-5 h-5 text-brassdeep" />
              <h2>System Inbox ({notifications.length})</h2>
            </div>
            <button
              type="button"
              onClick={() => void markAllRead()}
              className="inline-flex items-center gap-1.5 bg-obsidian text-porcelain px-4 py-2 rounded-full text-xs font-semibold cursor-pointer"
            >
              <CheckCheck className="w-3.5 h-3.5 text-brasslight" />
              <span>Mark All Read</span>
            </button>
          </div>

          {loading ? (
            <p className="text-xs text-inkmuted">Loading notifications…</p>
          ) : notifications.length === 0 ? (
            <p className="text-xs text-inkmuted">No notifications recorded.</p>
          ) : (
            <div className="space-y-3">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={`border rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 ${
                    n.is_read ? 'bg-porcelain border-sand' : 'bg-brasstint border-brass/40'
                  }`}
                >
                  <div>
                    <div className="text-[10px] font-mono uppercase text-brassdeep">
                      {n.type} · {new Date(n.created_at).toLocaleString()}
                    </div>
                    <div className="font-semibold text-sm text-obsidian mt-0.5">{n.title}</div>
                    <p className="text-xs text-inkmuted mt-0.5">{n.message}</p>
                  </div>
                  {n.link_url && (
                    <Link
                      href={n.link_url}
                      className="text-xs font-semibold text-garnet hover:underline shrink-0"
                    >
                      Inspect →
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </AdminShell>
  );
}
