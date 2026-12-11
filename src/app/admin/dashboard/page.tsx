'use client';

import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  Clock,
  Download,
  Film,
  HeartHandshake,
  Palette,
  ShoppingBag,
  UserPlus,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import AdminShell from '@/components/admin/AdminShell';

interface DashboardData {
  kpis: {
    totalUsers: number;
    activeUsers: number;
    suspendedUsers: number;
    newToday: number;
    newWeek: number;
    newMonth: number;
    totalGraphic: number;
    totalVideo: number;
    totalWedding: number;
    publishedTemplates: number;
    draftTemplates: number;
    totalDownloads: number;
    downloadsToday: number;
    pendingRequests: number;
    totalOrders: number;
    pendingOrders: number;
    completedOrders: number;
    revenueEnabled: boolean;
    unreadNotifications: number;
  };
  charts: {
    registrationGrowth: { day: string; count: number }[];
    dailyActivity: { day: string; logins: number }[];
  };
  lists: {
    mostDownloaded: { id: number; title: string; kind: string; downloads_count: number; access_tier: string }[];
    popularWeddings: { id: number; title: string; category_name: string; duration_sec: number; views_count: number; downloads_count: number }[];
    recentUsers: { id: number; full_name: string; email: string; status: string; created_at: string }[];
    recentDownloads: { id: number; full_name: string | null; template_title: string | null; file_type: string; permission_result: string; created_at: string }[];
    recentTemplates: { id: number; title: string; kind: string; status: string; access_tier: string; created_at: string }[];
    recentAuditLogs: { id: number; admin_name: string; action: string; target_type?: string; target_label: string | null; result: string; created_at: string }[];
    pendingApprovals: { id: number; full_name: string; email: string; template_title: string; requested_format: string; created_at: string }[];
  };
}

