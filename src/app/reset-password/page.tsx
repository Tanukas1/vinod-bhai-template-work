'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Check, KeyRound, Loader2 } from 'lucide-react';
import { Suspense, useState } from 'react';
import BrandLogo from '@/components/BrandLogo';

function ResetPasswordInner() {
  const sp = useSearchParams();
  const token = sp.get('token') || '';
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'confirm', token, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not reset password.');
      } else {
        setDone(true);
      }
    } catch {
      setError('Network error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-porcelain pt-28 pb-16 px-5 flex items-center justify-center">
      <div className="max-w-md w-full bg-alabaster border border-sand rounded-3xl p-8 sm:p-10 shadow-[0_24px_60px_-30px_rgba(18,18,20,0.16)]">
        <div className="text-center mb-7">
          <Link href="/" className="inline-block mb-4">
            <BrandLogo variant="dark" size="md" />
          </Link>
          <h1 className="font-display text-3xl font-medium text-obsidian">Set New Password</h1>
        </div>

        {done ? (
          <div className="text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-full bg-brasstint text-brassdeep flex items-center justify-center">
              <Check className="w-6 h-6" />
            </div>
            <p className="text-sm text-inkmuted">
              Your password has been updated and older sessions have been revoked.
            </p>
            <div className="flex flex-col gap-2">
              <Link
                href="/login"
                className="bg-obsidian text-porcelain py-3 rounded-full text-xs uppercase tracking-[0.2em] font-semibold"
              >
                Sign In as Customer
              </Link>
              <Link
                href="/admin/login"
                className="border border-sand text-ink py-3 rounded-full text-xs uppercase tracking-[0.2em] font-semibold"
              >
                Sign In to Admin Portal
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] uppercase tracking-[0.2em] font-semibold text-inkmuted mb-1.5">
                New Password (min 8 characters)
              </label>
              <input
                type="password"
                minLength={8}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="editorial-input"
              />
            </div>

            {error && <p className="text-xs text-garnet font-medium">{error}</p>}

            <button
              type="submit"
              disabled={loading || !token}
              className="w-full inline-flex items-center justify-center gap-2 bg-obsidian text-porcelain py-3.5 rounded-full text-xs uppercase tracking-[0.2em] font-semibold cursor-pointer disabled:opacity-60"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-3.5 h-3.5 text-brasslight" />}
              <span>Update Password</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-porcelain pt-32 text-center text-sm">Loading…</div>}>
      <ResetPasswordInner />
    </Suspense>
  );
}
