'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Eye, EyeOff, Loader2, UserPlus } from 'lucide-react';
import { useState } from 'react';
import BrandLogo from '@/components/BrandLogo';

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not create account.');
        setLoading(false);
        return;
      }
      router.push('/my-designs');
      router.refresh();
    } catch {
      setError('Network error during registration.');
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
            Create <em className="italic font-normal text-brassdeep">Account</em>
          </h1>
          <p className="text-xs text-inkmuted mt-2">
            Save wedding invitation drafts, bookmark templates, and export designs across devices.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.2em] font-semibold text-inkmuted mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Aanya Khanna"
              className="editorial-input"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.2em] font-semibold text-inkmuted mb-1.5">
              Email Address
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

          <div>
            <label className="block text-[11px] uppercase tracking-[0.2em] font-semibold text-inkmuted mb-1.5">
              Password (min 8 characters)
            </label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                required
                minLength={8}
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
                <span>Creating Account…</span>
              </>
            ) : (
              <>
                <UserPlus className="w-3.5 h-3.5 text-brasslight" />
                <span>Create Free Account</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-sand text-center text-xs text-inkmuted">
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-obsidian hover:text-brassdeep">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
