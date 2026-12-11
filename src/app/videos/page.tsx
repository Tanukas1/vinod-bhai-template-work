'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Clock, Film, Play, Search, Sparkles, X } from 'lucide-react';
import { Suspense, useEffect, useState } from 'react';
import { InnerPageHero } from '@/components/ui/EditorialPrimitives';

interface VideoRow {
  id: number;
  slug: string;
  title: string;
  kind: 'video' | 'wedding_invitation';
  category_name: string | null;
  aspect_ratio: string;
  resolution_label: string;
  duration_sec: number;
  access_tier: string;
  price_inr: string;
  thumbnail_url: string;
}

interface CatRow {
  id: number;
  name: string;
}

function VideosMarketplaceInner() {
  const sp = useSearchParams();
  const initialCat = sp.get('category') || 'All';
  const initialSearch = sp.get('search') || '';

  const [videos, setVideos] = useState<VideoRow[]>([]);
  const [cats, setCats] = useState<CatRow[]>([]);
  const [kindTab, setKindTab] = useState<'all' | 'wedding_invitation' | 'video'>('all');
  const [category, setCategory] = useState(initialCat);
  const [search, setSearch] = useState(initialSearch);
  const [sort, setSort] = useState('popular');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const fetchAll = async () => {
      setLoading(true);
      const q = new URLSearchParams({ marketplace: '1', sort });
      if (search.trim()) q.set('search', search.trim());
      if (category !== 'All') q.set('category', category);

      const [wedRes, vidRes] = await Promise.all([
        fetch(`/api/templates?kind=wedding_invitation&${q.toString()}`),
        fetch(`/api/templates?kind=video&${q.toString()}`),
      ]);
      const [wedData, vidData] = await Promise.all([wedRes.json(), vidRes.json()]);
      if (!active) return;

      const wedList = wedData.templates || [];
      const vidList = vidData.templates || [];
      setVideos(
        kindTab === 'wedding_invitation'
          ? wedList
          : kindTab === 'video'
          ? vidList
          : [...wedList, ...vidList]
      );
      setCats([...(wedData.categories || []), ...(vidData.categories || [])]);
      setLoading(false);
    };
    void fetchAll();
    return () => {
      active = false;
    };
  }, [kindTab, category, search, sort]);

  return (
    <div className="bg-porcelain text-ink">
      <InnerPageHero
        breadcrumb="Video Invitations"
        eyebrow="Dynamic Motion Archive · Wedding Cinema & Brand Reels"
        title="Video"
        accent="Invitations"
        description="Explore personalized wedding video invitations, Haldi & Sangeet ceremony films, Save the Date reels, and commercial showcase templates."
        metaLabel="Catalog"
        metaValue={`${videos.length} Motion Templates`}
        actions={
          <Link
            href="/wedding-invitations"
            className="inline-flex items-center gap-2 bg-obsidian hover:bg-garnet text-porcelain px-6 py-3 rounded-full text-xs uppercase tracking-[0.18em] font-semibold"
          >
            <Sparkles className="w-3.5 h-3.5 text-brasslight" />
            <span>Wedding Traditions Hub</span>
          </Link>
        }
      />

      <section className="py-12 sm:py-16 bg-obsidian text-porcelain min-h-[55vh]">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {[
                { key: 'all', label: 'All Motion' },
                { key: 'wedding_invitation', label: 'Wedding Invitations' },
                { key: 'video', label: 'Commercial & Reels' },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => {
                    setKindTab(t.key as typeof kindTab);
                    setCategory('All');
                  }}
                  className={`px-4 py-2 rounded-full text-xs uppercase tracking-[0.16em] font-semibold cursor-pointer ${
                    kindTab === t.key
                      ? 'bg-brasslight text-obsidian'
                      : 'bg-graphite border border-white/15 text-porcelain/75'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-porcelain/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search wedding or reel title..."
                  className="w-full bg-graphite border border-white/15 rounded-full pl-10 pr-8 py-2 text-sm text-porcelain focus:outline-none focus:border-brasslight"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-porcelain/50 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="bg-graphite border border-white/15 rounded-full px-4 py-2 text-xs text-porcelain"
              >
                <option value="popular">Popular</option>
                <option value="newest">Latest</option>
                <option value="duration">Shortest First</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCategory('All')}
              className={`px-3.5 py-1.5 rounded-full text-[11px] uppercase tracking-[0.15em] font-semibold cursor-pointer ${
                category === 'All'
                  ? 'bg-porcelain text-obsidian'
                  : 'bg-graphite border border-white/15 text-porcelain/70'
              }`}
            >
              All Categories
            </button>
            {cats.slice(0, 14).map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.name)}
                className={`px-3.5 py-1.5 rounded-full text-[11px] uppercase tracking-[0.15em] font-semibold cursor-pointer ${
                  category === c.name
                    ? 'bg-porcelain text-obsidian'
                    : 'bg-graphite border border-white/15 text-porcelain/70'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="py-16 text-center text-sm text-porcelain/65">Loading motion catalog…</div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {videos.map((v) => (
                <article
                  key={v.id}
                  className="group bg-graphite border border-white/10 hover:border-brasslight/60 rounded-2xl overflow-hidden flex flex-col justify-between transition-all"
                >
                  <Link
                    href={
                      v.kind === 'wedding_invitation'
                        ? `/wedding-invitations/${v.slug || v.id}`
                        : `/video-editor?template=${v.id}`
                    }
                    className="relative aspect-[3/4] overflow-hidden bg-charcoal block"
                  >
                    <img
                      src={v.thumbnail_url}
                      alt={v.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-transparent to-obsidian/30" />
                    <span className="absolute top-3 left-3 bg-obsidian/85 text-brasslight text-[10px] uppercase tracking-[0.14em] px-2.5 py-1 rounded-full">
                      {v.access_tier.replace('_', ' ')}
                    </span>
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-obsidian/80 text-porcelain font-mono text-[10px] inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 text-brasslight" /> {v.duration_sec}s
                    </span>
                    <span className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="w-12 h-12 rounded-full bg-porcelain/95 text-obsidian flex items-center justify-center">
                        <Play className="w-5 h-5 fill-obsidian ml-0.5" />
                      </span>
                    </span>
                  </Link>

                  <div className="p-4 flex flex-col justify-between flex-1">
                    <div>
                      <div className="text-[10px] uppercase tracking-[0.16em] text-brasslight font-semibold">
                        {v.category_name || v.kind} · {v.aspect_ratio}
                      </div>
                      <h2 className="font-display text-2xl mt-1">{v.title}</h2>
                    </div>
                    <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
                      <span className="font-mono text-[11px] text-porcelain/55">{v.resolution_label}</span>
                      <Link
                        href={
                          v.kind === 'wedding_invitation'
                            ? `/wedding-invitations/${v.id}/customize`
                            : `/video-editor?template=${v.id}`
                        }
                        className="inline-flex items-center gap-1.5 bg-brasslight text-obsidian px-4 py-1.5 rounded-full text-[10px] uppercase tracking-[0.16em] font-semibold"
                      >
                        <Film className="w-3 h-3" />
                        <span>Customize</span>
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default function VideosMarketplacePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-obsidian" />}>
      <VideosMarketplaceInner />
    </Suspense>
  );
}
