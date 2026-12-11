'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  Heart,
  Lock,
  Palette,
  Share2,
} from 'lucide-react';
import { useEffect, useState } from 'react';

interface GraphicDetail {
  id: number;
  slug: string;
  title: string;
  category_name: string | null;
  collection_name: string;
  description: string;
  aspect_ratio: string;
  width: number;
  height: number;
  resolution_label: string;
  access_tier: 'free' | 'premium' | 'approval_required' | 'unavailable';
  price_inr: string;
  allow_download: number;
  allow_png: number;
  allow_jpg: number;
  allow_pdf: number;
  thumbnail_url: string;
  created_at: string;
}

export default function GraphicDetailPage() {
  const params = useParams<{ slug: string }>();
  const [tpl, setTpl] = useState<GraphicDetail | null>(null);
  const [tags, setTags] = useState<string[]>([]);
  const [similar, setSimilar] = useState<GraphicDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [reqNote, setReqNote] = useState('');

  useEffect(() => {
    let active = true;
    fetch(`/api/templates/${params.slug}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        setTpl(data?.template || null);
        setTags(data?.tags || []);
        setSimilar(data?.similar || []);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [params.slug]);

  const handleDownload = async (format: 'png' | 'jpg' | 'pdf') => {
    if (!tpl) return;
    setMessage(null);
    const res = await fetch('/api/downloads/check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ templateId: tpl.id, format }),
    });
    const data = await res.json();
    if (!res.ok || !data.allowed) {
      setMessage(data.message || 'Sign in or obtain download permission first.');
      return;
    }
    const a = document.createElement('a');
    a.href = `/api/downloads/file/${tpl.id}?format=${format}`;
    a.download = '';
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const handleRequestApproval = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tpl) return;
    const res = await fetch('/api/downloads/request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ templateId: tpl.id, format: 'png', note: reqNote }),
    });
    const data = await res.json();
    setMessage(data.message || data.error || 'Submitted.');
  };

  const handleShare = async () => {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(window.location.href);
      setMessage('Design URL copied to clipboard.');
    }
  };

  const handleFavorite = async () => {
    if (!tpl) return;
    const res = await fetch('/api/customer/favorites', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ templateId: tpl.id }),
    });
    const data = await res.json();
    setMessage(res.ok ? (data.favorited ? 'Saved to Favorites.' : 'Removed from Favorites.') : 'Sign in to save Favorites.');
  };

  if (loading) {
    return <div className="min-h-screen bg-porcelain pt-32 text-center text-sm text-inkmuted">Loading graphic template…</div>;
  }

  if (!tpl) {
    return (
      <div className="min-h-screen bg-porcelain pt-32 text-center px-5">
        <h1 className="font-display text-4xl text-obsidian mb-3">Design Not Found</h1>
        <Link href="/graphics" className="text-xs uppercase tracking-[0.18em] font-semibold text-garnet">
          ← Back to Graphics Marketplace
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-porcelain text-ink pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-12">
        <Link href="/graphics" className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] font-semibold text-inkmuted hover:text-obsidian">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Graphics Marketplace</span>
        </Link>

        <div className="grid lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 bg-alabaster border border-sand rounded-3xl p-5 sm:p-8 shadow-sm">
            <img src={tpl.thumbnail_url} alt={tpl.title} className="w-full rounded-2xl object-cover max-h-[680px]" />
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div>
              <div className="text-[11px] uppercase tracking-[0.24em] text-brassdeep font-semibold">
                {tpl.category_name || 'Graphic'} · {tpl.collection_name}
              </div>
              <h1 className="font-display text-4xl sm:text-5xl text-obsidian mt-2 leading-tight">{tpl.title}</h1>
              <p className="text-sm text-inkmuted mt-4 leading-relaxed">{tpl.description}</p>
            </div>

            <div className="grid grid-cols-3 gap-3 bg-alabaster border border-sand rounded-2xl p-4 text-xs">
              <div>
                <span className="text-inksubtle block text-[10px] uppercase">Dimensions</span>
                <span className="font-mono font-semibold text-obsidian">{tpl.resolution_label}</span>
              </div>
              <div>
                <span className="text-inksubtle block text-[10px] uppercase">Aspect</span>
                <span className="font-mono font-semibold text-obsidian">{tpl.aspect_ratio}</span>
              </div>
              <div>
                <span className="text-inksubtle block text-[10px] uppercase">Access</span>
                <span className="font-semibold text-garnet uppercase">{tpl.access_tier.replace('_', ' ')}</span>
              </div>
            </div>

            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <span key={tag} className="px-3 py-1 rounded-full bg-stone text-ink text-[11px]">
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {message && (
              <div className="rounded-xl bg-brasstint border border-brass/30 px-4 py-3 text-xs text-obsidian">
                {message}
              </div>
            )}

            <div className="space-y-3">
              <Link
                href={`/editor?template=${tpl.id}`}
                className="w-full inline-flex items-center justify-center gap-2 bg-obsidian hover:bg-garnet text-porcelain px-6 py-4 rounded-full text-xs uppercase tracking-[0.2em] font-semibold transition-colors"
              >
                <Palette className="w-4 h-4 text-brasslight" />
                <span>Customize In Live Studio</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleFavorite}
                  className="inline-flex items-center justify-center gap-2 bg-alabaster border border-sand hover:border-garnet px-4 py-3 rounded-full text-xs uppercase tracking-[0.16em] font-semibold cursor-pointer"
                >
                  <Heart className="w-3.5 h-3.5 text-garnet" />
                  <span>Favorite</span>
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center justify-center gap-2 bg-alabaster border border-sand hover:border-obsidian px-4 py-3 rounded-full text-xs uppercase tracking-[0.16em] font-semibold cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share Link</span>
                </button>
              </div>
            </div>

            {/* Download Policy Card */}
            <div className="bg-alabaster border border-sand rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-[0.18em] font-semibold text-obsidian">
                  Download Access Status
                </span>
                {tpl.access_tier === 'free' ? (
                  <span className="inline-flex items-center gap-1 text-xs text-emerald-700 font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Free Download
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs text-garnet font-semibold">
                    <Lock className="w-3.5 h-3.5" /> {tpl.access_tier.replace('_', ' ')}
                  </span>
                )}
              </div>

              {tpl.access_tier === 'free' && tpl.allow_download ? (
                <div className="flex flex-wrap gap-2">
                  {tpl.allow_png ? (
                    <button
                      type="button"
                      onClick={() => handleDownload('png')}
                      className="inline-flex items-center gap-1.5 bg-porcelain border border-sand hover:border-obsidian px-4 py-2 rounded-full text-xs font-semibold cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" /> PNG
                    </button>
                  ) : null}
                  {tpl.allow_jpg ? (
                    <button
                      type="button"
                      onClick={() => handleDownload('jpg')}
                      className="inline-flex items-center gap-1.5 bg-porcelain border border-sand hover:border-obsidian px-4 py-2 rounded-full text-xs font-semibold cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" /> JPG
                    </button>
                  ) : null}
                  {tpl.allow_pdf ? (
                    <button
                      type="button"
                      onClick={() => handleDownload('pdf')}
                      className="inline-flex items-center gap-1.5 bg-porcelain border border-sand hover:border-obsidian px-4 py-2 rounded-full text-xs font-semibold cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" /> PDF
                    </button>
                  ) : null}
                </div>
              ) : tpl.access_tier === 'approval_required' ? (
                <form onSubmit={handleRequestApproval} className="space-y-2.5">
                  <textarea
                    rows={2}
                    value={reqNote}
                    onChange={(e) => setReqNote(e.target.value)}
                    placeholder="Add brief note for Admin approval..."
                    className="w-full px-3.5 py-2 rounded-xl border border-sand bg-porcelain text-xs"
                  />
                  <button
                    type="submit"
                    className="bg-obsidian text-porcelain px-5 py-2 rounded-full text-[11px] uppercase tracking-[0.16em] font-semibold cursor-pointer"
                  >
                    Request Admin Approval
                  </button>
                </form>
              ) : (
                <p className="text-xs text-inkmuted">
                  {tpl.access_tier === 'premium'
                    ? `Premium Template (₹${tpl.price_inr}). Verified payment via Razorpay gateway is required before download.`
                    : 'Downloads are currently disabled by the administrator.'}
                </p>
              )}
            </div>
          </div>
        </div>

        {similar.length > 0 && (
          <div className="pt-10 border-t border-sand">
            <h2 className="font-display text-3xl text-obsidian mb-6">Similar Graphic Designs</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {similar.map((s) => (
                <Link
                  key={s.id}
                  href={`/graphics/${s.slug || s.id}`}
                  className="bg-alabaster border border-sand hover:border-brass rounded-2xl p-3"
                >
                  <div className="aspect-[4/3] rounded-xl overflow-hidden bg-stone mb-2">
                    <img src={s.thumbnail_url} alt={s.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="text-[10px] uppercase tracking-[0.16em] text-brassdeep font-semibold">{s.category_name}</div>
                  <div className="font-display text-lg text-obsidian truncate">{s.title}</div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
