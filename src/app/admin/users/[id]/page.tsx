'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Check, ShieldAlert } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import AdminShell from '@/components/admin/AdminShell';

interface UserDetailPayload {
  user: {
    id: number;
    full_name: string;
    email: string;
    account_type: string;
    status: 'active' | 'suspended' | 'deactivated';
    two_factor_enabled: number;
    admin_notes: string | null;
    last_login_at: string | null;
    created_at: string;
  };
  roles: { id: number; slug: string; name: string }[];
  loginActivity: { id: number; scope: string; success: number; ip_address: string; failure_reason: string | null; created_at: string }[];
  templatesViewed: { template_id: number; title: string; kind: string; viewed_at: string }[];
  favorites: { id: number; title: string; kind: string }[];
  savedDesigns: { id: number; title: string; kind: string; render_status: string; updated_at: string }[];
  downloads: { id: number; template_title: string | null; file_type: string; permission_result: string; created_at: string }[];
  downloadRequests: { id: number; template_title: string | null; status: string; requested_format: string; created_at: string }[];
}

export default function AdminUserDetailPage() {
  const params = useParams<{ id: string }>();
  const [data, setData] = useState<UserDetailPayload | null>(null);
  const [notes, setNotes] = useState('');
  const [fullName, setFullName] = useState('');
  const [selectedRole, setSelectedRole] = useState('customer');
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch(`/api/admin/users/${params.id}`);
    if (res.ok) {
      const json = (await res.json()) as UserDetailPayload;
      setData(json);
      setNotes(json.user.admin_notes || '');
      setFullName(json.user.full_name);
      setSelectedRole(json.roles[0]?.slug || 'customer');
    }
  }, [params.id]);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      load();
    });
    return () => cancelAnimationFrame(raf);
  }, [load]);

  const runAction = async (action: string, extra?: Record<string, unknown>) => {
    setMsg(null);
    const res = await fetch(`/api/admin/users/${params.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, ...extra }),
    });
    const out = await res.json();
    if (!res.ok) {
      setMsg(out.error || 'Action failed');
      return;
    }
    setMsg('Saved changes to user account.');
    load();
  };

  return (
    <AdminShell title="User Profile & Activity" subtitle={`Inspecting user #${params.id}`}>
      {(admin) => (
        <div className="space-y-6">
          <Link
            href="/admin/users"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-inkmuted hover:text-obsidian"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Users</span>
          </Link>

          {msg && (
            <div className="rounded-xl bg-brasstint border border-brass/40 px-4 py-3 text-xs font-semibold text-ink flex items-center gap-2">
              <Check className="w-4 h-4 text-brassdeep" />
              <span>{msg}</span>
            </div>
          )}

          {!data ? (
            <div className="py-12 text-center text-sm text-inksubtle">Loading user record…</div>
          ) : (
            <div className="grid lg:grid-cols-12 gap-6">
              {/* Left Profile & Controls */}
              <div className="lg:col-span-5 space-y-6">
                <div className="bg-alabaster border border-sand rounded-2xl p-6 space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h2 className="font-display text-3xl text-obsidian">{data.user.full_name}</h2>
                      <p className="text-xs text-inkmuted">{data.user.email}</p>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-stone text-[10px] font-semibold uppercase">
                      {data.user.status}
                    </span>
                  </div>

                  <div className="text-xs text-inkmuted space-y-1 pt-2 border-t border-sand">
                    <div>Registered: {new Date(data.user.created_at).toLocaleString()}</div>
                    <div>
                      Last Login:{' '}
                      {data.user.last_login_at
                        ? new Date(data.user.last_login_at).toLocaleString()
                        : 'Never'}
                    </div>
                    <div>2FA Enabled: {data.user.two_factor_enabled ? 'Yes' : 'No'}</div>
                  </div>

                  <div className="space-y-3 pt-3 border-t border-sand">
                    <div>
                      <label className="text-[10px] uppercase tracking-wider font-semibold text-inksubtle block mb-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="editorial-input"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase tracking-wider font-semibold text-inksubtle block mb-1">
                        Internal Admin Notes
                      </label>
                      <textarea
                        rows={3}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="editorial-input resize-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => runAction('update_profile', { fullName, adminNotes: notes })}
                      className="w-full bg-obsidian text-porcelain py-2.5 rounded-full text-xs uppercase tracking-[0.16em] font-semibold cursor-pointer"
                    >
                      Save Profile &amp; Notes
                    </button>
                  </div>

                  {/* Account Status & Role Controls */}
                  <div className="pt-4 border-t border-sand space-y-3">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => runAction('activate')}
                        className="px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold cursor-pointer"
                      >
                        Activate / Restore
                      </button>
                      <button
                        type="button"
                        onClick={() => runAction('suspend')}
                        className="px-3.5 py-1.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold cursor-pointer"
                      >
                        Suspend
                      </button>
                      <button
                        type="button"
                        onClick={() => runAction('deactivate')}
                        className="px-3.5 py-1.5 rounded-full bg-red-50 text-red-700 border border-red-200 text-xs font-semibold cursor-pointer"
                      >
                        Deactivate
                      </button>
                      <button
                        type="button"
                        onClick={() => runAction('revoke_downloads')}
                        className="px-3.5 py-1.5 rounded-full bg-stone text-ink border border-sand text-xs font-semibold cursor-pointer"
                      >
                        Revoke Future Downloads
                      </button>
                    </div>

                    {(admin.isSuperAdmin || admin.permissions.includes('roles.manage')) && (
                      <div className="flex items-center gap-2 pt-2">
                        <select
                          value={selectedRole}
                          onChange={(e) => setSelectedRole(e.target.value)}
                          className="editorial-input"
                        >
                          <option value="customer">Customer</option>
                          <option value="support_manager">Support Manager</option>
                          <option value="content_manager">Content Manager</option>
                          <option value="template_manager">Template Manager</option>
                          <option value="admin">Admin</option>
                          {admin.isSuperAdmin && <option value="super_admin">Super Admin</option>}
                        </select>
                        <button
                          type="button"
                          onClick={() => runAction('change_role', { roleSlug: selectedRole })}
                          className="shrink-0 px-4 py-2.5 rounded-xl bg-brasslight text-obsidian text-xs font-semibold cursor-pointer"
                        >
                          Set Role
                        </button>
                      </div>
                    )}
                    <p className="text-[10px] text-inksubtle flex items-center gap-1">
                      <ShieldAlert className="w-3 h-3" />
                      Revoking access blocks future downloads; previously downloaded files cannot be remotely recalled.
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Activity Tabs */}
              <div className="lg:col-span-7 space-y-6">
                <div className="bg-alabaster border border-sand rounded-2xl p-6">
                  <h3 className="font-display text-2xl text-obsidian mb-3">
                    Saved Designs ({data.savedDesigns.length}) · Favorites ({data.favorites.length})
                  </h3>
                  {data.savedDesigns.length === 0 ? (
                    <p className="text-xs text-inksubtle">No saved designs yet.</p>
                  ) : (
                    <div className="divide-y divide-sand text-xs">
                      {data.savedDesigns.map((d) => (
                        <div key={d.id} className="py-2.5 flex justify-between">
                          <span className="font-semibold">{d.title}</span>
                          <span className="font-mono text-inksubtle">
                            {d.kind} · {d.render_status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-alabaster border border-sand rounded-2xl p-6">
                  <h3 className="font-display text-2xl text-obsidian mb-3">
                    Download History ({data.downloads.length}) &amp; Requests ({data.downloadRequests.length})
                  </h3>
                  {data.downloads.length === 0 ? (
                    <p className="text-xs text-inksubtle">No download events recorded.</p>
                  ) : (
                    <div className="divide-y divide-sand text-xs">
                      {data.downloads.map((dl) => (
                        <div key={dl.id} className="py-2.5 flex justify-between">
                          <span>
                            {dl.template_title || 'Template'} ({dl.file_type.toUpperCase()})
                          </span>
                          <span className="font-mono text-inkmuted">
                            {dl.permission_result} · {new Date(dl.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-alabaster border border-sand rounded-2xl p-6">
                  <h3 className="font-display text-2xl text-obsidian mb-3">
                    Login Activity ({data.loginActivity.length}) &amp; Viewed ({data.templatesViewed.length})
                  </h3>
                  <div className="divide-y divide-sand text-xs max-h-60 overflow-y-auto">
                    {data.loginActivity.map((la) => (
                      <div key={la.id} className="py-2 flex justify-between">
                        <span>
                          {la.scope.toUpperCase()} · {la.success ? 'Success' : `Failed (${la.failure_reason})`}
                        </span>
                        <span className="font-mono text-inksubtle">
                          {la.ip_address} · {new Date(la.created_at).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </AdminShell>
  );
}
