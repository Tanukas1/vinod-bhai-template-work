'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Film,
  Heart,
  Layers,
  Lock,
  Palette,
  Play,
  ShieldCheck,
  Sliders,
  Sparkles,
  Star,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  AtelierMarquee,
  SectionHeader,
} from '@/components/ui/EditorialPrimitives';
import {
  AnimatedCounter,
  ImageCurtain,
  LUXURY_EASE,
  Reveal,
} from '@/components/ui/MotionPrimitives';

interface CollectionItem {
  id: number;
  slug: string;
  name: string;
  subtitle: string | null;
  cover_image: string;
}

interface TemplateCard {
  id: number;
  slug: string;
  title: string;
  kind: 'graphic' | 'video' | 'wedding_invitation';
  aspect_ratio: string;
  resolution_label?: string;
  duration_sec?: number;
  access_tier: 'free' | 'premium' | 'approval_required' | 'unavailable';
  price_inr?: string | number;
  thumbnail_url: string;
  views_count?: number;
  downloads_count?: number;
  category_name: string | null;
  created_at?: string;
}

interface CategoryCount {
  id: number;
  slug: string;
  name: string;
  template_count: number;
}

interface GalleryCard {
  id: number;
  slug: string;
  title: string;
  category: string;
  description: string;
  dimensions: string;
  image_url: string;
  template_id: number | null;
}

interface ReviewItem {
  id: number;
  rating: number;
  comment: string;
  full_name: string;
  template_title: string;
}

interface HomePayload {
  collections: CollectionItem[];
  featuredGraphics: TemplateCard[];
  weddingVideos: TemplateCard[];
  mostLovedWeddings: TemplateCard[];
  trendingDesigns: TemplateCard[];
  weddingCategories: CategoryCount[];
  graphicCategories: CategoryCount[];
  galleryPreview: GalleryCard[];
  recentlyAdded: TemplateCard[];
  reviews: ReviewItem[];
}

function tierBadge(tier: string, price?: string | number) {
  if (tier === 'premium') {
    return {
      label: Number(price) > 0 ? `Premium · ₹${Number(price).toLocaleString()}` : 'Premium',
      cls: 'bg-garnet text-porcelain',
    };
  }
  if (tier === 'approval_required') {
    return { label: 'Approval Required', cls: 'bg-obsidian text-brasslight' };
  }
  if (tier === 'unavailable') {
    return { label: 'Unavailable', cls: 'bg-stone text-inkmuted' };
  }
  return { label: 'Free Download', cls: 'bg-alabaster/95 text-obsidian border border-sand' };
}

function templateHref(t: TemplateCard) {
  if (t.kind === 'wedding_invitation') return `/wedding-invitations/${t.slug || t.id}`;
  if (t.kind === 'graphic') return `/graphics/${t.slug || t.id}`;
  return `/videos?search=${encodeURIComponent(t.title)}`;
}

const FALLBACK_TESTIMONIALS: ReviewItem[] = [
  {
    id: 1,
    rating: 5,
    full_name: 'Aanya & Veer Khanna',
    template_title: 'Udaipur Palace Royal Scroll',
    comment:
      'Every guest remarked on the palace gold-foil ceremony video. Customizing our dates and parent blessings took five minutes.',
  },
  {
    id: 2,
    rating: 5,
    full_name: 'Rhea Kapoor Studio',
    template_title: 'Ambre Lumière Square Post',
    comment:
      'Editorial typography that does not look like cookie-cutter SaaS software. Our campaign posters looked gallery-ready immediately.',
  },
  {
    id: 3,
    rating: 5,
    full_name: 'Siddharth & Mira',
    template_title: 'Sunlit Marigold Haldi Morning',
    comment:
      'Saving our project to My Designs meant both families could review timings before requesting our final ceremony export.',
  },
];

