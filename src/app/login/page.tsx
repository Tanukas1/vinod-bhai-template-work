'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight, Eye, EyeOff, Loader2, Lock, ShieldCheck } from 'lucide-react';
import { Suspense, useState } from 'react';
import BrandLogo from '@/components/BrandLogo';

function CustomerLoginInner() {
  const router = useRouter();
  const sp = useSearchParams();
  const nextUrl = sp.get('next') || '/my-designs';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [requires2fa, setRequires2fa] = useState(false);
  const [totpCode, setTotpCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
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
        setError(data.error || 'Unable to sign in.');
        setLoading(false);
        return;
      }
      if (data.requiresTwoFactor) {
        setRequires2fa(true);
        setLoading(false);
        return;
      }
      router.push(nextUrl);
      router.refresh();
    } catch {
      setError('Network error while signing in.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-porcelain pt-28 pb-16 px-5 flex items-center justify-center">
      <div className="max-w-md w-full bg-alabaster border border-sand rounded-3xl p-8 sm:p-10 shadow-[0_24px_60px_-30px_rgba(18,18,20,0.16)]">
        <div className="text-center mb-8">
          <Link href="/" className="inline-block mb-4">
            <BrandLogo variant="dark" size="md" />
          </Link>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-obsidian">
            Creator <em className="italic font-normal text-brassdeep">Sign In</em>
          </h1>
          <p className="text-xs text-inkmuted mt-2">
            Access your saved graphic designs, customized wedding invitations, and download requests.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.2em] font-semibold text-inkmuted mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="aanya@example.com"
              className="editorial-input"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[11px] uppercase tracking-[0.2em] font-semibold text-inkmuted">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-[11px] font-semibold text-brassdeep hover:text-obsidian"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="editorial-input pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPass((s) => !s)}
                aria-label={showPass ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-inksubtle hover:text-obsidian cursor-pointer"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {requires2fa && (
            <div className="bg-brasstint border border-brass/35 rounded-2xl p-4">
              <label className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] font-semibold text-brassdeep mb-2">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Two-Factor Authentication Code</span>
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value)}
                placeholder="6-digit code"
                className="editorial-input font-mono text-center tracking-[0.3em]"
              />
            </div>
          )}

          <label className="inline-flex items-center gap-2 text-xs text-inkmuted cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 accent-obsidian"
            />
            <span>Keep me signed in on this device</span>
          </label>

          {error && (
            <div
              role="alert"
              className="rounded-xl bg-garnettint border border-garnet/25 px-4 py-3 text-xs font-medium text-garnet"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 bg-obsidian hover:bg-charcoal text-porcelain py-3.5 rounded-full text-xs uppercase tracking-[0.2em] font-semibold transition-all cursor-pointer disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Signing In…</span>
              </>
            ) : (
              <>
                <Lock className="w-3.5 h-3.5 text-brasslight" />
                <span>Sign In</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-sand text-center text-xs text-inkmuted">
          New to AUREL Studio?{' '}
          <Link href="/register" className="font-semibold text-obsidian hover:text-brassdeep">
            Create free account
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function CustomerLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-porcelain pt-32 text-center text-sm">Loading…</div>}>
      <CustomerLoginInner />
    </Suspense>
  );
}
