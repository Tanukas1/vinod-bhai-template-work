'use client';

import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Clock,
  Flame,
  Heart,
  Lock,
  Pause,
  Play,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { InnerPageHero } from '@/components/ui/EditorialPrimitives';
import { LUXURY_EASE } from '@/components/ui/MotionPrimitives';

interface WeddingTemplateRow {
  id: number;
  slug: string;
  title: string;
  category_name: string | null;
  description: string;
  aspect_ratio: string;
  width: number;
  height: number;
  resolution_label: string;
  duration_sec: number;
  access_tier: 'free' | 'premium' | 'approval_required' | 'unavailable';
  price_inr: string;
  is_featured: number;
  is_trending: number;
  thumbnail_url: string;
  views_count: number;
  downloads_count: number;
  created_at: string;
  scenes_json?: string | { headline: string; subline: string; mediaSrc: string; durationSec: number }[];
}

interface CategoryRow {
  id: number;
  slug: string;
  name: string;
}

export default function WeddingInvitationsMarketplacePage() {
  const [templates, setTemplates] = useState<WeddingTemplateRow[]>([]);
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [favIds, setFavIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  const [category, setCategory] = useState('All');
  const [tier, setTier] = useState<'all' | 'free' | 'premium' | 'approval_required'>('all');
  const [trendingOnly, setTrendingOnly] = useState(false);
  const [sort, setSort] = useState<'popular' | 'newest' | 'duration'>('popular');
  const [search, setSearch] = useState('');

  const [previewTpl, setPreviewTpl] = useState<WeddingTemplateRow | null>(null);
  const [previewPlaying, setPreviewPlaying] = useState(true);
  const [previewTick, setPreviewTick] = useState(0);
  const [favNotice, setFavNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const [tplRes, favRes] = await Promise.all([
          fetch('/api/templates?kind=wedding_invitation'),
          fetch('/api/customer/favorites'),
        ]);
        const tplData = await tplRes.json();
        if (active) {
          setTemplates(tplData.templates || []);
          setCategories(tplData.categories || []);
        }
        if (favRes.ok) {
          const favData = await favRes.json();
          if (active) {
            setFavIds((favData.favorites || []).map((f: { template_id: number }) => f.template_id));
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!previewTpl || !previewPlaying) return;
    const t = setInterval(() => {
      setPreviewTick((p) => (p + 1) % 100);
    }, 1500);
    return () => clearInterval(t);
  }, [previewTpl, previewPlaying]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = templates.filter((t) => {
      const catOk = category === 'All' || t.category_name === category;
      const tierOk = tier === 'all' || t.access_tier === tier;
      const trendOk = !trendingOnly || Boolean(t.is_trending);
      const searchOk =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        (t.category_name || '').toLowerCase().includes(q);
      return catOk && tierOk && trendOk && searchOk;
    });

    return [...list].sort((a, b) => {
      if (sort === 'newest') return b.created_at.localeCompare(a.created_at);
      if (sort === 'duration') return a.duration_sec - b.duration_sec;
      return b.views_count + b.downloads_count * 3 - (a.views_count + a.downloads_count * 3);
    });
  }, [templates, category, tier, trendingOnly, sort, search]);

  const handleToggleFav = async (templateId: number) => {
    const res = await fetch('/api/customer/favorites', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ templateId }),
    });
    if (res.status === 401) {
      setFavNotice('Sign in to bookmark favorite wedding invitations.');
      setTimeout(() => setFavNotice(null), 3000);
      return;
    }
    const data = await res.json();
    setFavIds((prev) =>
      data.favorited ? [...prev, templateId] : prev.filter((id) => id !== templateId)
    );
  };

  return (
    <div className="bg-porcelain text-ink">
      <InnerPageHero
        breadcrumb="Wedding Invitations"
        eyebrow="16 Ceremonial Categories · Live Video Customizer"
        title="Wedding Video"
        accent="Invitations"
        description="Royal palaces, sunlit haldi mornings, nikah crescents, and minimalist save-the-dates — customize every detail to match your celebration."
        metaLabel="Live MySQL Catalog"
        metaValue={`${templates.length} Video Invites`}
      />

      <section className="py-12 sm:py-16 bg-obsidian text-porcelain min-h-[65vh]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          {/* Search + Access Filters + Sort */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
            <div className="relative w-full lg:w-96">
              <Search className="w-4 h-4 text-porcelain/50 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Hindu, Royal, Save the Date, Sangeet…"
                className="w-full bg-graphite border border-white/15 rounded-full pl-10 pr-9 py-2.5 text-sm text-porcelain placeholder:text-porcelain/45 focus:outline-none focus:border-brasslight"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-porcelain/50 hover:text-porcelain cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {(
                [
                  { key: 'all', label: 'All Access' },
                  { key: 'free', label: 'Free' },
                  { key: 'approval_required', label: 'Approval' },
                  { key: 'premium', label: 'Premium' },
                ] as const
              ).map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setTier(t.key)}
                  className={`px-3.5 py-2 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                    tier === t.key
                      ? 'bg-brasslight text-obsidian'
                      : 'bg-graphite border border-white/15 text-porcelain/75 hover:text-porcelain'
                  }`}
                >
                  {t.label}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setTrendingOnly((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                  trendingOnly
                    ? 'bg-terracotta text-porcelain'
                    : 'bg-graphite border border-white/15 text-porcelain/75 hover:text-porcelain'
                }`}
              >
                <Flame className="w-3.5 h-3.5" />
                <span>Trending</span>
              </button>

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as 'popular' | 'newest' | 'duration')}
                aria-label="Sort wedding templates"
                className="bg-graphite border border-white/15 rounded-full px-4 py-2 text-xs font-semibold text-porcelain cursor-pointer"
              >
                <option value="popular">Most Popular</option>
                <option value="newest">Recently Added</option>
                <option value="duration">Shortest Duration</option>
              </select>
            </div>
          </div>

          {/* 16 Category Pills */}
          <div className="flex flex-wrap gap-2 pb-8 mb-10 border-b border-white/10">
            <button
              type="button"
              onClick={() => setCategory('All')}
              className={`px-4 py-2 rounded-full text-xs font-semibold cursor-pointer ${
                category === 'All'
                  ? 'bg-porcelain text-obsidian'
                  : 'bg-graphite border border-white/15 text-porcelain/75 hover:text-porcelain'
              }`}
            >
              All Ceremonies ({templates.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.name)}
                className={`px-4 py-2 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                  category === cat.name
                    ? 'bg-porcelain text-obsidian'
                    : 'bg-graphite border border-white/15 text-porcelain/75 hover:text-porcelain'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {favNotice && (
            <div className="mb-6 bg-graphite border border-brasslight/40 rounded-2xl px-5 py-3 text-xs text-brasslight flex items-center justify-between">
              <span>{favNotice}</span>
              <Link href="/login?next=/wedding-invitations" className="underline font-semibold">
                Sign In →
              </Link>
            </div>
          )}

          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="bg-graphite border border-white/10 rounded-2xl aspect-[4/5] animate-pulse"
                />
              ))}
            </div>
          ) : filtered.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {filtered.map((tpl) => {
                const isFav = favIds.includes(tpl.id);
                const badge =
                  tpl.access_tier === 'free'
                    ? { text: 'FREE', cls: 'bg-brasslight text-obsidian' }
                    : tpl.access_tier === 'premium'
                    ? { text: `PREMIUM · ₹${Number(tpl.price_inr).toLocaleString('en-IN')}`, cls: 'bg-garnet text-porcelain border border-white/20' }
                    : { text: 'APPROVAL REQUIRED', cls: 'bg-obsidian/90 text-brasslight border border-brasslight/50' };

                return (
                  <article
                    key={tpl.id}
                    className="group bg-graphite border border-white/10 rounded-2xl overflow-hidden flex flex-col justify-between hover:-translate-y-1 hover:border-brasslight/50 transition-all duration-300"
                  >
                    <div>
                      <div className="relative aspect-[4/5] overflow-hidden bg-charcoal">
                        <Link href={`/wedding-invitations/${tpl.id}`} className="block w-full h-full">
                          <img
                            src={tpl.thumbnail_url}
                            alt={tpl.title}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            loading="lazy"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-obsidian/90 via-obsidian/20 to-transparent" />
                        </Link>

                        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                          <span className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-full inline-flex items-center gap-1 ${badge.cls}`}>
                            {tpl.access_tier === 'premium' && <Lock className="w-2.5 h-2.5" />}
                            {badge.text}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleToggleFav(tpl.id)}
                          aria-label={isFav ? 'Remove favorite' : 'Favorite template'}
                          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-obsidian/80 border border-white/15 flex items-center justify-center cursor-pointer"
                        >
                          <Heart
                            className={`w-3.5 h-3.5 ${
                              isFav ? 'fill-brasslight text-brasslight' : 'text-porcelain/75'
                            }`}
                          />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setPreviewTick(0);
                            setPreviewPlaying(true);
                            setPreviewTpl(tpl);
                          }}
                          aria-label={`Play preview of ${tpl.title}`}
                          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-porcelain/95 text-obsidian flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform cursor-pointer"
                        >
                          <Play className="w-4 h-4 fill-obsidian ml-0.5" />
                        </button>

                        <div className="absolute bottom-3 left-4 right-4">
                          <div className="text-[10px] uppercase tracking-[0.2em] text-brasslight font-semibold truncate">
                            {tpl.category_name || 'Wedding Invitation'}
                          </div>
                          <Link href={`/wedding-invitations/${tpl.id}`}>
                            <h2 className="font-display text-xl font-medium text-porcelain mt-0.5 hover:text-brasslight transition-colors">
                              {tpl.title}
                            </h2>
                          </Link>
                        </div>
                      </div>

                      <div className="p-4">
                        <div className="flex items-center justify-between text-[11px] font-mono text-porcelain/65 mb-2">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3 text-brasslight" />
                            {tpl.duration_sec}s
                          </span>
                          <span>{tpl.aspect_ratio}</span>
                          <span>{tpl.resolution_label}</span>
                        </div>
                        <p className="text-xs text-porcelain/65 line-clamp-2 leading-relaxed">
                          {tpl.description}
                        </p>
                      </div>
                    </div>

                    <div className="px-4 pb-4 flex items-center justify-between gap-2">
                      <Link
                        href={`/wedding-invitations/${tpl.id}`}
                        className="text-[11px] uppercase tracking-[0.16em] font-semibold text-porcelain/75 hover:text-porcelain"
                      >
                        Details
                      </Link>
                      <Link
                        href={`/wedding-invitations/${tpl.id}/customize`}
                        className="inline-flex items-center gap-1.5 bg-brasslight hover:bg-porcelain text-obsidian px-4 py-2 rounded-full text-[10px] uppercase tracking-[0.18em] font-semibold transition-colors"
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>Customize</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="bg-graphite border border-white/10 rounded-3xl py-16 px-6 text-center">
              <p className="font-display italic text-3xl text-porcelain mb-2">
                No wedding invitations matched
              </p>
              <p className="text-sm text-porcelain/65 mb-6">
                Reset filters to view all 16 wedding ceremony categories.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategory('All');
                  setTier('all');
                  setTrendingOnly(false);
                  setSearch('');
                }}
                className="bg-brasslight text-obsidian px-6 py-2.5 rounded-full text-xs uppercase tracking-[0.18em] font-semibold cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Quick Video Preview Modal */}
      <AnimatePresence>
        {previewTpl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setPreviewTpl(null);
            }}
            className="fixed inset-0 z-50 bg-obsidian/85 backdrop-blur-md flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25, ease: LUXURY_EASE }}
              className="bg-graphite border border-white/15 rounded-3xl max-w-md w-full p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.2em] text-brasslight font-semibold">
                    {previewTpl.category_name} · {previewTpl.duration_sec}s
                  </div>
                  <h3 className="font-display text-2xl text-porcelain">{previewTpl.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewTpl(null)}
                  className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div
                className="relative rounded-2xl overflow-hidden bg-charcoal border border-white/10 mx-auto"
                style={{
                  aspectRatio: `${previewTpl.width} / ${previewTpl.height}`,
                  maxHeight: '56vh',
                }}
              >
                <img
                  src={previewTpl.thumbnail_url}
                  alt={previewTpl.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-obsidian/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-6 px-5 text-center">
                  <div className="text-[10px] uppercase tracking-[0.26em] text-brasslight font-semibold mb-1">
                    {previewTick % 2 === 0 ? 'Aanya & Vikram' : 'December 19 · Udaipur'}
                  </div>
                  <div className="font-display italic text-2xl text-porcelain">
                    {previewTick % 2 === 0 ? 'Cordially Invite You' : previewTpl.title}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setPreviewPlaying((p) => !p)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 text-xs font-semibold cursor-pointer"
                >
                  {previewPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{previewPlaying ? 'Pause' : 'Play'}</span>
                </button>

                <Link
                  href={`/wedding-invitations/${previewTpl.id}/customize`}
                  className="inline-flex items-center gap-2 bg-brasslight text-obsidian px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.16em] font-semibold"
                >
                  <span>Customize Now</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
