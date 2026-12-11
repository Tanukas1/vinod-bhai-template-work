'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, Clock, Heart, Play, Search, X } from 'lucide-react';
import { Suspense, useMemo, useState } from 'react';
import { VIDEO_CATEGORIES } from '@/data/platformData';
import { usePlatformStore } from '@/lib/designStore';
import { InnerPageHero } from '@/components/ui/EditorialPrimitives';

function VideoMarketplaceInner() {
  const searchParams = useSearchParams();
  const initialCat = searchParams.get('category') || 'All';

  const { publishedVideoTemplates, favoriteIds, toggleFavorite } = usePlatformStore();

  const [category, setCategory] = useState<string>(initialCat);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'popular' | 'duration' | 'newest'>('popular');

  const items = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = publishedVideoTemplates.filter((v) => {
      const catOk = category === 'All' || v.category === category;
      const searchOk =
        !q ||
        v.title.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q) ||
        v.description.toLowerCase().includes(q) ||
        v.tags.some((t) => t.toLowerCase().includes(q));
      return catOk && searchOk;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'duration') return a.durationSec - b.durationSec;
      if (sortBy === 'newest') return b.createdAt.localeCompare(a.createdAt);
      return b.popularity - a.popularity;
    });
  }, [publishedVideoTemplates, category, search, sortBy]);

  return (
    <div className="bg-porcelain text-ink">
      <InnerPageHero
        breadcrumb="Video Templates"
        eyebrow="8 Motion Categories · Interactive Scene Studio · Free Demo"
        title="Video & Motion"
        accent="Marketplace"
        description="Cinematic Reels, commercial ads, YouTube intros, and product showcase films ready to customize in our browser video timeline workspace."
        metaLabel="Motion Suite"
        metaValue="9:16 · 16:9 · 1:1"
      />

      <section className="py-12 sm:py-16 bg-obsidian text-porcelain">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          {/* Search + Sort */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div className="relative w-full md:w-96">
              <Search className="w-4 h-4 text-porcelain/50 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search reels, intros, product videos…"
                aria-label="Search video templates"
                className="w-full bg-graphite border border-white/15 rounded-full pl-10 pr-9 py-2.5 text-sm text-porcelain placeholder:text-porcelain/45 focus:outline-none focus:border-brasslight"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-porcelain/50 hover:text-porcelain cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs text-porcelain/55 font-mono">
                {items.length} video template{items.length === 1 ? '' : 's'}
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'popular' | 'duration' | 'newest')}
                aria-label="Sort video templates"
                className="bg-graphite border border-white/15 rounded-full px-4 py-2 text-xs font-semibold text-porcelain cursor-pointer focus:outline-none focus:border-brasslight"
              >
                <option value="popular">Sort: Most Popular</option>
                <option value="duration">Sort: Shortest Duration</option>
                <option value="newest">Sort: Newest</option>
              </select>
            </div>
          </div>

          {/* 8 Video Category Pills */}
          <div className="flex flex-wrap gap-2 pb-8 mb-10 border-b border-white/10">
            {(['All', ...VIDEO_CATEGORIES] as const).map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-brasslight text-obsidian'
                      : 'bg-graphite border border-white/15 text-porcelain/75 hover:text-porcelain hover:border-brasslight/60'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {items.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {items.map((v) => {
                const isFav = favoriteIds.includes(v.id);
                return (
                  <article
                    key={v.id}
                    className="group bg-graphite border border-white/10 rounded-2xl overflow-hidden flex flex-col justify-between hover:-translate-y-1 hover:border-brasslight/50 transition-all duration-300"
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
                          <div className="absolute inset-0 bg-gradient-to-t from-obsidian/90 via-obsidian/20 to-transparent" />

                          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-porcelain/95 text-obsidian flex items-center justify-center group-hover:scale-110 transition-transform shadow-xl">
                            <Play className="w-4 h-4 fill-obsidian ml-0.5" />
                          </div>
                        </Link>

                        <div className="absolute top-3 left-3 flex items-center gap-1.5">
                          <span className="bg-obsidian/80 backdrop-blur-sm border border-white/15 text-porcelain text-[10px] font-mono px-2.5 py-1 rounded-full">
                            {v.aspectRatio}
                          </span>
                          <span className="bg-obsidian/80 backdrop-blur-sm border border-white/15 text-brasslight text-[10px] font-mono px-2.5 py-1 rounded-full inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {v.durationSec}s
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleFavorite(v.id)}
                          aria-label={isFav ? 'Remove from favorites' : 'Favorite template'}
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
                          <Link href={`/templates/video/${v.id}`}>
                            <h2 className="font-display text-xl text-porcelain font-medium mt-0.5 hover:text-brasslight transition-colors">
                              {v.title}
                            </h2>
                          </Link>
                        </div>
                      </div>

                      <div className="p-4">
                        <p className="text-xs text-porcelain/70 leading-relaxed line-clamp-2">
                          {v.description}
                        </p>
                        <div className="mt-3 flex items-center justify-between text-[10px] font-mono text-porcelain/50">
                          <span>{v.scenes.length} Scenes · {v.fps} FPS</span>
                          <span className="text-brasslight font-semibold">FREE</span>
                        </div>
                      </div>
                    </div>

                    <div className="px-4 pb-4 flex items-center justify-between gap-2">
                      <Link
                        href={`/templates/video/${v.id}`}
                        className="text-[11px] uppercase tracking-[0.16em] text-porcelain/75 hover:text-porcelain font-semibold"
                      >
                        Preview
                      </Link>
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
          ) : (
            <div className="bg-graphite border border-white/10 rounded-2xl py-16 px-6 text-center">
              <p className="font-display italic text-3xl text-porcelain mb-2">
                No video templates matched
              </p>
              <p className="text-sm text-porcelain/60 mb-6">
                Reset filters to view all 8 motion categories.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategory('All');
                  setSearch('');
                }}
                className="bg-brasslight text-obsidian px-6 py-2.5 rounded-full text-xs uppercase tracking-[0.18em] font-semibold cursor-pointer"
              >
                Show All Video Templates
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default function VideoTemplatesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-obsidian pt-32 text-center text-sm text-porcelain/70">Loading video marketplace…</div>}>
      <VideoMarketplaceInner />
    </Suspense>
  );
}
