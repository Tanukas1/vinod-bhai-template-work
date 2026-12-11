'use client';

import { Ban, Check, CheckCircle, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import AdminShell from '@/components/admin/AdminShell';

interface DownloadRequestRow {
  id: number;
  full_name: string;
  email: string;
  template_title: string;
  kind: string;
  requested_format: string;
  user_note: string | null;
  status: 'pending' | 'approved' | 'rejected' | 'revoked';
  admin_note: string | null;
  reviewed_by_name: string | null;
  created_at: string;
}

interface DownloadLogRow {
  id: number;
  full_name: string | null;
  email: string | null;
  template_title: string | null;
  file_type: string;
  access_method: string;
  permission_result: string;
  ip_address: string | null;
  created_at: string;
}

interface TemplatePermRow {
  id: number;
  title: string;
  kind: string;
  access_tier: 'free' | 'premium' | 'approval_required' | 'unavailable';
  allow_preview: number;
  allow_editing: number;
  allow_saving: number;
  allow_download: number;
  allow_png: number;
  allow_jpg: number;
  allow_pdf: number;
  allow_video: number;
  watermark_preview: number;
  downloads_count: number;
}

export default function AdminDownloadsPage() {
  const [tab, setTab] = useState<'requests' | 'matrix' | 'logs'>('requests');
  const [requests, setRequests] = useState<DownloadRequestRow[]>([]);
  const [templates, setTemplates] = useState<TemplatePermRow[]>([]);
  const [logs, setLogs] = useState<DownloadLogRow[]>([]);
  const [noteById, setNoteById] = useState<Record<number, string>>({});
  const [toast, setToast] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/downloads');
    if (res.ok) {
      const data = await res.json();
      setRequests(data.requests || []);
      setTemplates(data.templates || []);
      setLogs(data.logs || []);
    }
  }, []);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      load();
    });
    return () => cancelAnimationFrame(raf);
  }, [load]);

  const notify = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(null), 3000);
  };

  const handleDecision = async (requestId: number, decision: 'approved' | 'rejected' | 'revoked') => {
    const res = await fetch('/api/admin/downloads', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        requestId,
        decision,
        adminNote: noteById[requestId] || '',
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || 'Could not update request');
      return;
    }
    notify(`Request #${requestId} marked as ${decision}.`);
    load();
  };

  const togglePerm = async (tplId: number, field: string, value: unknown) => {
    const res = await fetch(`/api/admin/templates/${tplId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ [field]: value }),
    });
    if (res.ok) {
      notify(`Updated ${field} for template #${tplId}`);
      load();
    }
  };

  return (
    <AdminShell
      title="Download Permission Control"
      subtitle="Approve/reject download requests, revoke access, configure format permissions, and inspect download audit logs"
    >
      {() => (
        <div className="space-y-6">
          {toast && (
            <div className="rounded-2xl bg-obsidian text-porcelain px-5 py-3 text-xs font-semibold flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-brasslight" />
              <span>{toast}</span>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {(
              [
                { k: 'requests', l: `Download Requests (${requests.length})` },
                { k: 'matrix', l: `Template Permission Matrix (${templates.length})` },
                { k: 'logs', l: `Download Audit Log (${logs.length})` },
              ] as const
            ).map((t) => (
              <button
                key={t.k}
                type="button"
                onClick={() => setTab(t.k)}
                className={`px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer ${
                  tab === t.k
                    ? 'bg-obsidian text-porcelain'
                    : 'bg-alabaster border border-sand text-inkmuted'
                }`}
              >
                {t.l}
              </button>
            ))}
          </div>

          {tab === 'requests' && (
            <div className="bg-alabaster border border-sand rounded-2xl overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-xs">
                <thead className="bg-stone border-b border-sand text-[10px] uppercase tracking-[0.18em] text-inksubtle">
                  <tr>
                    <th className="py-3.5 px-4">User</th>
                    <th className="py-3.5 px-4">Template</th>
                    <th className="py-3.5 px-4">User Note</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Internal Admin Note</th>
                    <th className="py-3.5 px-4 text-right">Decision</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand">
                  {requests.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-inksubtle">
                        No download requests recorded yet.
                      </td>
                    </tr>
                  ) : (
                    requests.map((r) => (
                      <tr key={r.id} className="hover:bg-porcelain">
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-ink">{r.full_name}</div>
                          <div className="text-inksubtle">{r.email}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold">{r.template_title}</div>
                          <div className="font-mono text-[10px] text-inksubtle uppercase">
                            {r.requested_format} · {new Date(r.created_at).toLocaleDateString()}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-inkmuted max-w-xs">
                          {r.user_note || '—'}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase ${
                              r.status === 'approved'
                                ? 'bg-emerald-50 text-emerald-700'
                                : r.status === 'pending'
                                ? 'bg-amber-50 text-amber-800'
                                : 'bg-red-50 text-red-700'
                            }`}
                          >
                            {r.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <input
                            type="text"
                            value={noteById[r.id] ?? r.admin_note ?? ''}
                            onChange={(e) =>
                              setNoteById((prev) => ({ ...prev, [r.id]: e.target.value }))
                            }
                            placeholder="Internal note…"
                            className="bg-porcelain border border-sand rounded-lg px-2.5 py-1.5 text-xs w-44"
                          />
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleDecision(r.id, 'approved')}
                              title="Approve"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Approve</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDecision(r.id, 'rejected')}
                              title="Reject"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 font-semibold cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Reject</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDecision(r.id, 'revoked')}
                              title="Revoke future access"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-stone hover:bg-sand text-ink font-semibold cursor-pointer"
                            >
                              <Ban className="w-3.5 h-3.5" />
                              <span>Revoke</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'matrix' && (
            <div className="bg-alabaster border border-sand rounded-2xl overflow-x-auto">
              <table className="w-full min-w-[1060px] text-left text-xs">
                <thead className="bg-stone border-b border-sand text-[10px] uppercase tracking-[0.16em] text-inksubtle">
                  <tr>
                    <th className="py-3.5 px-4">Template</th>
                    <th className="py-3.5 px-3">Tier</th>
                    <th className="py-3.5 px-2 text-center">Preview</th>
                    <th className="py-3.5 px-2 text-center">Edit</th>
                    <th className="py-3.5 px-2 text-center">Save</th>
                    <th className="py-3.5 px-2 text-center">Download</th>
                    <th className="py-3.5 px-2 text-center">PNG</th>
                    <th className="py-3.5 px-2 text-center">JPG</th>
                    <th className="py-3.5 px-2 text-center">PDF</th>
                    <th className="py-3.5 px-2 text-center">Video</th>
                    <th className="py-3.5 px-2 text-center">Watermark</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand">
                  {templates.map((t) => (
                    <tr key={t.id} className="hover:bg-porcelain">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-ink">{t.title}</div>
                        <div className="text-[10px] uppercase text-inksubtle">
                          {t.kind.replace('_', ' ')} · {t.downloads_count} dl
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <select
                          value={t.access_tier}
                          onChange={(e) => togglePerm(t.id, 'access_tier', e.target.value)}
                          className="bg-porcelain border border-sand rounded-lg px-2 py-1 text-[11px] font-semibold"
                        >
                          <option value="free">Free</option>
                          <option value="approval_required">Approval Required</option>
                          <option value="premium">Premium</option>
                          <option value="unavailable">Disabled</option>
                        </select>
                      </td>
                      {(
                        [
                          'allow_preview',
                          'allow_editing',
                          'allow_saving',
                          'allow_download',
                          'allow_png',
                          'allow_jpg',
                          'allow_pdf',
                          'allow_video',
                          'watermark_preview',
                        ] as const
                      ).map((col) => (
                        <td key={col} className="py-3 px-2 text-center">
                          <input
                            type="checkbox"
                            checked={Boolean(t[col])}
                            onChange={(e) => togglePerm(t.id, col, e.target.checked)}
                            className="w-4 h-4 accent-obsidian cursor-pointer"
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'logs' && (
            <div className="bg-alabaster border border-sand rounded-2xl overflow-x-auto">
              <table className="w-full min-w-[800px] text-left text-xs">
                <thead className="bg-stone border-b border-sand text-[10px] uppercase tracking-[0.18em] text-inksubtle">
                  <tr>
                    <th className="py-3.5 px-4">User</th>
                    <th className="py-3.5 px-4">Template</th>
                    <th className="py-3.5 px-4">Format</th>
                    <th className="py-3.5 px-4">Access Method</th>
                    <th className="py-3.5 px-4">Result</th>
                    <th className="py-3.5 px-4">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand">
                  {logs.map((l) => (
                    <tr key={l.id} className="hover:bg-porcelain">
                      <td className="py-3 px-4">
                        <div className="font-semibold">{l.full_name || 'Unknown'}</div>
                        <div className="text-inksubtle">{l.email || '—'}</div>
                      </td>
                      <td className="py-3 px-4 font-medium">{l.template_title || 'Template'}</td>
                      <td className="py-3 px-4 font-mono uppercase">{l.file_type}</td>
                      <td className="py-3 px-4 font-mono text-inkmuted">{l.access_method}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                            l.permission_result === 'allowed'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-red-50 text-red-700'
                          }`}
                        >
                          {l.permission_result}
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
        </div>
      )}
    </AdminShell>
  );
}
