'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Download,
  Heart,
  Layers,
  Monitor,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import { usePlatformStore } from '@/lib/designStore';
import { exportGraphicAsImage, exportGraphicAsPdf } from '@/lib/exportCanvas';
import TemplateCanvasPreview from '@/components/TemplateCanvasPreview';

export default function GraphicTemplateDetailPage() {
  const params = useParams<{ id: string }>();
  const { allGraphicTemplates, favoriteIds, toggleFavorite } = usePlatformStore();

  const template =
    allGraphicTemplates.find((t) => t.id === params.id || t.slug === params.id) ||
    allGraphicTemplates[0];

  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [exporting, setExporting] = useState<string | null>(null);

  if (!template) return null;

  const isFav = favoriteIds.includes(template.id);
  const related = allGraphicTemplates
    .filter((t) => t.id !== template.id && t.published)
    .slice(0, 3);

  const handleExport = async (fmt: 'png' | 'jpeg' | 'pdf') => {
    setExporting(fmt);
    try {
      if (fmt === 'pdf') {
        await exportGraphicAsPdf(template);
      } else {
        await exportGraphicAsImage(template, fmt);
      }
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="bg-porcelain text-ink pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <Link
          href="/templates/graphic"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] font-semibold text-inkmuted hover:text-obsidian mb-8"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Graphic Marketplace</span>
        </Link>

        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Preview Stage */}
          <div className="lg:col-span-7 bg-stone border border-sand rounded-3xl p-6 sm:p-10">
            <div className="flex items-center justify-between mb-6">
              <span className="font-mono text-xs text-inkmuted">{template.aspectLabel}</span>
              <div className="inline-flex bg-alabaster border border-sand rounded-full p-1">
                <button
                  type="button"
                  onClick={() => setDevice('desktop')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                    device === 'desktop' ? 'bg-obsidian text-porcelain' : 'text-inkmuted'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span>Artboard</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDevice('mobile')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                    device === 'mobile' ? 'bg-obsidian text-porcelain' : 'text-inkmuted'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Mobile</span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-center min-h-[380px]">
              {device === 'desktop' ? (
                <div className="w-full max-w-lg">
                  <TemplateCanvasPreview
                    template={template}
                    className="rounded-xl shadow-[0_28px_70px_-24px_rgba(18,18,20,0.28)] max-h-[560px] w-auto mx-auto"
                  />
                </div>
              ) : (
                <div className="w-[290px] rounded-[2.2rem] border-[9px] border-obsidian bg-alabaster p-3.5 shadow-2xl">
                  <div className="w-16 h-1.5 bg-sand rounded-full mx-auto mb-3" />
                  <TemplateCanvasPreview template={template} className="rounded-xl" />
                </div>
              )}
            </div>
          </div>

          {/* Info & Actions */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <span className="bg-alabaster border border-sand px-3 py-1 rounded-full text-[10px] uppercase tracking-[0.2em] font-semibold text-ink">
                  {template.category}
                </span>
                <span className="bg-brasstint border border-brass/35 px-3 py-1 rounded-full text-[10px] font-mono font-bold text-brassdeep">
                  FREE · NO PAYWALL
                </span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl font-medium text-obsidian leading-tight">
                {template.title}
              </h1>
              <p className="mt-4 text-sm sm:text-base text-inkmuted leading-relaxed">
                {template.description}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href={`/editor?template=${template.id}`}
                className="flex-1 inline-flex items-center justify-center gap-2 bg-obsidian hover:bg-charcoal text-porcelain px-7 py-4 rounded-full text-xs uppercase tracking-[0.2em] font-semibold transition-all shadow-[0_14px_30px_-14px_rgba(18,18,20,0.45)]"
              >
                <Sparkles className="w-4 h-4 text-brasslight" />
                <span>Customize in Live Studio</span>
              </Link>

              <button
                type="button"
                onClick={() => toggleFavorite(template.id)}
                className={`inline-flex items-center justify-center gap-2 px-5 py-4 rounded-full border text-xs uppercase tracking-[0.18em] font-semibold cursor-pointer transition-colors ${
                  isFav
                    ? 'bg-garnettint border-terracotta/40 text-terracotta'
                    : 'bg-alabaster border-sand text-ink hover:border-obsidian'
                }`}
              >
                <Heart className={`w-4 h-4 ${isFav ? 'fill-terracotta' : ''}`} />
                <span>{isFav ? 'Saved' : 'Save'}</span>
              </button>
            </div>

            {/* Instant Free Download */}
            <div className="bg-alabaster border border-sand rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] uppercase tracking-[0.22em] font-semibold text-brassdeep">
                  Direct Free Export
                </span>
                <Download className="w-4 h-4 text-inksubtle" />
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {(['png', 'jpeg', 'pdf'] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    disabled={exporting !== null}
                    onClick={() => handleExport(fmt)}
                    className="py-2.5 px-3 rounded-xl bg-porcelain hover:bg-obsidian hover:text-porcelain border border-sand text-xs font-mono uppercase font-semibold transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {exporting === fmt ? 'Exporting…' : fmt.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* Template Specs */}
            <div className="bg-alabaster border border-sand rounded-2xl p-6 space-y-4">
              <h2 className="text-[11px] uppercase tracking-[0.24em] font-semibold text-inksubtle flex items-center gap-2">
                <Layers className="w-3.5 h-3.5 text-brassdeep" />
                <span>Template Specifications &amp; Editable Layers</span>
              </h2>
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <div className="text-inksubtle">Dimensions</div>
                  <div className="font-mono font-semibold text-ink mt-0.5">
                    {template.width} × {template.height} px
                  </div>
                </div>
                <div>
                  <div className="text-inksubtle">Collection</div>
                  <div className="font-semibold text-ink mt-0.5">{template.collection}</div>
                </div>
              </div>

              <div className="pt-3 border-t border-sand">
                <div className="text-xs text-inksubtle mb-2">
                  Included Layers ({template.layers.length}):
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {template.layers.map((l) => (
                    <span
                      key={l.id}
                      className="text-[11px] px-2.5 py-1 rounded-full bg-porcelain border border-sand text-inkmuted"
                    >
                      {l.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <div className="mt-20 pt-14 border-t border-sand">
            <div className="flex items-center justify-between mb-8">
              <h2 className="font-display text-3xl font-medium text-obsidian">
                More Free <em className="italic font-normal text-brassdeep">Templates</em>
              </h2>
              <Link
                href="/templates/graphic"
                className="text-xs uppercase tracking-[0.18em] font-semibold text-obsidian hover:text-brassdeep inline-flex items-center gap-1.5"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid sm:grid-cols-3 gap-6">
              {related.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/templates/graphic/${rel.id}`}
                  className="group bg-alabaster border border-sand rounded-2xl p-4 hover:-translate-y-1 transition-all"
                >
                  <div className="bg-stone rounded-xl p-4">
                    <TemplateCanvasPreview
                      template={rel}
                      className="max-h-[200px] w-auto mx-auto rounded-lg shadow-sm"
                    />
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <h3 className="font-display text-xl font-medium text-ink group-hover:text-brassdeep">
                      {rel.title}
                    </h3>
                    <span className="text-[10px] font-mono text-brassdeep font-semibold">FREE</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
