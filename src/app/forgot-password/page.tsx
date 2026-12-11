'use client';

import Link from 'next/link';
import { ArrowLeft, Check, Loader2, Mail } from 'lucide-react';
import { useState } from 'react';
import BrandLogo from '@/components/BrandLogo';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [devResetUrl, setDevResetUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'request', email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not process reset request.');
      } else {
        setMessage(data.message);
        if (data.devResetUrl) setDevResetUrl(data.devResetUrl);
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
          <h1 className="font-display text-3xl font-medium text-obsidian">
            Reset <em className="italic font-normal text-brassdeep">Password</em>
          </h1>
          <p className="text-xs text-inkmuted mt-2">
            Enter your account email and we will issue a secure 30-minute reset link.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.2em] font-semibold text-inkmuted mb-1.5">
              Account Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="editorial-input"
            />
          </div>

          {error && <p className="text-xs text-garnet font-medium">{error}</p>}

          {message && (
            <div className="rounded-xl bg-brasstint border border-brass/35 p-4 text-xs text-ink space-y-2">
              <div className="flex items-center gap-2 font-semibold text-brassdeep">
                <Check className="w-4 h-4" />
                <span>{message}</span>
              </div>
              {devResetUrl && (
                <Link
                  href={devResetUrl.replace(/^https?:\/\/[^/]+/, '')}
                  className="block underline font-mono break-all text-obsidian"
                >
                  Open Local Reset Link →
                </Link>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 bg-obsidian hover:bg-charcoal text-porcelain py-3.5 rounded-full text-xs uppercase tracking-[0.2em] font-semibold cursor-pointer disabled:opacity-60"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-3.5 h-3.5 text-brasslight" />}
            <span>Send Reset Link</span>
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-sand flex items-center justify-between text-xs text-inkmuted">
          <Link href="/login" className="inline-flex items-center gap-1 hover:text-obsidian">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Customer Login</span>
          </Link>
          <Link href="/admin/login" className="hover:text-obsidian">
            Admin Portal
          </Link>
        </div>
      </div>
    </div>
  );
}
