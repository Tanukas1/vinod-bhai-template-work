'use client';

import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Expand,
  Heart,
  Search,
  Share2,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { LUXURY_EASE } from '@/components/ui/MotionPrimitives';

export interface DynamicGalleryItem {
  id: number;
  slug: string;
  title: string;
  category: string;
  description: string;
  dimensions: string;
  tags_json: string[] | string | null;
  image_url: string;
  template_id: number | null;
  template_slug: string | null;
  is_featured: number;
  views_count: number;
  likes_count: number;
  created_at: string;
}

interface CatCount {
  category: string;
  cnt: number;
}

function parseTags(raw: string[] | string | null): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function GalleryClient() {
  const [items, setItems] = useState<DynamicGalleryItem[]>([]);
  const [categories, setCategories] = useState<CatCount[]>([]);
  const [activeCat, setActiveCat] = useState('All');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<'featured' | 'latest' | 'popular'>('featured');
  const [loading, setLoading] = useState(true);
  const [lightboxItem, setLightboxItem] = useState<DynamicGalleryItem | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const sp = new URLSearchParams({ sort });
    if (activeCat !== 'All') sp.set('category', activeCat);
    if (search.trim()) sp.set('search', search.trim());

    fetch(`/api/gallery?${sp.toString()}`)
      .then((res) => (res.ok ? res.json() : { items: [], categories: [] }))
      .then((data) => {
        if (!active) return;
        setItems(data.items || []);
        setCategories(data.categories || []);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [activeCat, search, sort]);

  const handleShare = async (slug: string) => {
    const url = `${window.location.origin}/gallery/${slug}`;
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(url);
      setToast('Gallery link copied.');
      setTimeout(() => setToast(null), 2200);
    }
  };

  const handleFavorite = async (item: DynamicGalleryItem) => {
    if (!item.template_id) {
      setToast('Open this artwork details page to bookmark or explore related templates.');
      setTimeout(() => setToast(null), 2500);
      return;
    }
    const res = await fetch('/api/customer/favorites', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ templateId: item.template_id }),
    });
    if (res.status === 401) {
      setToast('Sign in to bookmark items into your Favorites.');
    } else {
      const data = await res.json();
      setToast(data.favorited ? 'Added to Favorites.' : 'Removed from Favorites.');
    }
    setTimeout(() => setToast(null), 2500);
  };

  return (
    <section className="py-14 sm:py-20 bg-alabaster min-h-[55vh]">
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 space-y-8">
        {toast && (
          <div className="rounded-2xl bg-brasstint border border-brass/30 px-4 py-3 text-xs text-obsidian flex items-center justify-between">
            <span>{toast}</span>
            <button type="button" onClick={() => setToast(null)} className="cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Filter Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 text-inksubtle absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search posters, stationery, bridal invitations..."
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

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as 'featured' | 'latest' | 'popular')}
            className="bg-porcelain border border-sand rounded-full px-4 py-2.5 text-xs uppercase tracking-[0.14em] font-semibold"
          >
            <option value="featured">Featured Order</option>
            <option value="latest">Latest Uploads</option>
            <option value="popular">Most Viewed</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveCat('All')}
            className={`px-4 py-2 rounded-full text-xs uppercase tracking-[0.16em] font-semibold cursor-pointer ${
              activeCat === 'All'
                ? 'bg-obsidian text-porcelain'
                : 'bg-porcelain border border-sand text-inkmuted hover:text-obsidian'
            }`}
          >
            All Plates
          </button>
          {categories.map((c) => (
            <button
              key={c.category}
              type="button"
              onClick={() => setActiveCat(c.category)}
              className={`px-4 py-2 rounded-full text-xs uppercase tracking-[0.16em] font-semibold cursor-pointer ${
                activeCat === c.category
                  ? 'bg-obsidian text-porcelain'
                  : 'bg-porcelain border border-sand text-inkmuted hover:text-obsidian'
              }`}
            >
              {c.category} ({c.cnt})
            </button>
          ))}
        </div>

        {/* Editorial Grid */}
        {loading ? (
          <div className="py-16 text-center text-sm text-inkmuted">Loading curated gallery archive…</div>
        ) : items.length === 0 ? (
          <div className="bg-porcelain border border-sand rounded-3xl py-20 px-6 text-center">
            <p className="text-sm text-inkmuted">No gallery plates match your current selection.</p>
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
            {items.map((item) => {
              const tags = parseTags(item.tags_json);
              return (
                <article
                  key={item.id}
                  className="break-inside-avoid bg-porcelain border border-sand hover:border-brass rounded-2xl overflow-hidden transition-all"
                >
                  <div className="relative group overflow-hidden bg-stone">
                    <Link href={`/gallery/${item.slug}`}>
                      <img
                        src={item.image_url}
                        alt={item.title}
                        className="w-full h-auto object-cover group-hover:scale-[1.03] transition-transform duration-700"
                      />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setLightboxItem(item)}
                      aria-label={`Zoom ${item.title}`}
                      className="absolute top-3 right-3 w-9 h-9 rounded-full bg-alabaster/95 border border-sand text-obsidian flex items-center justify-center opacity-90 hover:opacity-100 cursor-pointer"
                    >
                      <Expand className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="p-5 space-y-3">
                    <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-brassdeep font-semibold">
                      <span>{item.category}</span>
                      <span className="font-mono text-inksubtle">{item.dimensions}</span>
                    </div>
                    <h2 className="font-display text-2xl text-obsidian leading-snug">
                      <Link href={`/gallery/${item.slug}`} className="hover:text-garnet transition-colors">
                        {item.title}
                      </Link>
                    </h2>
                    <p className="text-xs text-inkmuted leading-relaxed line-clamp-2">{item.description}</p>
                    {tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {tags.slice(0, 3).map((tag) => (
                          <span key={tag} className="px-2.5 py-0.5 rounded-full bg-alabaster border border-sand text-[10px] text-inkmuted">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="pt-3 border-t border-sand flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleFavorite(item)}
                          aria-label="Favorite"
                          className="p-2 rounded-full border border-sand bg-alabaster hover:border-garnet cursor-pointer"
                        >
                          <Heart className="w-3.5 h-3.5 text-garnet" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleShare(item.slug)}
                          aria-label="Share"
                          className="p-2 rounded-full border border-sand bg-alabaster hover:border-obsidian cursor-pointer"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <Link
                        href={`/gallery/${item.slug}`}
                        className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] font-semibold text-obsidian hover:text-garnet"
                      >
                        <span>View Plate</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: LUXURY_EASE }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setLightboxItem(null);
            }}
            className="fixed inset-0 z-[70] bg-obsidian/85 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div className="bg-porcelain border border-sand rounded-3xl max-w-4xl w-full p-5 sm:p-7 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.2em] text-brassdeep font-semibold">
                    {lightboxItem.category} · {lightboxItem.dimensions}
                  </span>
                  <h3 className="font-display text-2xl text-obsidian">{lightboxItem.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxItem(null)}
                  className="w-9 h-9 rounded-full border border-sand bg-alabaster flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="bg-stone rounded-2xl overflow-hidden flex items-center justify-center max-h-[68vh]">
                <img
                  src={lightboxItem.image_url}
                  alt={lightboxItem.title}
                  className="max-h-[68vh] w-auto object-contain"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-inkmuted max-w-xl">{lightboxItem.description}</p>
                <Link
                  href={`/gallery/${lightboxItem.slug}`}
                  className="bg-obsidian text-porcelain px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.16em] font-semibold"
                >
                  Full Specifications →
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
