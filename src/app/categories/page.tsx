'use client';

import Link from 'next/link';
import { ArrowRight, Film, Palette, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { InnerPageHero } from '@/components/ui/EditorialPrimitives';

interface CatRow {
  id: number;
  slug: string;
  name: string;
  kind: 'graphic' | 'video' | 'wedding_invitation';
  description: string | null;
}

export default function CategoriesPage() {
  const [cats, setCats] = useState<CatRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch('/api/templates')
      .then((res) => (res.ok ? res.json() : { categories: [] }))
      .then((data) => {
        if (!active) return;
        setCats(data.categories || []);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const weddingCats = cats.filter((c) => c.kind === 'wedding_invitation');
  const graphicCats = cats.filter((c) => c.kind === 'graphic');
  const videoCats = cats.filter((c) => c.kind === 'video');

  return (
    <div className="bg-porcelain text-ink">
      <InnerPageHero
        breadcrumb="Categories"
        eyebrow="Complete Directory · 40 Curated Disciplines & Ceremonies"
        title="Explore By"
        accent="Category"
        description="Browse every wedding tradition, festive celebration, motion video discipline, and graphic layout format managed dynamically from MySQL."
      />

      <section className="py-14 bg-alabaster">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8 space-y-16">
          {loading ? (
            <div className="py-12 text-center text-sm text-inkmuted">Loading categories…</div>
          ) : (
            <>
              <div>
                <div className="flex items-center gap-2.5 mb-6">
                  <Sparkles className="w-5 h-5 text-garnet" />
                  <h2 className="font-display text-3xl text-obsidian">
                    Wedding Invitation Categories ({weddingCats.length})
                  </h2>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {weddingCats.map((c) => (
                    <Link
                      key={c.id}
                      href={`/wedding-invitations?category=${encodeURIComponent(c.name)}`}
                      className="bg-porcelain border border-sand hover:border-garnet rounded-2xl p-5 flex items-center justify-between gap-3 transition-all group"
                    >
                      <div>
                        <div className="font-display text-xl text-obsidian group-hover:text-garnet">{c.name}</div>
                        <div className="text-xs text-inkmuted mt-0.5">{c.description}</div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-brassdeep shrink-0" />
                    </Link>
                  ))}
                </div>
              </div>

              <div className="pt-10 border-t border-sand">
                <div className="flex items-center gap-2.5 mb-6">
                  <Palette className="w-5 h-5 text-brassdeep" />
                  <h2 className="font-display text-3xl text-obsidian">
                    Graphic Design Categories ({graphicCats.length})
                  </h2>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {graphicCats.map((c) => (
                    <Link
                      key={c.id}
                      href={`/graphics?category=${encodeURIComponent(c.name)}`}
                      className="bg-porcelain border border-sand hover:border-brass rounded-2xl p-4 flex items-center justify-between gap-2 transition-all"
                    >
                      <span className="font-medium text-sm text-obsidian">{c.name}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-brassdeep" />
                    </Link>
                  ))}
                </div>
              </div>

              <div className="pt-10 border-t border-sand">
                <div className="flex items-center gap-2.5 mb-6">
                  <Film className="w-5 h-5 text-brassdeep" />
                  <h2 className="font-display text-3xl text-obsidian">
                    Video &amp; Motion Categories ({videoCats.length})
                  </h2>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {videoCats.map((c) => (
                    <Link
                      key={c.id}
                      href={`/videos?category=${encodeURIComponent(c.name)}`}
                      className="bg-porcelain border border-sand hover:border-brass rounded-2xl p-4 flex items-center justify-between gap-2 transition-all"
                    >
                      <span className="font-medium text-sm text-obsidian">{c.name}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-brassdeep" />
                    </Link>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
