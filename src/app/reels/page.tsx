import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import ReelsClient from '@/components/ReelsClient';
import { SITE_CONFIG, type TestimonialItem } from '@/data/siteData';
import { AnimatedCounter, Reveal } from '@/components/ui/MotionPrimitives';
import {
  AtelierMarquee,
  EditorialCTA,
  InnerPageHero,
  TestimonialsGrid,
} from '@/components/ui/EditorialPrimitives';

export const metadata: Metadata = {
  title: 'Our Reels — Instagram Wedding Films & Highlights',
  description:
    'Watch AUREL cinematic reels, haldi highlights, sangeet nights, drone shots and motion films.',
  alternates: {
    canonical: '/reels',
  },
};

const REEL_STATS = [
  { value: 500, suffix: '+', label: 'Weddings Filmed' },
  { value: 200, suffix: '+', label: 'Reels Published' },
  { value: 5, suffix: 'M+', label: 'Total Views' },
  { value: 10, suffix: 'K+', label: 'Instagram Community' },
];

const REEL_TESTIMONIALS: TestimonialItem[] = [
  {
    quote:
      'Our same-day reel went live at the reception and everyone gasped. Guests who hadn’t seen us all day were in tears watching it on the big screen. Pure magic.',
    name: 'Aanya & Veer Khanna',
    meta: 'Jaipur · December 2024',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=120&q=80',
  },
  {
    quote:
      'Our Instagram reel hit 100K views in 3 days. People were DMing us from all over India asking who filmed our wedding. We couldn’t be prouder.',
    name: 'Riya & Ishaan Mehta',
    meta: 'Udaipur · February 2025',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&q=80',
  },
  {
    quote:
      'The drone reel over our haveli — I watch it every single morning. VIWeds didn’t just film our wedding; they made us feel like the leads of a feature film.',
    name: 'Sara & Karan Bajaj',
    meta: 'Lucknow · March 2025',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=120&q=80',
  },
];

export default function ReelsPage() {
  return (
    <div className="bg-alabaster text-ink">
      <InnerPageHero
        breadcrumb="Reels"
        eyebrow={`${SITE_CONFIG.instagramHandle} · Instagram Reels`}
        title="Stories"
        accent="That Move"
        description="Behind every reel is a real family, an unscripted laugh, and a fleeting glance preserved in 4K motion."
        actions={
          <>
            <a
              href={SITE_CONFIG.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 bg-garnet hover:bg-garnetdeep text-alabaster px-7 py-3.5 rounded-full text-xs uppercase tracking-[0.2em] font-semibold transition-all duration-300 shadow-[0_12px_28px_-14px_rgba(110,15,28,0.45)]"
            >
              <i className="fa-brands fa-instagram text-sm" />
              <span>Follow {SITE_CONFIG.instagramHandle}</span>
            </a>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2.5 bg-pure border border-champagne text-ink hover:border-garnet hover:text-garnet px-7 py-3.5 rounded-full text-xs uppercase tracking-[0.2em] font-semibold transition-all duration-300"
            >
              <span>Book Your Film</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </>
        }
      />

      <AtelierMarquee
        items={[
          'Wedding Films',
          'Highlights',
          'Drone Shots',
          'Same-Day Edits',
          'Haldi Reels',
          'Sangeet Nights',
          'Mehendi Mornings',
          'Pre-Wedding',
        ]}
      />

      {/* STATS */}
      <section className="bg-pure border-b border-champagne/20 py-10">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
          {REEL_STATS.map((stat) => (
            <div key={stat.label}>
              <div className="font-display text-3xl sm:text-4xl font-semibold text-garnet leading-none">
                <AnimatedCounter value={stat.value} suffix={stat.suffix} />
              </div>
              <div className="text-[10px] uppercase tracking-[0.22em] text-champagnedeep font-semibold mt-2">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      <ReelsClient />

      <TestimonialsGrid
        items={REEL_TESTIMONIALS}
        eyebrow="Couples Love Our Reels"
        title="Real Words."
        accent="Real Weddings."
        bgClass="bg-pure"
      />

      {/* LIGHT EDITORIAL INSTAGRAM FOLLOW BANNER */}
      <section className="py-16 sm:py-20 bg-ivory border-t border-champagne/20">
        <div className="max-w-4xl mx-auto px-5 sm:px-8">
          <Reveal className="bg-garnettint border border-garnet/20 rounded-3xl px-6 py-12 sm:px-12 text-center">
            <div className="w-14 h-14 mx-auto rounded-full bg-pure border border-champagne/40 text-garnet flex items-center justify-center text-2xl mb-5 shadow-sm">
              <i className="fa-brands fa-instagram" />
            </div>
            <h2 className="font-display italic text-3xl sm:text-4xl text-ink">
              Follow the Journey
            </h2>
            <p className="mt-3 text-inkmuted text-sm sm:text-base max-w-lg mx-auto leading-relaxed">
              New wedding reels every week — raw moments, cinematic teasers, behind-the-scenes
              frames, and bespoke invitation previews.
            </p>
            <a
              href={SITE_CONFIG.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 inline-flex items-center gap-2.5 bg-garnet hover:bg-garnetdeep text-alabaster px-8 py-3.5 rounded-full text-xs uppercase tracking-[0.2em] font-semibold transition-all duration-300 shadow-[0_12px_28px_-14px_rgba(110,15,28,0.45)]"
            >
              <i className="fa-brands fa-instagram text-sm" />
              <span>{SITE_CONFIG.instagramHandle}</span>
            </a>
          </Reveal>
        </div>
      </section>

      <EditorialCTA
        title="Your Reel"
        accent="Awaits"
        description="Every film above began as someone’s real celebration. Let us tell your story with the same emotional clarity."
        primaryLabel="Book Your Wedding Film"
        primaryHref="/contact"
        secondaryLabel="View Packages"
        secondaryHref="/packages"
      />
    </div>
  );
}
