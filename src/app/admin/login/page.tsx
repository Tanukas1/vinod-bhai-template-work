'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Eye, EyeOff, Loader2, Lock, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import BrandLogo from '@/components/BrandLogo';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [requires2fa, setRequires2fa] = useState(false);
  const [totpCode, setTotpCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          password,
          rememberMe,
          ...(requires2fa ? { totpCode } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Authentication failed.');
        setLoading(false);
        return;
      }
      if (data.requiresTwoFactor) {
        setRequires2fa(true);
        setLoading(false);
        return;
      }
      router.push('/admin/dashboard');
      router.refresh();
    } catch {
      setError('Network error connecting to authentication server.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-obsidian text-porcelain flex flex-col justify-between p-6 sm:p-10 relative overflow-hidden">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 80% 15%, rgba(222, 192, 138, 0.14) 0%, transparent 45%), radial-gradient(circle at 15% 85%, rgba(110, 15, 28, 0.14) 0%, transparent 45%)',
        }}
      />

      <div className="relative z-10 flex items-center justify-between max-w-6xl w-full mx-auto">
        <Link href="/">
          <BrandLogo variant="light" size="md" showTagline />
        </Link>
        <Link
          href="/"
          className="text-xs uppercase tracking-[0.2em] text-porcelain/65 hover:text-brasslight transition-colors"
        >
          ← Public Marketplace
        </Link>
      </div>

      <div className="relative z-10 max-w-md w-full mx-auto my-10 bg-graphite border border-white/12 rounded-3xl p-8 sm:p-10 shadow-[0_32px_80px_-24px_rgba(0,0,0,0.75)]">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-brasslight/30 text-[10px] uppercase tracking-[0.24em] font-semibold text-brasslight mb-5">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Authorized Admin Portal</span>
        </div>

        <h1 className="font-display text-3xl sm:text-4xl font-medium text-porcelain">
          Studio <em className="italic font-normal text-brasslight">Administration</em>
        </h1>
        <p className="text-xs text-porcelain/65 mt-2 leading-relaxed">
          Restricted access for Super Admin and authorized platform managers. Customer accounts are
          not permitted.
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="block text-[11px] uppercase tracking-[0.2em] font-semibold text-porcelain/75 mb-1.5"
            >
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="superadmin@aurelstudio.design"
              className="w-full bg-charcoal border border-white/15 focus:border-brasslight rounded-xl px-4 py-3 text-sm text-porcelain placeholder:text-porcelain/35 focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="admin-password"
                className="text-[11px] uppercase tracking-[0.2em] font-semibold text-porcelain/75"
              >
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-[11px] text-brasslight hover:underline font-medium"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                id="admin-password"
                type={showPass ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-charcoal border border-white/15 focus:border-brasslight rounded-xl px-4 py-3 pr-11 text-sm text-porcelain placeholder:text-porcelain/35 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPass((s) => !s)}
                aria-label={showPass ? 'Hide password' : 'Show password'}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-porcelain/55 hover:text-porcelain cursor-pointer"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {requires2fa && (
            <div className="bg-charcoal border border-brasslight/40 rounded-2xl p-4">
              <label className="text-[10px] uppercase tracking-[0.2em] text-brasslight font-semibold block mb-2">
                Enter 6-Digit Authenticator Code
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value)}
                placeholder="000000"
                className="w-full bg-obsidian border border-white/15 rounded-xl py-2.5 text-center font-mono text-lg tracking-[0.35em] text-porcelain focus:outline-none focus:border-brasslight"
              />
            </div>
          )}

          <label className="inline-flex items-center gap-2 text-xs text-porcelain/70 cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 accent-brasslight"
            />
            <span>Remember secure session (30 days)</span>
          </label>

          {error && (
            <div
              role="alert"
              className="rounded-xl bg-garnet/35 border border-garnet px-4 py-3 text-xs text-porcelain"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 bg-brasslight hover:bg-porcelain text-obsidian py-3.5 rounded-full text-xs uppercase tracking-[0.2em] font-semibold transition-all cursor-pointer disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Verifying Credentials…</span>
              </>
            ) : (
              <>
                <Lock className="w-3.5 h-3.5" />
                <span>Enter Admin Console</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>
      </div>

      <div className="relative z-10 text-center text-[11px] text-porcelain/45">
        Protected by scrypt hashing, HttpOnly session cookies, rate limiting, and immutable audit logs.
      </div>
    </div>
  );
}
