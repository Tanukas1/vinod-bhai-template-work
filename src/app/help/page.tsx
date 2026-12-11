import type { Metadata } from 'next';
import Link from 'next/link';
import { Download, Film, LifeBuoy, Palette, ShieldCheck, Sparkles } from 'lucide-react';
import { InnerPageHero } from '@/components/ui/EditorialPrimitives';

export const metadata: Metadata = {
  title: 'Help Center',
  description: 'Guides for customizing graphic and wedding video templates, managing download approvals, and contacting support.',
};

const GUIDES = [
  {
    icon: Sparkles,
    title: 'Personalizing Wedding Videos',
    desc: 'Choose any tradition inside Wedding Invitations, click Personalize This Invitation, edit supported text/music/photos, and save directly to My Projects.',
    href: '/wedding-invitations',
    cta: 'Browse Wedding Videos',
  },
  {
    icon: Palette,
    title: 'Using Graphic Studio',
    desc: 'Launch any graphic design in our browser canvas editor to customize text alignment, colors, layers, and export PNG/JPG/PDF prints.',
    href: '/graphics',
    cta: 'Open Graphics Marketplace',
  },
  {
    icon: Download,
    title: 'Download Approval & Grants',
    desc: 'Check approval status or download history from My Designs → Downloads & Requests, or view our Download Policy rules.',
    href: '/download-policy',
    cta: 'Read Download Policy',
  },
  {
    icon: Film,
    title: 'Video Render Queue',
    desc: 'Monitor queued wedding invitation MP4 exports with transparent stage reporting (Queued → Preparing → Rendering → Ready / Failed).',
    href: '/my-designs',
    cta: 'Open My Projects',
  },
  {
    icon: ShieldCheck,
    title: 'Account Security & 2FA',
    desc: 'Enable TOTP two-factor authentication (Google Authenticator / Authy) and inspect recent sign-in logs from Account Settings.',
    href: '/account',
    cta: 'Manage Account',
  },
  {
    icon: LifeBuoy,
    title: 'Raise a Support Ticket',
    desc: 'Signed-in customers can log support requests inside Account Settings, or send an enquiry directly on our Contact page.',
    href: '/contact',
    cta: 'Contact Support',
  },
];

export default function HelpCenterPage() {
  return (
    <div className="bg-porcelain text-ink">
      <InnerPageHero
        breadcrumb="Help Center"
        eyebrow="Customer Documentation & Support"
        title="How Can We"
        accent="Assist?"
        description="Quick walkthroughs for customization workflows, render tracking, payment unlocks, and security settings."
      />

      <section className="py-14 bg-alabaster">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {GUIDES.map((g) => (
            <Link
              key={g.title}
              href={g.href}
              className="group bg-porcelain border border-sand hover:border-brass rounded-2xl p-6 flex flex-col justify-between transition-all"
            >
              <div>
                <div className="w-11 h-11 rounded-2xl bg-alabaster border border-sand flex items-center justify-center mb-4">
                  <g.icon className="w-5 h-5 text-garnet" />
                </div>
                <h2 className="font-display text-2xl text-obsidian mb-2">{g.title}</h2>
                <p className="text-xs text-inkmuted leading-relaxed">{g.desc}</p>
              </div>
              <span className="mt-6 text-[11px] uppercase tracking-[0.18em] font-semibold text-brassdeep group-hover:text-garnet">
                {g.cta} →
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
