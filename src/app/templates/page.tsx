'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Film, Heart, Palette, Play, Search, Sparkles, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { usePlatformStore } from '@/lib/designStore';
import TemplateCanvasPreview from '@/components/TemplateCanvasPreview';
import { InnerPageHero } from '@/components/ui/EditorialPrimitives';
import { LUXURY_EASE } from '@/components/ui/MotionPrimitives';

export default function TemplatesHubPage() {
  const {
    publishedGraphicTemplates,
    publishedVideoTemplates,
    collections,
    favoriteIds,
    toggleFavorite,
  } = usePlatformStore();

  const [typeFilter, setTypeFilter] = useState<'all' | 'graphic' | 'video'>('all');
  const [collectionFilter, setCollectionFilter] = useState<string>('All');
  const [search, setSearch] = useState('');

  const filteredGraphic = useMemo(() => {
    if (typeFilter === 'video') return [];
    const q = search.trim().toLowerCase();
    return publishedGraphicTemplates.filter((t) => {
      const matchCol = collectionFilter === 'All' || t.collection === collectionFilter;
      const matchSearch =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q));
      return matchCol && matchSearch;
    });
  }, [publishedGraphicTemplates, typeFilter, collectionFilter, search]);

  const filteredVideo = useMemo(() => {
    if (typeFilter === 'graphic') return [];
    const q = search.trim().toLowerCase();
    return publishedVideoTemplates.filter((t) => {
      const matchCol = collectionFilter === 'All' || t.collection === collectionFilter;
      const matchSearch =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q));
      return matchCol && matchSearch;
    });
  }, [publishedVideoTemplates, typeFilter, collectionFilter, search]);

  return (
    <div className="bg-porcelain text-ink">
      <InnerPageHero
        breadcrumb="Templates"
        eyebrow="All Demo Templates Free · Instant Studio Access"
        title="Creative"
        accent="Marketplace"
        description="Explore editorial graphic templates and rhythmic video templates engineered for effortless live customization."
        metaLabel="Catalog"
        metaValue={`${publishedGraphicTemplates.length + publishedVideoTemplates.length} Free Templates`}
        actions={
          <>
            <Link
              href="/templates/graphic"
              className="inline-flex items-center gap-2 bg-obsidian hover:bg-charcoal text-porcelain px-6 py-3 rounded-full text-xs uppercase tracking-[0.18em] font-semibold transition-colors"
            >
              <Palette className="w-3.5 h-3.5 text-brasslight" />
              <span>Graphic Templates ({publishedGraphicTemplates.length})</span>
            </Link>
            <Link
              href="/templates/video"
              className="inline-flex items-center gap-2 bg-alabaster border border-sand hover:border-brass text-obsidian px-6 py-3 rounded-full text-xs uppercase tracking-[0.18em] font-semibold transition-colors"
            >
              <Film className="w-3.5 h-3.5 text-brassdeep" />
              <span>Video Templates ({publishedVideoTemplates.length})</span>
            </Link>
          </>
        }
      />

      <section className="py-14 sm:py-20 bg-alabaster">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          {/* Controls */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-8 border-b border-sand">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { key: 'all', label: 'All Formats' },
                  { key: 'graphic', label: 'Graphic Design' },
                  { key: 'video', label: 'Video & Reels' },
                ] as const
              ).map((tab) => {
                const active = typeFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setTypeFilter(tab.key)}
                    className={`relative px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.18em] font-semibold cursor-pointer transition-colors ${
                      active
                        ? 'text-porcelain'
                        : 'bg-porcelain border border-sand text-inkmuted hover:text-obsidian'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="hub-type-tab"
                        transition={{ duration: 0.3, ease: LUXURY_EASE }}
                        className="absolute inset-0 rounded-full bg-obsidian"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}

              <select
                value={collectionFilter}
                onChange={(e) => setCollectionFilter(e.target.value)}
                aria-label="Filter by collection"
                className="bg-porcelain border border-sand rounded-full px-4 py-2.5 text-xs font-semibold text-ink cursor-pointer focus:outline-none focus:border-brass"
              >
                <option value="All">All Collections</option>
                {collections.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative w-full lg:w-80">
              <Search className="w-4 h-4 text-inksubtle absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search templates, categories, tags…"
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
          </div>

          {/* Graphic Results */}
          {filteredGraphic.length > 0 && (
            <div className="mt-12">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-3xl font-medium text-obsidian">
                  Graphic <em className="italic font-normal text-brassdeep">Templates</em>
                </h2>
                <Link
                  href="/templates/graphic"
                  className="text-xs uppercase tracking-[0.18em] font-semibold text-brassdeep hover:text-obsidian inline-flex items-center gap-1.5"
                >
                  <span>Full Graphic Catalog</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7">
                {filteredGraphic.map((tpl) => {
                  const isFav = favoriteIds.includes(tpl.id);
                  return (
                    <article
                      key={tpl.id}
                      className="group bg-porcelain border border-sand rounded-2xl p-4 flex flex-col justify-between hover:-translate-y-1 hover:border-brass/60 transition-all duration-300"
                    >
                      <div>
                        <div className="relative rounded-xl overflow-hidden bg-stone p-4">
                          <Link href={`/templates/graphic/${tpl.id}`} className="block">
                            <TemplateCanvasPreview
                              template={tpl}
                              className="max-h-[250px] w-auto mx-auto rounded-lg shadow-md transition-transform duration-500 group-hover:scale-[1.03]"
                            />
                          </Link>
                          <span className="absolute top-3 left-3 bg-alabaster/95 border border-sand text-obsidian text-[10px] uppercase tracking-[0.16em] font-semibold px-2.5 py-1 rounded-full">
                            {tpl.category}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleFavorite(tpl.id)}
                            aria-label={isFav ? 'Remove from favorites' : 'Save to favorites'}
                            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-alabaster/95 border border-sand flex items-center justify-center cursor-pointer"
                          >
                            <Heart
                              className={`w-3.5 h-3.5 ${
                                isFav ? 'fill-terracotta text-terracotta' : 'text-inkmuted'
                              }`}
                            />
                          </button>
                        </div>

                        <div className="mt-4 px-1">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="font-display text-2xl font-medium text-ink">
                              {tpl.title}
                            </h3>
                            <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-brasstint text-brassdeep border border-brass/30">
                              FREE
                            </span>
                          </div>
                          <p className="text-xs text-inkmuted mt-1 line-clamp-2">
                            {tpl.description}
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 pt-4 border-t border-sand flex items-center justify-between gap-2 px-1">
                        <Link
                          href={`/templates/graphic/${tpl.id}`}
                          className="text-xs uppercase tracking-[0.16em] font-semibold text-inkmuted hover:text-obsidian"
                        >
                          Preview
                        </Link>
                        <Link
                          href={`/editor?template=${tpl.id}`}
                          className="inline-flex items-center gap-1.5 bg-obsidian hover:bg-charcoal text-porcelain px-4 py-2 rounded-full text-[10px] uppercase tracking-[0.18em] font-semibold"
                        >
                          <Sparkles className="w-3 h-3 text-brasslight" />
                          <span>Customize</span>
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {/* Video Results */}
          {filteredVideo.length > 0 && (
            <div className="mt-16">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-3xl font-medium text-obsidian">
                  Video <em className="italic font-normal text-brassdeep">Templates</em>
                </h2>
                <Link
                  href="/templates/video"
                  className="text-xs uppercase tracking-[0.18em] font-semibold text-brassdeep hover:text-obsidian inline-flex items-center gap-1.5"
                >
                  <span>Full Video Catalog</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {filteredVideo.map((v) => {
                  const isFav = favoriteIds.includes(v.id);
                  return (
                    <article
                      key={v.id}
                      className="group bg-obsidian text-porcelain rounded-2xl overflow-hidden border border-white/10 flex flex-col justify-between hover:-translate-y-1 transition-all duration-300"
                    >
                      <div>
                        <div className="relative aspect-[4/5] overflow-hidden bg-charcoal">
                          <Link href={`/templates/video/${v.id}`} className="block w-full h-full">
                            <img
                              src={v.thumbnail}
                              alt={v.title}
                              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                              loading="lazy"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-obsidian/20 to-transparent" />
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-porcelain/95 text-obsidian flex items-center justify-center shadow-lg">
                              <Play className="w-4 h-4 fill-obsidian ml-0.5" />
                            </div>
                          </Link>

                          <span className="absolute top-3 left-3 bg-obsidian/80 border border-white/15 text-porcelain text-[10px] font-mono px-2.5 py-1 rounded-full">
                            {v.aspectRatio} · {v.durationSec}s
                          </span>

                          <button
                            type="button"
                            onClick={() => toggleFavorite(v.id)}
                            aria-label={isFav ? 'Remove from favorites' : 'Save to favorites'}
                            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-obsidian/80 border border-white/15 flex items-center justify-center cursor-pointer"
                          >
                            <Heart
                              className={`w-3.5 h-3.5 ${
                                isFav ? 'fill-brasslight text-brasslight' : 'text-porcelain/70'
                              }`}
                            />
                          </button>

                          <div className="absolute bottom-3 left-4 right-4">
                            <div className="text-[10px] uppercase tracking-[0.2em] text-brasslight font-semibold">
                              {v.category}
                            </div>
                            <h3 className="font-display text-xl text-porcelain font-medium mt-0.5">
                              {v.title}
                            </h3>
                          </div>
                        </div>

                        <p className="p-4 text-xs text-porcelain/70 leading-relaxed">
                          {v.description}
                        </p>
                      </div>

                      <div className="px-4 pb-4 flex items-center justify-between gap-2">
                        <span className="text-[10px] font-mono text-brasslight font-semibold">
                          FREE
                        </span>
                        <Link
                          href={`/video-editor?template=${v.id}`}
                          className="inline-flex items-center gap-1.5 bg-brasslight hover:bg-porcelain text-obsidian px-4 py-2 rounded-full text-[10px] uppercase tracking-[0.18em] font-semibold transition-colors"
                        >
                          <span>Customize</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {filteredGraphic.length === 0 && filteredVideo.length === 0 && (
            <div className="mt-12 bg-porcelain border border-sand rounded-2xl py-16 px-6 text-center">
              <p className="font-display italic text-3xl text-obsidian mb-2">
                No templates matched your filters
              </p>
              <p className="text-sm text-inkmuted mb-6">
                Reset search or switch categories to explore our full free library.
              </p>
              <button
                type="button"
                onClick={() => {
                  setTypeFilter('all');
                  setCollectionFilter('All');
                  setSearch('');
                }}
                className="bg-obsidian text-porcelain px-6 py-2.5 rounded-full text-xs uppercase tracking-[0.18em] font-semibold cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
