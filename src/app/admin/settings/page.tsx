'use client';

import { CheckCircle, KeyRound, ShieldCheck } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import AdminShell from '@/components/admin/AdminShell';

interface RoleRow {
  id: number;
  slug: string;
  name: string;
  description: string | null;
}

interface PermRow {
  id: number;
  key_name: string;
  label: string;
  group_name: string;
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [roles, setRoles] = useState<RoleRow[]>([]);
  const [permissions, setPermissions] = useState<PermRow[]>([]);
  const [rolePerms, setRolePerms] = useState<{ role_id: number; permission_id: number }[]>([]);
  const [activeRoleId, setActiveRoleId] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // 2FA setup state
  const [totpSecret, setTotpSecret] = useState<string | null>(null);
  const [totpCode, setTotpCode] = useState('');
  const [twoFaEnabled, setTwoFaEnabled] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/settings');
    if (res.ok) {
      const data = await res.json();
      setSettings(data.settings || {});
      setRoles(data.roles || []);
      setPermissions(data.permissions || []);
      setRolePerms(data.rolePermissions || []);
      setTwoFaEnabled(Boolean(data.currentAdmin?.twoFactorEnabled));
      if (!activeRoleId && data.roles?.length) {
        const nonSuper = data.roles.find((r: RoleRow) => r.slug !== 'super_admin');
        setActiveRoleId(nonSuper?.id || data.roles[0].id);
      }
    }
  }, [activeRoleId]);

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

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'save_settings', settings }),
    });
    const data = await res.json();
    notify(res.ok ? 'Website settings saved to MySQL.' : data.error || 'Error saving settings');
  };

  const activePermIds = rolePerms
    .filter((rp) => rp.role_id === activeRoleId)
    .map((rp) => rp.permission_id);

  const toggleRolePerm = async (permId: number) => {
    if (!activeRoleId) return;
    const next = activePermIds.includes(permId)
      ? activePermIds.filter((id) => id !== permId)
      : [...activePermIds, permId];
    const res = await fetch('/api/admin/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'save_role_permissions',
        roleId: activeRoleId,
        permissionIds: next,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || 'Could not update role permissions');
      return;
    }
    notify('Role permissions updated.');
    load();
  };

  const handleSetup2FA = async () => {
    const res = await fetch('/api/admin/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'setup_2fa' }),
    });
    const data = await res.json();
    if (data.secret) setTotpSecret(data.secret);
  };

  const handleEnable2FA = async () => {
    const res = await fetch('/api/admin/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'enable_2fa', totpCode }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || 'Invalid 2FA code');
      return;
    }
    setTotpSecret(null);
    setTotpCode('');
    setTwoFaEnabled(true);
    notify('Two-Factor Authentication enabled on your admin account.');
  };

  const handleDisable2FA = async () => {
    await fetch('/api/admin/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'disable_2fa' }),
    });
    setTwoFaEnabled(false);
    notify('Two-Factor Authentication disabled.');
  };

  return (
    <AdminShell
      title="Website Settings & Role Matrix"
      subtitle="Platform configuration, registration/maintenance toggles, upload policies, 2FA, and Super Admin RBAC"
    >
      {(admin) => (
        <div className="space-y-8">
          {toast && (
            <div className="rounded-2xl bg-obsidian text-porcelain px-5 py-3 text-xs font-semibold flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-brasslight" />
              <span>{toast}</span>
            </div>
          )}

          <div className="grid lg:grid-cols-12 gap-6 items-start">
            {/* Website Settings */}
            <form
              onSubmit={handleSaveSettings}
              className="lg:col-span-6 bg-alabaster border border-sand rounded-2xl p-6 space-y-4"
            >
              <h2 className="font-display text-2xl text-obsidian">Platform Configuration</h2>

              <div className="flex items-center justify-between py-2 border-b border-sand text-xs">
                <div>
                  <div className="font-semibold">Maintenance Mode</div>
                  <div className="text-inksubtle">Temporarily signal platform maintenance</div>
                </div>
                <select
                  value={settings.maintenance_mode || 'false'}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, maintenance_mode: e.target.value }))
                  }
                  className="bg-porcelain border border-sand rounded-lg px-3 py-1.5 font-semibold"
                >
                  <option value="false">Disabled</option>
                  <option value="true">Enabled</option>
                </select>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-sand text-xs">
                <div>
                  <div className="font-semibold">Customer Registration</div>
                  <div className="text-inksubtle">Allow new public user sign-ups</div>
                </div>
                <select
                  value={settings.registration_enabled || 'true'}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, registration_enabled: e.target.value }))
                  }
                  className="bg-porcelain border border-sand rounded-lg px-3 py-1.5 font-semibold"
                >
                  <option value="true">Enabled</option>
                  <option value="false">Disabled</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] uppercase font-semibold text-inkmuted block mb-1">
                  Maximum Upload Size (MB)
                </label>
                <input
                  type="number"
                  min={1}
                  max={250}
                  value={settings.max_upload_mb || '25'}
                  onChange={(e) => setSettings((s) => ({ ...s, max_upload_mb: e.target.value }))}
                  className="editorial-input font-mono"
                />
              </div>

              <div>
                <label className="text-[11px] uppercase font-semibold text-inkmuted block mb-1">
                  Allowed Upload MIME Types
                </label>
                <input
                  type="text"
                  value={settings.allowed_file_types || ''}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, allowed_file_types: e.target.value }))
                  }
                  className="editorial-input font-mono text-xs"
                />
              </div>

              <div>
                <label className="text-[11px] uppercase font-semibold text-inkmuted block mb-1">
                  Global Announcement Banner
                </label>
                <textarea
                  rows={2}
                  value={settings.announcement_banner || ''}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, announcement_banner: e.target.value }))
                  }
                  className="editorial-input resize-none"
                />
              </div>

              <button
                type="submit"
                className="bg-obsidian text-porcelain px-6 py-3 rounded-full text-xs uppercase tracking-[0.18em] font-semibold cursor-pointer"
              >
                Save Platform Settings
              </button>
            </form>

            {/* Admin 2FA Security Card */}
            <div className="lg:col-span-6 bg-alabaster border border-sand rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl text-obsidian flex items-center gap-2">
                  <KeyRound className="w-5 h-5 text-brassdeep" />
                  <span>Two-Factor Authentication (TOTP)</span>
                </h2>
                <span
                  className={`px-3 py-1 rounded-full text-[10px] font-semibold uppercase ${
                    twoFaEnabled ? 'bg-emerald-50 text-emerald-700' : 'bg-stone text-inksubtle'
                  }`}
                >
                  {twoFaEnabled ? 'Enabled' : 'Disabled'}
                </span>
              </div>

              <p className="text-xs text-inkmuted leading-relaxed">
                Protect your administrator login with a 6-digit TOTP authenticator app (Google
                Authenticator, 1Password, or Authy).
              </p>

              {!twoFaEnabled && !totpSecret && (
                <button
                  type="button"
                  onClick={handleSetup2FA}
                  className="bg-obsidian text-porcelain px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.16em] font-semibold cursor-pointer"
                >
                  Configure 2FA Secret
                </button>
              )}

              {totpSecret && (
                <div className="bg-porcelain border border-sand rounded-xl p-4 space-y-3">
                  <div className="text-xs">
                    Add this Base32 secret to your authenticator app:
                    <div className="font-mono font-bold text-sm text-obsidian mt-1 select-all">
                      {totpSecret}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={6}
                      value={totpCode}
                      onChange={(e) => setTotpCode(e.target.value)}
                      placeholder="Enter 6-digit code"
                      className="editorial-input font-mono"
                    />
                    <button
                      type="button"
                      onClick={handleEnable2FA}
                      className="shrink-0 bg-obsidian text-porcelain px-5 rounded-xl text-xs font-semibold cursor-pointer"
                    >
                      Verify &amp; Enable
                    </button>
                  </div>
                </div>
              )}

              {twoFaEnabled && (
                <button
                  type="button"
                  onClick={handleDisable2FA}
                  className="px-5 py-2.5 rounded-full border border-red-200 bg-red-50 text-red-700 text-xs font-semibold cursor-pointer"
                >
                  Disable 2FA
                </button>
              )}
            </div>
          </div>

          {/* Super Admin Granular Role Permission Matrix */}
          {admin.isSuperAdmin && (
            <div className="bg-alabaster border border-sand rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl text-obsidian flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-brassdeep" />
                    <span>Super Admin Granular Role Permissions</span>
                  </h2>
                  <p className="text-xs text-inkmuted">
                    Select an admin role to configure exactly what each role can view or mutate.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {roles
                    .filter((r) => r.slug !== 'super_admin' && r.slug !== 'customer')
                    .map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setActiveRoleId(r.id)}
                        className={`px-4 py-2 rounded-full text-xs font-semibold cursor-pointer ${
                          activeRoleId === r.id
                            ? 'bg-obsidian text-porcelain'
                            : 'bg-porcelain border border-sand text-inkmuted'
                        }`}
                      >
                        {r.name}
                      </button>
                    ))}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {permissions.map((p) => {
                  const checked = activePermIds.includes(p.id);
                  return (
                    <label
                      key={p.id}
                      className={`p-3.5 rounded-xl border flex items-start gap-3 cursor-pointer text-xs ${
                        checked
                          ? 'bg-brasstint border-brass/50'
                          : 'bg-porcelain border-sand'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleRolePerm(p.id)}
                        className="w-4 h-4 accent-obsidian mt-0.5"
                      />
                      <div>
                        <div className="font-semibold text-ink">{p.label}</div>
                        <div className="font-mono text-[10px] text-inksubtle mt-0.5">
                          {p.key_name}
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </AdminShell>
  );
}
