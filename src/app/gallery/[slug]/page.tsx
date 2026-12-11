'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, Calendar, Layers, Share2, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { DynamicGalleryItem } from '@/components/GalleryClient';

export default function GalleryDetailPage() {
  const params = useParams<{ slug: string }>();
  const [item, setItem] = useState<DynamicGalleryItem | null>(null);
  const [related, setRelated] = useState<DynamicGalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`/api/gallery/${params.slug}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        setItem(data?.item || null);
        setRelated(data?.related || []);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [params.slug]);

  const handleShare = async () => {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-porcelain pt-32 text-center text-sm text-inkmuted">Loading gallery plate…</div>;
  }

  if (!item) {
    return (
      <div className="min-h-screen bg-porcelain pt-32 text-center px-5">
        <h1 className="font-display text-4xl text-obsidian mb-3">Gallery Plate Not Found</h1>
        <Link href="/gallery" className="text-xs uppercase tracking-[0.18em] font-semibold text-garnet">
          ← Return to Gallery
        </Link>
      </div>
    );
  }

  const tags = Array.isArray(item.tags_json)
    ? item.tags_json
    : typeof item.tags_json === 'string'
    ? (() => {
        try {
          return JSON.parse(item.tags_json);
        } catch {
          return [];
        }
      })()
    : [];

  return (
    <div className="bg-porcelain text-ink pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-12">
        <Link href="/gallery" className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] font-semibold text-inkmuted hover:text-obsidian">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Gallery</span>
        </Link>

        <div className="grid lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 bg-alabaster border border-sand rounded-3xl p-5 sm:p-8 shadow-sm">
            <img src={item.image_url} alt={item.title} className="w-full rounded-2xl object-cover max-h-[700px]" />
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div>
              <div className="text-[11px] uppercase tracking-[0.24em] text-brassdeep font-semibold">
                {item.category}
              </div>
              <h1 className="font-display text-4xl sm:text-5xl text-obsidian mt-2 leading-tight">{item.title}</h1>
              <p className="text-sm text-inkmuted mt-4 leading-relaxed">{item.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 bg-alabaster border border-sand rounded-2xl p-5 text-xs">
              <div className="flex items-start gap-2.5">
                <Layers className="w-4 h-4 text-brassdeep mt-0.5" />
                <div>
                  <span className="text-[10px] uppercase text-inksubtle block">Dimensions</span>
                  <span className="font-mono font-semibold text-obsidian">{item.dimensions}</span>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Calendar className="w-4 h-4 text-brassdeep mt-0.5" />
                <div>
                  <span className="text-[10px] uppercase text-inksubtle block">Published</span>
                  <span className="font-mono font-semibold text-obsidian">
                    {new Date(item.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {tags.map((tag: string) => (
                  <span key={tag} className="px-3 py-1 rounded-full bg-stone text-ink text-xs">
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              {item.template_id && (
                <Link
                  href={`/graphics/${item.template_slug || item.template_id}`}
                  className="inline-flex items-center gap-2 bg-obsidian hover:bg-garnet text-porcelain px-6 py-3.5 rounded-full text-xs uppercase tracking-[0.18em] font-semibold"
                >
                  <Sparkles className="w-3.5 h-3.5 text-brasslight" />
                  <span>Open Linked Template</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              )}
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-2 bg-alabaster border border-sand hover:border-obsidian px-6 py-3.5 rounded-full text-xs uppercase tracking-[0.18em] font-semibold cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>{copied ? 'Link Copied' : 'Share Artwork'}</span>
              </button>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <div className="pt-10 border-t border-sand">
            <h2 className="font-display text-3xl text-obsidian mb-6">Related Gallery Works</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {related.map((r) => (
                <Link
                  key={r.id}
                  href={`/gallery/${r.slug}`}
                  className="bg-alabaster border border-sand hover:border-brass rounded-2xl p-3 transition-all"
                >
                  <div className="aspect-[4/3] rounded-xl overflow-hidden bg-stone mb-2">
                    <img src={r.image_url} alt={r.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="text-[10px] uppercase tracking-[0.16em] text-brassdeep font-semibold">{r.category}</div>
                  <div className="font-display text-lg text-obsidian truncate">{r.title}</div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
