'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Eye,
  Heart,
  Monitor,
  Search,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import { Suspense, useMemo, useState } from 'react';
import { GRAPHIC_CATEGORIES, type GraphicTemplate } from '@/data/platformData';
import { usePlatformStore } from '@/lib/designStore';
import TemplateCanvasPreview from '@/components/TemplateCanvasPreview';
import { InnerPageHero } from '@/components/ui/EditorialPrimitives';
import { LUXURY_EASE } from '@/components/ui/MotionPrimitives';

function GraphicMarketplaceInner() {
  const searchParams = useSearchParams();
  const initialCat = searchParams.get('category') || 'All';

  const { publishedGraphicTemplates, favoriteIds, toggleFavorite } = usePlatformStore();

  const [category, setCategory] = useState<string>(initialCat);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'popular' | 'newest' | 'az'>('popular');
  const [previewTpl, setPreviewTpl] = useState<GraphicTemplate | null>(null);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');

  const items = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = publishedGraphicTemplates.filter((t) => {
      const catOk = category === 'All' || t.category === category;
      const searchOk =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q));
      return catOk && searchOk;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'newest') return b.createdAt.localeCompare(a.createdAt);
      if (sortBy === 'az') return a.title.localeCompare(b.title);
      return b.popularity - a.popularity;
    });
  }, [publishedGraphicTemplates, category, search, sortBy]);

  return (
    <div className="bg-porcelain text-ink">
      <InnerPageHero
        breadcrumb="Graphic Templates"
        eyebrow="14 Graphic Categories · Live Browser Studio · Free Export"
        title="Graphic Design"
        accent="Marketplace"
        description="Editorial social posts, stories, event posters, invitations, business cards, and brand identity boards — all customizable and exportable as PNG, JPG, or PDF."
        metaLabel="Demo Access"
        metaValue="100% Free Templates"
      />

      <section className="py-12 sm:py-16 bg-alabaster">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          {/* Search + Sort Row */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div className="relative w-full md:w-96">
              <Search className="w-4 h-4 text-inksubtle absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search posters, invites, social ads…"
                aria-label="Search graphic templates"
                className="w-full bg-porcelain border border-sand rounded-full pl-10 pr-9 py-2.5 text-sm text-ink focus:outline-none focus:border-obsidian"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-inksubtle hover:text-obsidian cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs text-inksubtle font-mono">
                {items.length} template{items.length === 1 ? '' : 's'}
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'popular' | 'newest' | 'az')}
                aria-label="Sort templates"
                className="bg-porcelain border border-sand rounded-full px-4 py-2 text-xs font-semibold text-ink cursor-pointer focus:outline-none focus:border-obsidian"
              >
                <option value="popular">Sort: Most Popular</option>
                <option value="newest">Sort: Newest</option>
                <option value="az">Sort: A – Z</option>
              </select>
            </div>
          </div>

          {/* 14 Category Filter Pills */}
          <div className="flex flex-wrap gap-2 pb-8 mb-10 border-b border-sand">
            {(['All', ...GRAPHIC_CATEGORIES] as const).map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-obsidian text-porcelain shadow-sm'
                      : 'bg-porcelain border border-sand text-inkmuted hover:text-obsidian hover:border-brass'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Grid */}
          {items.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {items.map((tpl) => {
                const isFav = favoriteIds.includes(tpl.id);
                return (
                  <article
                    key={tpl.id}
                    className="group bg-porcelain border border-sand rounded-2xl p-4 flex flex-col justify-between hover:-translate-y-1 hover:border-brass/60 transition-all duration-300 shadow-[0_14px_40px_-28px_rgba(18,18,20,0.12)]"
                  >
                    <div>
                      <div className="relative rounded-xl overflow-hidden bg-stone p-4">
                        <Link href={`/templates/graphic/${tpl.id}`} className="block">
                          <div className="aspect-[4/4] flex items-center justify-center">
                            <TemplateCanvasPreview
                              template={tpl}
                              className="max-h-[265px] w-auto mx-auto rounded-lg shadow-md transition-transform duration-500 group-hover:scale-[1.03]"
                            />
                          </div>
                        </Link>

                        <span className="absolute top-3 left-3 bg-alabaster/95 border border-sand text-obsidian text-[10px] uppercase tracking-[0.16em] font-semibold px-2.5 py-1 rounded-full">
                          {tpl.category}
                        </span>

                        <div className="absolute top-3 right-3 flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setPreviewDevice('desktop');
                              setPreviewTpl(tpl);
                            }}
                            aria-label={`Quick preview ${tpl.title}`}
                            className="w-8 h-8 rounded-full bg-alabaster/95 border border-sand text-obsidian hover:border-brass flex items-center justify-center cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleFavorite(tpl.id)}
                            aria-label={isFav ? 'Remove from favorites' : 'Favorite template'}
                            className="w-8 h-8 rounded-full bg-alabaster/95 border border-sand flex items-center justify-center cursor-pointer"
                          >
                            <Heart
                              className={`w-3.5 h-3.5 ${
                                isFav ? 'fill-terracotta text-terracotta' : 'text-inkmuted'
                              }`}
                            />
                          </button>
                        </div>
                      </div>

                      <div className="mt-4 px-1">
                        <div className="flex items-start justify-between gap-2">
                          <Link href={`/templates/graphic/${tpl.id}`}>
                            <h2 className="font-display text-2xl font-medium text-ink group-hover:text-brassdeep transition-colors">
                              {tpl.title}
                            </h2>
                          </Link>
                          <span className="shrink-0 text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-brasstint text-brassdeep border border-brass/30">
                            {tpl.priceLabel}
                          </span>
                        </div>
                        <p className="text-xs text-inkmuted mt-1 line-clamp-2 leading-relaxed">
                          {tpl.description}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-sand flex items-center justify-between gap-3 px-1">
                      <span className="font-mono text-[11px] text-inksubtle">{tpl.aspectLabel}</span>
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/templates/graphic/${tpl.id}`}
                          className="text-[11px] uppercase tracking-[0.16em] font-semibold text-inkmuted hover:text-obsidian px-2 py-1"
                        >
                          Details
                        </Link>
                        <Link
                          href={`/editor?template=${tpl.id}`}
                          className="inline-flex items-center gap-1.5 bg-obsidian hover:bg-charcoal text-porcelain px-4 py-2 rounded-full text-[10px] uppercase tracking-[0.18em] font-semibold transition-colors"
                        >
                          <Sparkles className="w-3 h-3 text-brasslight" />
                          <span>Customize</span>
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="bg-porcelain border border-sand rounded-2xl py-16 px-6 text-center">
              <p className="font-display italic text-3xl text-obsidian mb-2">
                No templates in this view
              </p>
              <p className="text-sm text-inkmuted mb-6">
                Try another category or clear your search query.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategory('All');
                  setSearch('');
                }}
                className="bg-obsidian text-porcelain px-6 py-2.5 rounded-full text-xs uppercase tracking-[0.18em] font-semibold cursor-pointer"
              >
                Show All Graphic Templates
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Quick Preview Modal with Desktop/Mobile Toggle */}
      <AnimatePresence>
        {previewTpl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setPreviewTpl(null);
            }}
            className="fixed inset-0 z-[100] bg-obsidian/70 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={`Preview ${previewTpl.title}`}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25, ease: LUXURY_EASE }}
              className="bg-porcelain border border-sand rounded-3xl max-w-4xl w-full overflow-hidden shadow-2xl"
            >
              <div className="px-6 py-4 bg-alabaster border-b border-sand flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.22em] text-brassdeep font-semibold">
                    {previewTpl.category} · {previewTpl.aspectLabel} · FREE
                  </div>
                  <h3 className="font-display text-2xl font-medium text-ink">
                    {previewTpl.title}
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  <div className="inline-flex bg-stone rounded-full p-1">
                    <button
                      type="button"
                      onClick={() => setPreviewDevice('desktop')}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                        previewDevice === 'desktop'
                          ? 'bg-obsidian text-porcelain'
                          : 'text-inkmuted'
                      }`}
                    >
                      <Monitor className="w-3.5 h-3.5" />
                      <span>Artboard</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewDevice('mobile')}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                        previewDevice === 'mobile'
                          ? 'bg-obsidian text-porcelain'
                          : 'text-inkmuted'
                      }`}
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                      <span>Mobile</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setPreviewTpl(null)}
                    aria-label="Close preview"
                    className="w-9 h-9 rounded-full border border-sand bg-porcelain text-ink flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="p-6 sm:p-10 bg-stone flex items-center justify-center max-h-[65vh] overflow-auto">
                {previewDevice === 'desktop' ? (
                  <div className="w-full max-w-md">
                    <TemplateCanvasPreview
                      template={previewTpl}
                      className="rounded-xl shadow-2xl mx-auto max-h-[54vh] w-auto"
                    />
                  </div>
                ) : (
                  <div className="w-[270px] rounded-[2rem] border-[8px] border-obsidian bg-alabaster p-3 shadow-2xl">
                    <div className="w-16 h-1.5 bg-sand rounded-full mx-auto mb-3" />
                    <TemplateCanvasPreview template={previewTpl} className="rounded-xl" />
                  </div>
                )}
              </div>

              <div className="px-6 py-4 bg-alabaster border-t border-sand flex flex-wrap items-center justify-between gap-3">
                <Link
                  href={`/templates/graphic/${previewTpl.id}`}
                  className="text-xs uppercase tracking-[0.18em] font-semibold text-inkmuted hover:text-obsidian"
                >
                  Open Full Template Page →
                </Link>
                <Link
                  href={`/editor?template=${previewTpl.id}`}
                  className="inline-flex items-center gap-2 bg-obsidian hover:bg-charcoal text-porcelain px-6 py-2.5 rounded-full text-xs uppercase tracking-[0.18em] font-semibold"
                >
                  <span>Customize in Live Studio</span>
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

export default function GraphicTemplatesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-porcelain pt-32 text-center text-sm text-inkmuted">Loading graphic marketplace…</div>}>
      <GraphicMarketplaceInner />
    </Suspense>
  );
}
