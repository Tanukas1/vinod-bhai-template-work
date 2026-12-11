'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, CheckCircle2, Mail, MapPin } from 'lucide-react';
import { useState } from 'react';
import BrandLogo from '@/components/BrandLogo';
import { PLATFORM_CONFIG } from '@/data/platformData';

const EXPLORE_LINKS = [
  { href: '/graphics', label: 'Graphics Marketplace' },
  { href: '/videos', label: 'Video Invitations' },
  { href: '/wedding-invitations', label: 'Wedding Invitations' },
  { href: '/gallery', label: 'Editorial Gallery' },
  { href: '/categories', label: 'All Categories' },
];

const COMPANY_LINKS = [
  { href: '/about', label: 'About AUREL' },
  { href: '/contact', label: 'Contact Atelier' },
  { href: '/gallery', label: 'Portfolio' },
  { href: '/faq', label: 'FAQ' },
];

const SUPPORT_LINKS = [
  { href: '/help', label: 'Help Center' },
  { href: '/contact', label: 'Contact Support' },
  { href: '/account', label: 'My Account' },
  { href: '/my-designs', label: 'My Projects & Downloads' },
];

const LEGAL_LINKS = [
  { href: '/privacy-policy', label: 'Privacy Policy' },
  { href: '/terms', label: 'Terms & Conditions' },
  { href: '/refund-policy', label: 'Refund Policy' },
  { href: '/copyright-policy', label: 'Copyright Policy' },
  { href: '/download-policy', label: 'Download Policy' },
];

export default function Footer() {
  const pathname = usePathname();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);

  if (
    pathname.startsWith('/editor') ||
    pathname.startsWith('/video-editor') ||
    pathname.startsWith('/admin')
  ) {
    return null;
  }

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, source: 'footer' }),
      });
      const data = await res.json();
      if (res.ok) {
        setStatusMsg({ ok: true, text: data.message });
        setEmail('');
      } else {
        setStatusMsg({ ok: false, text: data.error || 'Could not subscribe.' });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-obsidian text-porcelain border-t border-white/10">
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 pt-16 pb-10">
        {/* Top Masthead */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-12 border-b border-white/10">
          <div>
            <p className="text-[11px] uppercase tracking-[0.3em] text-brasslight font-semibold mb-3">
              AUREL Maison Atelier · Bespoke Graphics &amp; Personalized Wedding Cinema
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-medium text-porcelain leading-tight">
              Design The Moments <em className="italic font-normal text-brasslight">That Matter.</em>
            </h2>
          </div>

          {/* Newsletter */}
          <div className="w-full lg:max-w-md">
            <label htmlFor="footer-newsletter" className="block text-[11px] uppercase tracking-[0.22em] text-porcelain/70 mb-2">
              Receive New Invitation Collections &amp; Editorial Releases
            </label>
            <form onSubmit={handleSubscribe} className="flex items-center gap-2">
              <input
                id="footer-newsletter"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="flex-1 bg-white/5 border border-white/15 rounded-full px-5 py-3 text-sm text-porcelain placeholder:text-porcelain/45 focus:outline-none focus:border-brasslight"
              />
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 bg-brasslight hover:bg-porcelain text-obsidian px-6 py-3 rounded-full text-xs uppercase tracking-[0.18em] font-semibold transition-colors cursor-pointer shrink-0"
              >
                <span>{submitting ? 'Joining...' : 'Join'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
            {statusMsg && (
              <p className={`mt-2 text-xs flex items-center gap-1.5 ${statusMsg.ok ? 'text-emerald-300' : 'text-red-300'}`}>
                {statusMsg.ok && <CheckCircle2 className="w-3.5 h-3.5" />}
                <span>{statusMsg.text}</span>
              </p>
            )}
          </div>
        </div>

        {/* Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 py-14">
          <div className="lg:col-span-4 pr-0 lg:pr-6">
            <Link href="/" className="inline-block mb-5">
              <BrandLogo variant="light" size="md" showTagline />
            </Link>
            <p className="text-porcelain/65 text-sm leading-relaxed max-w-sm mb-6">
              A luxury creative marketplace uniting editorial graphic designs and personalized Indian &amp; international wedding invitation films crafted in heirloom detail.
            </p>
            <div className="space-y-2 text-xs text-porcelain/65 mb-6">
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-brasslight shrink-0" />
                <span>{PLATFORM_CONFIG.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-brasslight shrink-0" />
                <span>{PLATFORM_CONFIG.locationShort}</span>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              {[
                { href: PLATFORM_CONFIG.instagramUrl, icon: 'fa-brands fa-instagram', label: 'Instagram' },
                { href: PLATFORM_CONFIG.youtubeUrl, icon: 'fa-brands fa-youtube', label: 'YouTube' },
                { href: PLATFORM_CONFIG.pinterestUrl, icon: 'fa-brands fa-pinterest-p', label: 'Pinterest' },
                { href: PLATFORM_CONFIG.whatsappHref, icon: 'fa-brands fa-whatsapp', label: 'WhatsApp' },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="w-9 h-9 rounded-full border border-white/15 text-porcelain/70 hover:text-obsidian hover:bg-brasslight hover:border-brasslight flex items-center justify-center text-sm transition-all"
                >
                  <i className={s.icon} />
                </a>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-[11px] uppercase tracking-[0.25em] text-brasslight font-semibold mb-5">
              Explore
            </h3>
            <ul className="space-y-2.5">
              {EXPLORE_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-sm text-porcelain/70 hover:text-brasslight transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-[11px] uppercase tracking-[0.25em] text-brasslight font-semibold mb-5">
              Company
            </h3>
            <ul className="space-y-2.5">
              {COMPANY_LINKS.map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className="text-sm text-porcelain/70 hover:text-brasslight transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-[11px] uppercase tracking-[0.25em] text-brasslight font-semibold mb-5">
              Support
            </h3>
            <ul className="space-y-2.5">
              {SUPPORT_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-sm text-porcelain/70 hover:text-brasslight transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-[11px] uppercase tracking-[0.25em] text-brasslight font-semibold mb-5">
              Legal &amp; Policy
            </h3>
            <ul className="space-y-2.5">
              {LEGAL_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-sm text-porcelain/70 hover:text-brasslight transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-porcelain/50">
          <p>© {new Date().getFullYear()} AUREL Maison Creative Studio. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <span>Server-Enforced Permissions · MySQL &amp; Prisma Architecture</span>
            <Link href="/admin/login" className="text-porcelain/65 hover:text-brasslight transition-colors">
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
