'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, Heart, Palette, Search, Sparkles, X } from 'lucide-react';
import { Suspense, useEffect, useState } from 'react';
import { InnerPageHero } from '@/components/ui/EditorialPrimitives';

interface GraphicItem {
  id: number;
  slug: string;
  title: string;
  category_name: string | null;
  description: string;
  aspect_ratio: string;
  resolution_label: string;
  access_tier: string;
  price_inr: string;
  thumbnail_url: string;
  views_count: number;
  downloads_count: number;
}

interface CatItem {
  id: number;
  name: string;
}

function GraphicsMarketplaceInner() {
  const sp = useSearchParams();
  const initialCat = sp.get('category') || 'All';

  const [templates, setTemplates] = useState<GraphicItem[]>([]);
  const [categories, setCategories] = useState<CatItem[]>([]);
  const [category, setCategory] = useState(initialCat);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('popular');
  const [loading, setLoading] = useState(true);
  const [favMessage, setFavMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ kind: 'graphic', marketplace: '1', sort });
    if (category !== 'All') params.set('category', category);
    if (search.trim()) params.set('search', search.trim());

    fetch(`/api/templates?${params.toString()}`)
      .then((res) => (res.ok ? res.json() : { templates: [], categories: [] }))
      .then((data) => {
        if (!active) return;
        setTemplates(data.templates || []);
        setCategories(data.categories || []);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [category, search, sort]);

  const handleFavorite = async (templateId: number) => {
    const res = await fetch('/api/customer/favorites', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ templateId }),
    });
    if (res.status === 401) {
      setFavMessage('Sign in as a customer to bookmark designs into your Favorites.');
      return;
    }
    const data = await res.json();
    setFavMessage(data.favorited ? 'Added to your Favorites.' : 'Removed from Favorites.');
    setTimeout(() => setFavMessage(null), 2600);
  };

  return (
    <div className="bg-porcelain text-ink">
      <InnerPageHero
        breadcrumb="Graphics"
        eyebrow="14 Graphic Categories · Dynamic MySQL Catalog"
        title="Graphics"
        accent="Marketplace"
        description="Editorial Instagram posts, stories, social ads, event posters, stationery, brochures, and identity boards published live from our studio."
        metaLabel="Catalog Count"
        metaValue={`${templates.length} Published Designs`}
        actions={
          <Link
            href="/editor"
            className="inline-flex items-center gap-2 bg-obsidian hover:bg-garnet text-porcelain px-6 py-3 rounded-full text-xs uppercase tracking-[0.18em] font-semibold transition-colors"
          >
            <Palette className="w-3.5 h-3.5 text-brasslight" />
            <span>Open Live Graphic Studio</span>
          </Link>
        }
      />

      <section className="py-12 sm:py-16 bg-alabaster min-h-[55vh]">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8 space-y-8">
          {favMessage && (
            <div className="rounded-2xl bg-brasstint border border-brass/30 px-4 py-3 text-xs text-obsidian flex items-center justify-between">
              <span>{favMessage}</span>
              <button type="button" onClick={() => setFavMessage(null)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Controls */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative w-full md:w-96">
              <Search className="w-4 h-4 text-inksubtle absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search posters, stationery, stories..."
                className="w-full bg-porcelain border border-sand rounded-full pl-11 pr-9 py-2.5 text-sm focus:outline-none focus:border-obsidian"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-inksubtle cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="bg-porcelain border border-sand rounded-full px-4 py-2.5 text-xs uppercase tracking-[0.14em] font-semibold"
              >
                <option value="popular">Popular First</option>
                <option value="newest">Latest Added</option>
                <option value="title">Title A–Z</option>
              </select>
            </div>
          </div>

          {/* Categories */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCategory('All')}
              className={`px-4 py-2 rounded-full text-xs uppercase tracking-[0.15em] font-semibold cursor-pointer ${
                category === 'All'
                  ? 'bg-obsidian text-porcelain'
                  : 'bg-porcelain border border-sand text-inkmuted hover:text-obsidian'
              }`}
            >
              All ({templates.length})
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.name)}
                className={`px-4 py-2 rounded-full text-xs uppercase tracking-[0.15em] font-semibold cursor-pointer ${
                  category === c.name
                    ? 'bg-obsidian text-porcelain'
                    : 'bg-porcelain border border-sand text-inkmuted hover:text-obsidian'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>

          {/* Grid */}
          {loading ? (
            <div className="py-16 text-center text-sm text-inkmuted">Loading graphics marketplace…</div>
          ) : templates.length === 0 ? (
            <div className="bg-porcelain border border-sand rounded-3xl py-16 px-6 text-center">
              <p className="text-sm text-inkmuted">No graphics matched this filter.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {templates.map((t) => (
                <article
                  key={t.id}
                  className="group bg-porcelain border border-sand hover:border-brass rounded-2xl p-3.5 flex flex-col justify-between transition-all"
                >
                  <div>
                    <div className="relative aspect-[4/5] rounded-xl overflow-hidden bg-stone">
                      <Link href={`/graphics/${t.slug || t.id}`} className="block w-full h-full">
                        <img
                          src={t.thumbnail_url}
                          alt={t.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleFavorite(t.id)}
                        aria-label="Favorite design"
                        className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-alabaster/95 border border-sand flex items-center justify-center cursor-pointer"
                      >
                        <Heart className="w-3.5 h-3.5 text-garnet" />
                      </button>
                      <span className="absolute top-2.5 left-2.5 bg-obsidian/85 text-porcelain text-[10px] uppercase tracking-[0.14em] px-2.5 py-1 rounded-full">
                        {t.access_tier.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="mt-3.5 px-1">
                      <div className="text-[10px] uppercase tracking-[0.16em] text-brassdeep font-semibold">
                        {t.category_name || 'Editorial'} · {t.resolution_label}
                      </div>
                      <h2 className="font-display text-xl text-obsidian mt-0.5 line-clamp-1">
                        {t.title}
                      </h2>
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-sand flex items-center justify-between gap-2 px-1">
                    <Link
                      href={`/graphics/${t.slug || t.id}`}
                      className="text-[11px] uppercase tracking-[0.16em] font-semibold text-ink hover:text-garnet"
                    >
                      Details
                    </Link>
                    <Link
                      href={`/editor?template=${t.id}`}
                      className="inline-flex items-center gap-1.5 bg-obsidian hover:bg-garnet text-porcelain px-4 py-1.5 rounded-full text-[10px] uppercase tracking-[0.16em] font-semibold"
                    >
                      <Sparkles className="w-3 h-3 text-brasslight" />
                      <span>Customize</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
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

export default function GraphicsMarketplacePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-porcelain" />}>
      <GraphicsMarketplaceInner />
    </Suspense>
  );
}