function BarSparkChart({
  data,
  valueKey,
  label,
}: {
  data: Record<string, string | number>[];
  valueKey: string;
  label: string;
}) {
  const max = Math.max(1, ...data.map((d) => Number(d[valueKey] || 0)));
  if (data.length === 0) {
    return (
      <div className="h-44 flex items-center justify-center text-xs text-inksubtle border border-dashed border-sand rounded-xl">
        No {label.toLowerCase()} records in selected date window.
      </div>
    );
  }
  return (
    <div className="h-44 flex items-end gap-2 pt-4">
      {data.map((d) => {
        const val = Number(d[valueKey] || 0);
        const hPct = Math.max(10, Math.round((val / max) * 100));
        return (
          <div key={String(d.day)} className="flex-1 flex flex-col items-center gap-1.5 min-w-[20px]">
            <span className="font-mono text-[10px] text-inkmuted">{val}</span>
            <div className="w-full bg-stone rounded-t-md h-28 flex items-end overflow-hidden">
              <div
                className="w-full bg-obsidian hover:bg-brass transition-colors rounded-t-md"
                style={{ height: `${hPct}%` }}
                title={`${d.day}: ${val}`}
              />
            </div>
            <span className="font-mono text-[9px] text-inksubtle truncate max-w-full">
              {String(d.day).slice(5)}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default function AdminDashboardPage() {
  const [range, setRange] = useState<'today' | '7d' | '30d' | '90d' | 'custom'>('30d');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ range });
    if (range === 'custom' && fromDate && toDate) {
      params.set('from', fromDate);
      params.set('to', toDate);
    }

    fetch(`/api/admin/dashboard?${params.toString()}`)
      .then((r) => r.json())
      .then((res) => {
        if (!active) return;
        if (res.error) {
          setError(res.error);
        } else {
          setData(res);
          setError(null);
        }
        setLoading(false);
      })
      .catch(() => {
        if (active) {
          setError('Could not load dashboard metrics.');
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [range, fromDate, toDate]);

  return (
    <AdminShell
      title="Executive Dashboard"
      subtitle="Live metrics directly from MySQL across users, templates, downloads, and audit events"
    >
      {() => (
        <div className="space-y-8">
          {/* Date Range Filters & Quick Actions */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { k: 'today', l: 'Today' },
                  { k: '7d', l: 'Last 7 Days' },
                  { k: '30d', l: 'Last 30 Days' },
                  { k: '90d', l: 'Last 90 Days' },
                  { k: 'custom', l: 'Custom Range' },
                ] as const
              ).map((r) => (
                <button
                  key={r.k}
                  type="button"
                  onClick={() => setRange(r.k)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                    range === r.k
                      ? 'bg-obsidian text-porcelain'
                      : 'bg-alabaster border border-sand text-inkmuted hover:text-obsidian'
                  }`}
                >
                  {r.l}
                </button>
              ))}

              {range === 'custom' && (
                <div className="flex items-center gap-2">
                  <input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    className="bg-alabaster border border-sand rounded-lg px-2.5 py-1.5 text-xs"
                  />
                  <span className="text-xs text-inksubtle">to</span>
                  <input
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    className="bg-alabaster border border-sand rounded-lg px-2.5 py-1.5 text-xs"
                  />
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                href="/admin/templates"
                className="px-4 py-2 rounded-full bg-alabaster border border-sand hover:border-obsidian text-xs font-semibold"
              >
                Manage Templates
              </Link>
              <Link
                href="/admin/downloads"
                className="px-4 py-2 rounded-full bg-brasstint border border-brass/40 text-brassdeep text-xs font-semibold"
              >
                Pending Approvals ({data?.kpis.pendingRequests ?? 0})
              </Link>
              <Link
                href="/admin/users"
                className="px-4 py-2 rounded-full bg-obsidian text-porcelain text-xs font-semibold"
              >
                User Directory
              </Link>
            </div>
          </div>

          {error && (
            <div className="rounded-2xl bg-garnettint border border-garnet/25 p-4 text-xs text-garnet">
              {error}
            </div>
          )}

          {loading || !data ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {Array.from({ length: 12 }).map((_, i) => (
                <div
                  key={i}
                  className="h-28 rounded-2xl bg-alabaster border border-sand animate-pulse"
                />
              ))}
            </div>
          ) : (
            <>
              {/* KPI Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                {[
                  { label: 'Total Users', val: data.kpis.totalUsers, sub: `${data.kpis.activeUsers} active · ${data.kpis.suspendedUsers} suspended`, icon: Users },
                  { label: 'Registrations', val: data.kpis.newMonth, sub: `${data.kpis.newToday} today · ${data.kpis.newWeek} 7d`, icon: UserPlus },
                  { label: 'Graphic Templates', val: data.kpis.totalGraphic, sub: `${data.kpis.publishedTemplates} published total`, icon: Palette },
                  { label: 'Video Templates', val: data.kpis.totalVideo, sub: `${data.kpis.draftTemplates} drafts total`, icon: Film },
                  { label: 'Wedding Invites', val: data.kpis.totalWedding, sub: '16 ceremony categories', icon: HeartHandshake },
                  { label: 'Total Downloads', val: data.kpis.totalDownloads, sub: `${data.kpis.downloadsToday} today · ${data.kpis.pendingRequests} pending req`, icon: Download },
                ].map((card) => {
                  const Icon = card.icon;
                  return (
                    <div
                      key={card.label}
                      className="bg-alabaster border border-sand rounded-2xl p-5 flex flex-col justify-between"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-[10px] uppercase tracking-[0.18em] text-inksubtle font-semibold">
                          {card.label}
                        </span>
                        <Icon className="w-4 h-4 text-brassdeep" />
                      </div>
                      <div className="font-display text-3xl font-semibold text-obsidian">
                        {card.val}
                      </div>
                      <div className="text-[11px] text-inkmuted mt-1">{card.sub}</div>
                    </div>
                  );
                })}
              </div>

              {/* Orders & Revenue Honest Status Strip */}
              <div className="grid sm:grid-cols-4 gap-4">
                <div className="bg-alabaster border border-sand rounded-2xl p-4 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.18em] text-inksubtle font-semibold">
                      Total Orders
                    </div>
                    <div className="font-display text-2xl font-semibold mt-0.5">
                      {data.kpis.totalOrders}
                    </div>
                  </div>
                  <ShoppingBag className="w-5 h-5 text-brassdeep" />
                </div>
                <div className="bg-alabaster border border-sand rounded-2xl p-4">
                  <div className="text-[10px] uppercase tracking-[0.18em] text-inksubtle font-semibold">
                    Pending Orders
                  </div>
                  <div className="font-display text-2xl font-semibold mt-0.5">
                    {data.kpis.pendingOrders}
                  </div>
                </div>
                <div className="bg-alabaster border border-sand rounded-2xl p-4">
                  <div className="text-[10px] uppercase tracking-[0.18em] text-inksubtle font-semibold">
                    Completed Orders
                  </div>
                  <div className="font-display text-2xl font-semibold mt-0.5">
                    {data.kpis.completedOrders}
                  </div>
                </div>
                <div className="bg-brasstint border border-brass/35 rounded-2xl p-4">
                  <div className="text-[10px] uppercase tracking-[0.18em] text-brassdeep font-semibold">
                    Revenue Status
                  </div>
                  <div className="text-xs font-semibold text-ink mt-1">
                    Payment Gateway Pending Integration
                  </div>
                </div>
              </div>

              {/* Charts */}
              <div className="grid lg:grid-cols-2 gap-6">
                <div className="bg-alabaster border border-sand rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="font-display text-2xl text-obsidian">Registration Growth</h2>
                    <span className="text-[10px] font-mono uppercase text-brassdeep">MySQL Users</span>
                  </div>
                  <BarSparkChart
                    data={data.charts.registrationGrowth}
                    valueKey="count"
                    label="Registration"
                  />
                </div>

                <div className="bg-alabaster border border-sand rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="font-display text-2xl text-obsidian">Daily Login Activity</h2>
                    <span className="text-[10px] font-mono uppercase text-brassdeep">Verified Logins</span>
                  </div>
                  <BarSparkChart
                    data={data.charts.dailyActivity}
                    valueKey="logins"
                    label="Activity"
                  />
                </div>
              </div>

              {/* Lists Grid */}
              <div className="grid lg:grid-cols-2 gap-6">
                {/* Popular Wedding Invitation Videos */}
                <div className="bg-alabaster border border-sand rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display text-2xl text-obsidian">
                      Popular Wedding Invitation Videos
                    </h2>
                    <Link
                      href="/admin/wedding-invitations"
                      className="text-xs font-semibold text-brassdeep hover:text-obsidian inline-flex items-center gap-1"
                    >
                      <span>View All</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                  <div className="divide-y divide-sand">
                    {data.lists.popularWeddings.map((w) => (
                      <div key={w.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                        <div>
                          <div className="font-semibold text-ink">{w.title}</div>
                          <div className="text-inksubtle">
                            {w.category_name} · {w.duration_sec}s
                          </div>
                        </div>
                        <div className="text-right font-mono">
                          <div className="text-ink font-semibold">{w.views_count} views</div>
                          <div className="text-brassdeep">{w.downloads_count} dl</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Pending Download Approvals */}
                <div className="bg-alabaster border border-sand rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display text-2xl text-obsidian">
                      Pending Download Approvals
                    </h2>
                    <Link
                      href="/admin/downloads"
                      className="text-xs font-semibold text-brassdeep hover:text-obsidian inline-flex items-center gap-1"
                    >
                      <span>Review Queue</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                  {data.lists.pendingApprovals.length === 0 ? (
                    <p className="text-xs text-inksubtle py-8 text-center">
                      No pending download approval requests.
                    </p>
                  ) : (
                    <div className="divide-y divide-sand">
                      {data.lists.pendingApprovals.map((req) => (
                        <div key={req.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                          <div>
                            <div className="font-semibold text-ink">{req.template_title}</div>
                            <div className="text-inksubtle">
                              {req.full_name} ({req.email})
                            </div>
                          </div>
                          <Link
                            href="/admin/downloads"
                            className="px-3 py-1 rounded-full bg-obsidian text-porcelain text-[10px] font-semibold uppercase"
                          >
                            Review
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Recent Registrations */}
                <div className="bg-alabaster border border-sand rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display text-2xl text-obsidian">
                      Recently Registered Users
                    </h2>
                    <Link href="/admin/users" className="text-xs font-semibold text-brassdeep">
                      Manage →
                    </Link>
                  </div>
                  <div className="divide-y divide-sand">
                    {data.lists.recentUsers.map((u) => (
                      <Link
                        key={u.id}
                        href={`/admin/users/${u.id}`}
                        className="py-3 flex items-center justify-between gap-3 text-xs hover:bg-porcelain px-2 rounded-lg"
                      >
                        <div>
                          <div className="font-semibold text-ink">{u.full_name}</div>
                          <div className="text-inksubtle">{u.email}</div>
                        </div>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                            u.status === 'active'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-red-50 text-red-700'
                          }`}
                        >
                          {u.status}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>

                {/* Recent Audit Logs & Downloads */}
                <div className="bg-alabaster border border-sand rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display text-2xl text-obsidian flex items-center gap-2">
                      <Activity className="w-4 h-4 text-brassdeep" />
                      <span>Recent Admin Activity</span>
                    </h2>
                    <Link href="/admin/activity-logs" className="text-xs font-semibold text-brassdeep">
                      Full Log →
                    </Link>
                  </div>
                  <div className="divide-y divide-sand">
                    {data.lists.recentAuditLogs.map((log) => (
                      <div key={log.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                        <div>
                          <div className="font-mono font-semibold text-ink">{log.action}</div>
                          <div className="text-inksubtle">
                            {log.admin_name} · {log.target_label || log.target_type}
                          </div>
                        </div>
                        <span className="text-[10px] font-mono text-inksubtle inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(log.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </AdminShell>
  );
}
