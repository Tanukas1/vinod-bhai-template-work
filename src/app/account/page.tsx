'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Bell,
  CheckCircle2,
  KeyRound,
  LifeBuoy,
  LogOut,
  Receipt,
  ShieldCheck,
  User,
} from 'lucide-react';
import { InnerPageHero } from '@/components/ui/EditorialPrimitives';

interface ProfileData {
  id: number;
  full_name: string;
  email: string;
  status: string;
  two_factor_enabled: number;
  last_login_at: string | null;
  created_at: string;
}

interface LoginRow {
  id: number;
  scope: string;
  success: number;
  ip_address: string | null;
  created_at: string;
}

interface OrderRow {
  id: number;
  order_number: string;
  total_amount_inr: number;
  currency: string;
  status: string;
  created_at: string;
}

interface NotificationRow {
  id: number;
  title: string;
  message: string;
  created_at: string;
}

export default function CustomerAccountPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loginActivity, setLoginActivity] = useState<LoginRow[]>([]);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [notifications, setNotifications] = useState<NotificationRow[]>([]);
  const [fullName, setFullName] = useState('');
  const [totpSecret, setTotpSecret] = useState<string | null>(null);
  const [totpOtpUrl, setTotpOtpUrl] = useState<string | null>(null);
  const [totpCode, setTotpCode] = useState('');
  const [supportSubject, setSupportSubject] = useState('');
  const [supportMessage, setSupportMessage] = useState('');
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const loadAccount = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/customer/account');
      if (res.status === 401) {
        router.replace('/login?redirect=/account');
        return;
      }
      const data = await res.json();
      setProfile(data.profile || null);
      setFullName(data.profile?.full_name || '');
      setLoginActivity(data.loginActivity || []);
      setOrders(data.orders || []);
      setNotifications(data.notifications || []);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      void loadAccount();
    });
    return () => cancelAnimationFrame(id);
  }, [loadAccount]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    const res = await fetch('/api/customer/account', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'update_profile', fullName }),
    });
    if (res.ok) {
      setStatusMsg({ type: 'ok', text: 'Profile updated.' });
      await loadAccount();
    } else {
      setStatusMsg({ type: 'err', text: 'Could not update profile.' });
    }
  };

  const handleSetup2FA = async () => {
    setStatusMsg(null);
    const res = await fetch('/api/customer/account', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'setup_2fa' }),
    });
    const data = await res.json();
    if (res.ok) {
      setTotpSecret(data.secret);
      setTotpOtpUrl(data.otpauthUrl);
    }
  };

  const handleEnable2FA = async () => {
    setStatusMsg(null);
    const res = await fetch('/api/customer/account', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'enable_2fa', totpCode }),
    });
    const data = await res.json();
    if (res.ok) {
      setTotpSecret(null);
      setTotpOtpUrl(null);
      setTotpCode('');
      setStatusMsg({ type: 'ok', text: 'Two-factor authentication enabled.' });
      await loadAccount();
    } else {
      setStatusMsg({ type: 'err', text: data.error || 'Verification failed.' });
    }
  };

  const handleDisable2FA = async () => {
    setStatusMsg(null);
    const res = await fetch('/api/customer/account', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'disable_2fa' }),
    });
    if (res.ok) {
      setStatusMsg({ type: 'ok', text: 'Two-factor authentication disabled.' });
      await loadAccount();
    }
  };

  const handleSupportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    const res = await fetch('/api/support', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subject: supportSubject, message: supportMessage }),
    });
    const data = await res.json();
    if (res.ok) {
      setSupportSubject('');
      setSupportMessage('');
      setStatusMsg({ type: 'ok', text: `Support ticket #${data.ticketId} submitted.` });
    } else {
      setStatusMsg({ type: 'err', text: data.error || 'Could not submit ticket.' });
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/me', { method: 'POST' });
    router.push('/');
    router.refresh();
  };

  if (loading || !profile) {
    return (
      <div className="min-h-[60vh] bg-alabaster flex items-center justify-center text-sm text-inkmuted">
        Loading your AUREL account…
      </div>
    );
  }

  return (
    <div className="bg-porcelain text-ink">
      <InnerPageHero
        breadcrumb="Account"
        eyebrow="Customer Security & Preferences"
        title="Account &"
        accent="Security"
        description="Update your profile, configure optional TOTP two-factor authentication, review login activity, or contact studio support."
        metaLabel="Account Status"
        metaValue={profile.status.toUpperCase()}
        actions={
          <>
            <Link
              href="/my-designs"
              className="inline-flex items-center gap-2 bg-obsidian text-porcelain px-6 py-3 rounded-full text-xs uppercase tracking-[0.18em] font-semibold"
            >
              <span>My Designs Library</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 bg-alabaster border border-sand hover:border-red-400 text-obsidian px-6 py-3 rounded-full text-xs uppercase tracking-[0.18em] font-semibold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </>
        }
      />

      <section className="py-12 bg-alabaster">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-8">
          {statusMsg && (
            <div
              className={`rounded-2xl px-4 py-3 text-sm border ${
                statusMsg.type === 'ok'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-red-50 border-red-200 text-red-900'
              }`}
            >
              {statusMsg.text}
            </div>
          )}

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Profile */}
            <form
              onSubmit={handleSaveProfile}
              className="bg-porcelain border border-sand rounded-2xl p-6 space-y-4"
            >
              <div className="flex items-center gap-2 text-obsidian font-display text-2xl">
                <User className="w-5 h-5 text-brassdeep" />
                <h2>Profile Details</h2>
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] text-inkmuted mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-sand bg-alabaster text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] text-inkmuted mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  value={profile.email}
                  disabled
                  className="w-full px-4 py-2.5 rounded-xl border border-sand bg-stone/60 text-sm text-inkmuted"
                />
              </div>
              <button
                type="submit"
                className="bg-obsidian text-porcelain px-6 py-2.5 rounded-full text-xs uppercase tracking-[0.18em] font-semibold cursor-pointer"
              >
                Save Changes
              </button>
            </form>

            {/* Two-Factor Authentication */}
            <div className="bg-porcelain border border-sand rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-obsidian font-display text-2xl">
                  <KeyRound className="w-5 h-5 text-brassdeep" />
                  <h2>Two-Factor Authentication (TOTP)</h2>
                </div>
                {profile.two_factor_enabled ? (
                  <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.16em] font-semibold bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full">
                    <CheckCircle2 className="w-3 h-3" /> Enabled
                  </span>
                ) : (
                  <span className="text-[10px] uppercase tracking-[0.16em] font-semibold bg-stone text-inkmuted px-3 py-1 rounded-full">
                    Off
                  </span>
                )}
              </div>

              <p className="text-xs text-inkmuted leading-relaxed">
                Protect your saved wedding invitations and download permissions with an authenticator app (Google Authenticator, 1Password, Authy).
              </p>

              {profile.two_factor_enabled ? (
                <button
                  type="button"
                  onClick={handleDisable2FA}
                  className="border border-red-300 text-red-700 hover:bg-red-50 px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.16em] font-semibold cursor-pointer"
                >
                  Disable 2FA
                </button>
              ) : totpSecret ? (
                <div className="bg-alabaster border border-sand rounded-xl p-4 space-y-3">
                  <div className="text-xs text-ink">
                    Add secret key manually or via URI in your authenticator app:
                  </div>
                  <div className="font-mono text-xs bg-porcelain border border-sand rounded-lg p-2.5 select-all break-all">
                    {totpSecret}
                  </div>
                  {totpOtpUrl && (
                    <div className="text-[11px] font-mono text-inksubtle break-all">
                      {totpOtpUrl}
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      maxLength={6}
                      placeholder="6-digit code"
                      value={totpCode}
                      onChange={(e) => setTotpCode(e.target.value)}
                      className="px-4 py-2 rounded-xl border border-sand bg-porcelain text-sm font-mono w-40"
                    />
                    <button
                      type="button"
                      onClick={handleEnable2FA}
                      className="bg-obsidian text-porcelain px-5 py-2 rounded-full text-xs uppercase tracking-[0.16em] font-semibold cursor-pointer"
                    >
                      Verify &amp; Enable
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleSetup2FA}
                  className="inline-flex items-center gap-2 bg-obsidian text-porcelain px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.16em] font-semibold cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-brasslight" />
                  <span>Set Up Authenticator 2FA</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Support Ticket */}
            <form
              onSubmit={handleSupportSubmit}
              className="bg-porcelain border border-sand rounded-2xl p-6 space-y-4"
            >
              <div className="flex items-center gap-2 text-obsidian font-display text-2xl">
                <LifeBuoy className="w-5 h-5 text-brassdeep" />
                <h2>Support Ticket</h2>
              </div>
              <input
                type="text"
                placeholder="Subject (e.g. Custom ceremony render query)"
                value={supportSubject}
                onChange={(e) => setSupportSubject(e.target.value)}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-sand bg-alabaster text-sm"
              />
              <textarea
                rows={4}
                placeholder="Describe how our team can help..."
                value={supportMessage}
                onChange={(e) => setSupportMessage(e.target.value)}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-sand bg-alabaster text-sm"
              />
              <button
                type="submit"
                className="bg-obsidian text-porcelain px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.16em] font-semibold cursor-pointer"
              >
                Send Ticket
              </button>
            </form>

            {/* Login Activity */}
            <div className="bg-porcelain border border-sand rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-obsidian font-display text-2xl">
                <Activity className="w-5 h-5 text-brassdeep" />
                <h2>Recent Sign-Ins</h2>
              </div>
              <div className="space-y-2.5 max-h-72 overflow-y-auto">
                {loginActivity.map((row) => (
                  <div
                    key={row.id}
                    className="border border-sand rounded-xl p-3 bg-alabaster text-xs flex items-center justify-between"
                  >
                    <div>
                      <div className="font-semibold text-ink">
                        {row.success ? 'Successful Sign-In' : 'Failed Attempt'}
                      </div>
                      <div className="text-inksubtle mt-0.5">
                        {row.ip_address || 'Local'} · {new Date(row.created_at).toLocaleString()}
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] uppercase ${
                        row.success ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {row.success ? 'OK' : 'Denied'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Notifications & Orders */}
            <div className="bg-porcelain border border-sand rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-obsidian font-display text-2xl">
                <Bell className="w-5 h-5 text-brassdeep" />
                <h2>Notifications &amp; Orders</h2>
              </div>
              <div className="space-y-2.5 max-h-40 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="text-xs text-inkmuted">No notifications right now.</p>
                ) : (
                  notifications.map((n) => (
                    <div key={n.id} className="border border-sand rounded-xl p-3 bg-alabaster text-xs">
                      <div className="font-semibold text-ink">{n.title}</div>
                      <p className="text-inkmuted mt-0.5">{n.message}</p>
                    </div>
                  ))
                )}
              </div>
              <div className="pt-3 border-t border-sand">
                <div className="flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] font-semibold text-inkmuted mb-2">
                  <Receipt className="w-3.5 h-3.5" />
                  <span>Orders ({orders.length})</span>
                </div>
                {orders.length === 0 ? (
                  <p className="text-xs text-inkmuted">
                    No paid orders recorded (payment gateway awaits Phase 2 integration).
                  </p>
                ) : (
                  orders.map((o) => (
                    <div key={o.id} className="text-xs flex justify-between py-1">
                      <span className="font-mono">{o.order_number}</span>
                      <span>
                        INR {o.total_amount_inr} · {o.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