export default function HomeClient() {
  const [data, setData] = useState<HomePayload | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/home')
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (active && payload) setData(payload);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const reviews = data?.reviews && data.reviews.length > 0 ? data.reviews : FALLBACK_TESTIMONIALS;

  return (
    <div className="bg-porcelain text-ink">
      {/* ==================== 1. EDITORIAL LUXURY HERO ==================== */}
      <section className="relative pt-32 sm:pt-40 pb-16 sm:pb-24 overflow-hidden bg-porcelain border-b border-sand">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 0%, rgba(185, 145, 73, 0.14) 0%, transparent 55%), radial-gradient(circle at 85% 90%, rgba(104, 24, 38, 0.06) 0%, transparent 45%)',
          }}
        />

        <div className="relative z-10 max-w-[1380px] mx-auto px-5 sm:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: LUXURY_EASE }}
              className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-alabaster border border-sand shadow-xs mb-6"
            >
              <span className="w-2 h-2 rounded-full bg-garnet" />
              <span className="text-[11px] uppercase tracking-[0.26em] font-semibold text-brassdeep">
                Luxury Creative Marketplace &amp; Personalized Wedding Cinema
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.08, ease: LUXURY_EASE }}
              className="font-display text-5xl sm:text-7xl xl:text-[5.25rem] font-semibold text-obsidian leading-[0.95] tracking-[-0.025em]"
            >
              DESIGN THE MOMENTS
              <span className="block italic font-normal text-garnet mt-1">
                THAT MATTER.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.16, ease: LUXURY_EASE }}
              className="mt-6 text-base sm:text-lg text-inkmuted max-w-2xl mx-auto leading-relaxed"
            >
              Discover extraordinary graphics and personalized invitation videos. Choose a design, make it yours and turn every occasion into something unforgettable.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.24, ease: LUXURY_EASE }}
              className="mt-9 flex flex-wrap justify-center gap-4"
            >
              <Link
                href="/graphics"
                className="group inline-flex items-center gap-2.5 bg-obsidian hover:bg-garnet text-porcelain px-8 py-4 rounded-full text-xs uppercase tracking-[0.2em] font-semibold transition-all duration-300 shadow-[0_18px_36px_-18px_rgba(27,22,20,0.6)]"
              >
                <Palette className="w-4 h-4 text-brasslight" />
                <span>Explore Designs</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="/wedding-invitations"
                className="inline-flex items-center gap-2.5 bg-alabaster border border-sand hover:border-brass text-obsidian px-8 py-4 rounded-full text-xs uppercase tracking-[0.2em] font-semibold transition-all"
              >
                <Film className="w-4 h-4 text-garnet" />
                <span>Discover Wedding Videos</span>
              </Link>
            </motion.div>
          </div>

          {/* Distinctive Architectural Multi-Frame Editorial Composition */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.28, ease: LUXURY_EASE }}
            className="mt-14 sm:mt-16 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
          >
            {/* Left Vertical Wedding Video Mockup */}
            <Link
              href="/wedding-invitations/udaipur-heritage-royal-invite"
              className="lg:col-span-3 group relative rounded-[26px] overflow-hidden border border-sand bg-obsidian text-porcelain min-h-[360px] flex flex-col justify-end p-5 shadow-[0_24px_60px_-24px_rgba(27,22,20,0.35)]"
            >
              <img
                src="/images/generated/wedding-royal-palace.jpg"
                alt="Royal Rajputana Palace Video Invitation"
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/20 to-transparent" />
              <div className="relative z-10 flex items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.22em] text-brasslight font-semibold">
                    9:16 Ceremony Film
                  </span>
                  <h3 className="font-display text-2xl mt-0.5">Udaipur Palace Scroll</h3>
                </div>
                <span className="w-10 h-10 rounded-full bg-porcelain/95 text-obsidian flex items-center justify-center shrink-0">
                  <Play className="w-4 h-4 fill-obsidian ml-0.5" />
                </span>
              </div>
            </Link>

            {/* Centerpiece Hero Atelier Suite */}
            <div className="lg:col-span-6 relative rounded-[26px] overflow-hidden border border-sand bg-alabaster shadow-[0_30px_70px_-28px_rgba(27,22,20,0.22)]">
              <ImageCurtain className="h-full min-h-[360px] lg:min-h-[430px]">
                <img
                  src="/images/generated/hero-atelier-luxury.jpg"
                  alt="AUREL Couture Invitation Stationery Suite"
                  className="w-full h-full object-cover"
                />
              </ImageCurtain>
              <div className="absolute bottom-4 left-4 right-4 sm:left-6 sm:right-6 bg-alabaster/95 backdrop-blur-md border border-sand rounded-2xl px-5 py-4 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.22em] text-brassdeep font-semibold">
                    18 Ceremony Collections · Live Customizer
                  </div>
                  <div className="font-display text-xl sm:text-2xl text-obsidian">
                    Names, Dates, Venue, Family &amp; Music Sync
                  </div>
                </div>
                <Link
                  href="/wedding-invitations"
                  className="inline-flex items-center gap-1.5 bg-obsidian text-porcelain px-5 py-2.5 rounded-full text-[11px] uppercase tracking-[0.16em] font-semibold"
                >
                  <span>Personalize</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Right Dual Stacked Art Cards */}
            <div className="lg:col-span-3 grid grid-cols-2 lg:grid-cols-1 gap-5">
              <Link
                href="/wedding-invitations/sunlit-marigold-haldi-invite"
                className="group relative rounded-2xl overflow-hidden border border-sand min-h-[195px] flex items-end p-4"
              >
                <img
                  src="/images/generated/wedding-haldi-floral.jpg"
                  alt="Haldi Marigold Celebration"
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-transparent to-transparent" />
                <div className="relative z-10 text-porcelain">
                  <span className="text-[9px] uppercase tracking-[0.22em] text-brasslight">Haldi &amp; Floral</span>
                  <div className="font-display text-lg leading-tight">Sunlit Marigold Morning</div>
                </div>
              </Link>

              <Link
                href="/gallery"
                className="group relative rounded-2xl overflow-hidden border border-sand min-h-[195px] flex items-end p-4"
              >
                <img
                  src="/images/generated/tpl-luxury-perfume.jpg"
                  alt="Editorial Graphic Collection"
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-transparent to-transparent" />
                <div className="relative z-10 text-porcelain">
                  <span className="text-[9px] uppercase tracking-[0.22em] text-brasslight">Graphic Gallery</span>
                  <div className="font-display text-lg leading-tight">Curated Studio Works</div>
                </div>
              </Link>
            </div>
          </motion.div>

          {/* Metrics Strip */}
          <div className="mt-14 pt-8 border-t border-sand grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
            {[
              { value: 18, suffix: '+', label: 'Wedding Traditions & Ceremonies' },
              { value: 14, suffix: '', label: 'Editorial Graphic Disciplines' },
              { value: 100, suffix: '%', label: 'Server-Verified Permissions' },
              { value: 4, suffix: 'K', label: 'Studio Canvas & Video Clarity' },
            ].map((stat) => (
              <div key={stat.label}>
                <div className="font-display text-3xl sm:text-4xl font-semibold text-obsidian">
                  <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                </div>
                <div className="text-[10px] uppercase tracking-[0.2em] text-inkmuted mt-1.5 font-semibold">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <AtelierMarquee
        items={[
          'Royal Wedding Invitations',
          'Haldi & Mehendi Motion',
          'Editorial Graphic Suite',
          'Botanical Wax Stationery',
          'Save The Date Cinema',
          'Sangeet Gala Films',
          'Brand Identity Boards',
          'Live Customizer',
        ]}
      />

      {/* ==================== 2. FEATURED COLLECTIONS ==================== */}
      <section className="py-16 sm:py-22 bg-alabaster border-b border-sand">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8">
          <SectionHeader
            eyebrow="Curated Editions"
            title="Featured"
            accent="Collections"
            description="Cohesive visual worlds curated by our creative directors across royal Indian weddings, floral invitations, and editorial commerce."
            action={
              <Link
                href="/categories"
                className="text-xs uppercase tracking-[0.18em] font-semibold text-garnet hover:text-obsidian"
              >
                View All Categories →
              </Link>
            }
          />

          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {(data?.collections || []).map((col) => (
              <Link
                key={col.id}
                href={`/wedding-invitations?search=${encodeURIComponent(col.name.split(' ')[0])}`}
                className="group bg-porcelain border border-sand hover:border-brass rounded-2xl overflow-hidden transition-all"
              >
                <div className="aspect-[16/10] overflow-hidden bg-stone relative">
                  <img
                    src={col.cover_image}
                    alt={col.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
                <div className="p-5">
                  <div className="text-[10px] uppercase tracking-[0.22em] text-brassdeep font-semibold">
                    Curated Suite
                  </div>
                  <h3 className="font-display text-2xl text-obsidian mt-1">{col.name}</h3>
                  {col.subtitle && <p className="text-xs text-inkmuted mt-1">{col.subtitle}</p>}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== 3. EXPLORE GRAPHIC DESIGNS ==================== */}
      <section className="py-16 sm:py-22 bg-porcelain border-b border-sand">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8">
          <SectionHeader
            eyebrow="Live Graphic Marketplace"
            title="Explore Graphic"
            accent="Designs"
            description="Social campaigns, couture invitations, exhibition posters, and brand identity boards customizable in your browser."
            action={
              <Link
                href="/graphics"
                className="inline-flex items-center gap-2 bg-obsidian text-porcelain px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.18em] font-semibold"
              >
                <span>Browse Graphics</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            }
          />

          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {(data?.featuredGraphics || []).map((tpl) => {
              const badge = tierBadge(tpl.access_tier, tpl.price_inr);
              return (
                <article
                  key={tpl.id}
                  className="group bg-alabaster border border-sand hover:border-brass rounded-2xl p-3.5 flex flex-col justify-between transition-all"
                >
                  <div>
                    <Link href={templateHref(tpl)} className="block relative aspect-[4/5] rounded-xl overflow-hidden bg-stone">
                      <img
                        src={tpl.thumbnail_url}
                        alt={tpl.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <span className={`absolute top-2.5 left-2.5 text-[10px] uppercase tracking-[0.14em] font-semibold px-2.5 py-1 rounded-full ${badge.cls}`}>
                        {badge.label}
                      </span>
                    </Link>
                    <div className="mt-3.5 px-1">
                      <div className="text-[10px] uppercase tracking-[0.18em] text-brassdeep font-semibold">
                        {tpl.category_name || 'Graphic'} · {tpl.aspect_ratio}
                      </div>
                      <h3 className="font-display text-xl text-obsidian mt-0.5 line-clamp-1">
                        {tpl.title}
                      </h3>
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-sand flex items-center justify-between px-1">
                    <Link
                      href={templateHref(tpl)}
                      className="text-[11px] uppercase tracking-[0.16em] font-semibold text-obsidian hover:text-garnet"
                    >
                      View Details
                    </Link>
                    <Link
                      href={`/editor?template=${tpl.id}`}
                      className="text-[11px] uppercase tracking-[0.16em] font-semibold text-brassdeep hover:text-obsidian"
                    >
                      Customize →
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== 4. WEDDING INVITATION VIDEOS ==================== */}
      <section className="py-16 sm:py-24 bg-obsidian text-porcelain border-b border-white/10">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <span className="text-[11px] uppercase tracking-[0.28em] text-brasslight font-semibold">
                Personalized Video Invitations
              </span>
              <h2 className="font-display text-4xl sm:text-5xl font-medium mt-2">
                Wedding Invitation <em className="italic font-normal text-brasslight">Cinema</em>
              </h2>
              <p className="text-porcelain/70 text-sm max-w-2xl mt-3">
                Preview animated royal, traditional, floral, and minimalist wedding invitations with configurable names, dates, venues, family blessings, and background music.
              </p>
            </div>
            <Link
              href="/wedding-invitations"
              className="inline-flex items-center gap-2 bg-brasslight hover:bg-porcelain text-obsidian px-6 py-3 rounded-full text-xs uppercase tracking-[0.18em] font-semibold shrink-0"
            >
              <span>All Wedding Videos</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {(data?.weddingVideos || []).slice(0, 8).map((v) => {
              const badge = tierBadge(v.access_tier, v.price_inr);
              return (
                <article
                  key={v.id}
                  className="group bg-graphite border border-white/10 hover:border-brasslight/60 rounded-2xl overflow-hidden flex flex-col justify-between transition-all"
                >
                  <Link href={`/wedding-invitations/${v.slug || v.id}`} className="relative aspect-[3/4] overflow-hidden bg-charcoal block">
                    <img
                      src={v.thumbnail_url}
                      alt={v.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-obsidian/90 via-transparent to-obsidian/30" />
                    <span className={`absolute top-3 left-3 text-[10px] uppercase tracking-[0.14em] font-semibold px-2.5 py-1 rounded-full ${badge.cls}`}>
                      {badge.label}
                    </span>
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-obsidian/80 text-porcelain font-mono text-[10px] inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 text-brasslight" /> {v.duration_sec}s
                    </span>
                    <span className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="w-12 h-12 rounded-full bg-porcelain/95 text-obsidian flex items-center justify-center shadow-xl">
                        <Play className="w-5 h-5 fill-obsidian ml-0.5" />
                      </span>
                    </span>
                  </Link>
                  <div className="p-4 flex flex-col justify-between flex-1">
                    <div>
                      <div className="text-[10px] uppercase tracking-[0.18em] text-brasslight font-semibold">
                        {v.category_name} · {v.aspect_ratio}
                      </div>
                      <h3 className="font-display text-2xl mt-1 leading-snug">{v.title}</h3>
                    </div>
                    <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                      <Link
                        href={`/wedding-invitations/${v.slug || v.id}`}
                        className="text-[11px] uppercase tracking-[0.16em] text-porcelain/75 hover:text-porcelain"
                      >
                        Preview
                      </Link>
                      <Link
                        href={`/wedding-invitations/${v.id}/customize`}
                        className="inline-flex items-center gap-1.5 bg-brasslight hover:bg-porcelain text-obsidian px-4 py-2 rounded-full text-[10px] uppercase tracking-[0.16em] font-semibold"
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>Personalize</span>
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== 5. MOST LOVED & 6. TRENDING THIS WEEK ==================== */}
      <section className="py-16 sm:py-22 bg-alabaster border-b border-sand">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8 space-y-16">
          <div>
            <SectionHeader
              eyebrow="Couple Favorites"
              title="Most Loved"
              accent="Invitations"
              action={
                <Link href="/wedding-invitations?sort=popular" className="text-xs uppercase tracking-[0.18em] font-semibold text-garnet">
                  Explore Top Ranked →
                </Link>
              }
            />
            <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {(data?.mostLovedWeddings || []).map((w) => (
                <Link
                  key={w.id}
                  href={`/wedding-invitations/${w.slug || w.id}`}
                  className="group bg-porcelain border border-sand hover:border-brass rounded-2xl p-3 transition-all"
                >
                  <div className="aspect-[4/3] rounded-xl overflow-hidden bg-stone relative">
                    <img src={w.thumbnail_url} alt={w.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <span className="absolute bottom-2 right-2 bg-obsidian/80 text-porcelain text-[10px] font-mono px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                      <Heart className="w-3 h-3 text-brasslight fill-brasslight" /> {w.downloads_count}
                    </span>
                  </div>
                  <div className="mt-3 px-1">
                    <div className="text-[10px] uppercase tracking-[0.16em] text-brassdeep font-semibold">
                      {w.category_name}
                    </div>
                    <h3 className="font-display text-xl text-obsidian mt-0.5">{w.title}</h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="pt-12 border-t border-sand">
            <SectionHeader
              eyebrow="Curated Momentum"
              title="Trending This"
              accent="Week"
              action={
                <Link href="/templates" className="text-xs uppercase tracking-[0.18em] font-semibold text-garnet">
                  All Trending →
                </Link>
              }
            />
            <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {(data?.trendingDesigns || []).map((item) => (
                <Link
                  key={item.id}
                  href={templateHref(item)}
                  className="group bg-porcelain border border-sand hover:border-brass rounded-2xl p-4 flex items-center gap-4 transition-all"
                >
                  <img
                    src={item.thumbnail_url}
                    alt={item.title}
                    className="w-20 h-20 rounded-xl object-cover shrink-0 border border-sand"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-[10px] uppercase tracking-[0.18em] text-brassdeep font-semibold">
                      {item.category_name || item.kind.replace('_', ' ')}
                    </div>
                    <h3 className="font-display text-xl text-obsidian truncate mt-0.5">{item.title}</h3>
                    <div className="text-[11px] font-mono text-inksubtle mt-1">
                      {item.aspect_ratio} · {item.views_count} views
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-inksubtle group-hover:text-garnet shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ==================== 7. POPULAR WEDDING CATEGORIES ==================== */}
      <section className="py-16 sm:py-20 bg-porcelain border-b border-sand">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8">
          <SectionHeader
            eyebrow="Traditions & Ceremonies"
            title="Popular Wedding"
            accent="Categories"
            description="Every ceremony from Roka and Haldi mornings to Sangeet galas and Royal Palace Pheras."
          />

          <div className="mt-9 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {(data?.weddingCategories || []).map((c) => (
              <Link
                key={c.id}
                href={`/wedding-invitations?category=${encodeURIComponent(c.name)}`}
                className="bg-alabaster border border-sand hover:border-garnet rounded-2xl p-5 flex items-center justify-between gap-3 transition-all group"
              >
                <div>
                  <h3 className="font-display text-xl text-obsidian group-hover:text-garnet transition-colors">
                    {c.name}
                  </h3>
                  <span className="text-[11px] font-mono text-inksubtle">
                    {c.template_count} template{Number(c.template_count) === 1 ? '' : 's'}
                  </span>
                </div>
                <ArrowRight className="w-4 h-4 text-brassdeep shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== 8. PREMIUM GRAPHIC GALLERY ==================== */}
      <section className="py-16 sm:py-22 bg-alabaster border-b border-sand">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8">
          <SectionHeader
            eyebrow="Dynamic Admin Archive"
            title="Premium Graphic"
            accent="Gallery"
            description="Original visual works published by the AUREL studio curators — click any plate for full dimensions, specifications, and editing."
            action={
              <Link
                href="/gallery"
                className="inline-flex items-center gap-2 bg-obsidian text-porcelain px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.18em] font-semibold"
              >
                <span>Open Full Gallery</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            }
          />

          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {(data?.galleryPreview || []).map((g) => (
              <Link
                key={g.id}
                href={`/gallery/${g.slug}`}
                className="group bg-porcelain border border-sand hover:border-brass rounded-2xl overflow-hidden transition-all"
              >
                <div className="aspect-[4/3] overflow-hidden bg-stone">
                  <img
                    src={g.image_url}
                    alt={g.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-brassdeep font-semibold">
                    <span>{g.category}</span>
                    <span className="font-mono text-inksubtle">{g.dimensions}</span>
                  </div>
                  <h3 className="font-display text-2xl text-obsidian mt-1">{g.title}</h3>
                  <p className="text-xs text-inkmuted mt-1.5 line-clamp-2">{g.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== 9. HOW IT WORKS ==================== */}
      <section className="py-16 sm:py-20 bg-porcelain border-b border-sand">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8">
          <SectionHeader
            eyebrow="Seamless Workflow"
            title="How AUREL"
            accent="Works"
            align="center"
          />
          <div className="mt-12 grid md:grid-cols-3 gap-6">
            {[
              {
                num: '01',
                icon: Layers,
                title: 'Choose Your Design',
                desc: 'Select a wedding video invitation across 18 traditions or an editorial graphic design from our dynamic catalog.',
              },
              {
                num: '02',
                icon: Sliders,
                title: 'Personalize Live',
                desc: 'Update bride & groom names, ceremony timings, parents’ blessings, venue coordinates, typography, and music live.',
              },
              {
                num: '03',
                icon: CheckCircle2,
                title: 'Render & Download',
                desc: 'Save to your MySQL cloud account, request approval or unlock premium access cleanly, and queue protected MP4 or print exports.',
              },
            ].map((step) => (
              <Reveal key={step.num} className="bg-alabaster border border-sand rounded-3xl p-8">
                <div className="flex items-center justify-between mb-6">
                  <span className="font-mono text-xs uppercase tracking-[0.22em] text-brassdeep font-semibold">
                    Step {step.num}
                  </span>
                  <div className="w-11 h-11 rounded-2xl bg-stone text-obsidian flex items-center justify-center">
                    <step.icon className="w-5 h-5 text-garnet" />
                  </div>
                </div>
                <h3 className="font-display text-2xl text-obsidian mb-2">{step.title}</h3>
                <p className="text-sm text-inkmuted leading-relaxed">{step.desc}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== 10. RECENTLY ADDED & 11. WHY CHOOSE US ==================== */}
      <section className="py-16 sm:py-22 bg-alabaster border-b border-sand">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8 space-y-16">
          <div>
            <SectionHeader
              eyebrow="Fresh Studio Releases"
              title="Recently Added"
              accent="Designs"
            />
            <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {(data?.recentlyAdded || []).map((r) => (
                <Link
                  key={r.id}
                  href={templateHref(r)}
                  className="bg-porcelain border border-sand hover:border-brass rounded-2xl p-3 flex flex-col justify-between transition-all"
                >
                  <div className="aspect-[4/3] rounded-xl overflow-hidden bg-stone">
                    <img src={r.thumbnail_url} alt={r.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="mt-3 px-1">
                    <div className="text-[10px] uppercase tracking-[0.16em] text-inksubtle font-semibold">
                      {r.category_name || r.kind.replace('_', ' ')}
                    </div>
                    <h3 className="font-display text-lg text-obsidian truncate mt-0.5">{r.title}</h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="pt-12 border-t border-sand grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Award,
                title: 'Editorial Art Direction',
                desc: 'Original typography hierarchies and bespoke illustration frames — never generic template clones.',
              },
              {
                icon: ShieldCheck,
                title: 'RBAC & Server Permissions',
                desc: 'Strict server-side permission control for free, approval-gated, and verified paid downloads.',
              },
              {
                icon: Lock,
                title: 'Private Cloud Projects',
                desc: 'Your customized invitation details and uploaded photos persist safely per user in MySQL.',
              },
              {
                icon: Film,
                title: 'Real Render Queue Architecture',
                desc: 'Transparent status tracking (Queued → Preparing → Rendering → Ready) backed by real FFmpeg pipelines.',
              },
            ].map((pillar) => (
              <div key={pillar.title} className="bg-porcelain border border-sand rounded-2xl p-6">
                <pillar.icon className="w-5 h-5 text-garnet mb-4" />
                <h3 className="font-display text-xl text-obsidian mb-2">{pillar.title}</h3>
                <p className="text-xs text-inkmuted leading-relaxed">{pillar.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== 12. CUSTOMER SHOWCASE & 13. TESTIMONIALS ==================== */}
      <section className="py-16 sm:py-22 bg-porcelain border-b border-sand">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8 space-y-16">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5">
              <span className="text-[11px] uppercase tracking-[0.26em] text-brassdeep font-semibold">
                Customer Showcase
              </span>
              <h2 className="font-display text-4xl sm:text-5xl text-obsidian mt-2 leading-tight">
                Crafted For <em className="italic font-normal text-garnet">Unforgettable</em> Celebrations
              </h2>
              <p className="text-sm text-inkmuted mt-4 leading-relaxed">
                Couples across Jaipur, Udaipur, Mumbai, Delhi, and London customize AUREL motion invitations for Haldi mornings, Sangeet galas, and royal destination weddings.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/wedding-invitations"
                  className="bg-obsidian text-porcelain px-6 py-3 rounded-full text-xs uppercase tracking-[0.18em] font-semibold"
                >
                  Start Customizing
                </Link>
                <Link
                  href="/my-designs"
                  className="bg-alabaster border border-sand text-obsidian px-6 py-3 rounded-full text-xs uppercase tracking-[0.18em] font-semibold"
                >
                  Open My Projects
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-2 gap-4">
              <div className="rounded-2xl overflow-hidden border border-sand aspect-[4/5]">
                <img src="/images/generated/wedding-royal-palace.jpg" alt="Royal Udaipur Showcase" className="w-full h-full object-cover" />
              </div>
              <div className="rounded-2xl overflow-hidden border border-sand aspect-[4/5] mt-6">
                <img src="/images/generated/wedding-sangeet-evening.jpg" alt="Sangeet Gala Showcase" className="w-full h-full object-cover" />
              </div>
            </div>
          </div>

          {/* Testimonials */}
          <div className="pt-12 border-t border-sand">
            <SectionHeader
              eyebrow="Client Reflections"
              title="Trusted By"
              accent="Couples & Studios"
              align="center"
            />
            <div className="mt-10 grid md:grid-cols-3 gap-6">
              {reviews.slice(0, 3).map((r) => (
                <div key={r.id} className="bg-alabaster border border-sand rounded-2xl p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex gap-1 text-brass mb-4">
                      {Array.from({ length: r.rating || 5 }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-brass text-brass" />
                      ))}
                    </div>
                    <p className="text-sm text-ink leading-relaxed italic">&ldquo;{r.comment}&rdquo;</p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-sand">
                    <div className="font-semibold text-sm text-obsidian">{r.full_name}</div>
                    <div className="text-[11px] text-brassdeep">{r.template_title}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ==================== 14. FINAL EDITORIAL CTA ==================== */}
      <section className="py-20 sm:py-24 bg-alabaster">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <Reveal className="bg-porcelain border border-sand rounded-3xl px-6 py-14 sm:px-14 text-center shadow-[0_24px_64px_-32px_rgba(27,22,20,0.16)]">
            <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-brasstint border border-brass/30 text-[10px] uppercase tracking-[0.24em] font-semibold text-brassdeep mb-5">
              <span>Luxury Design Studio · Real MySQL Workspace</span>
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-medium text-obsidian leading-tight">
              Begin Your <em className="italic font-normal text-garnet">Signature Creation</em> Today
            </h2>
            <p className="mt-4 text-inkmuted text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
              Explore admin-curated graphics or personalize a wedding invitation video with your names, ceremony venues, and heirloom details.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link
                href="/wedding-invitations"
                className="inline-flex items-center gap-2 bg-obsidian hover:bg-garnet text-porcelain px-8 py-4 rounded-full text-xs uppercase tracking-[0.2em] font-semibold transition-all"
              >
                <span>Discover Wedding Videos</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/graphics"
                className="inline-flex items-center gap-2 bg-alabaster border border-sand hover:border-brass text-obsidian px-8 py-4 rounded-full text-xs uppercase tracking-[0.2em] font-semibold transition-all"
              >
                <span>Explore Graphics</span>
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
