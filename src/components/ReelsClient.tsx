'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Eye, Heart, Loader2, Play, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { REELS_ITEMS, SITE_CONFIG, type ReelItem } from '@/data/siteData';
import { LUXURY_EASE, Reveal } from '@/components/ui/MotionPrimitives';
import { SectionHeader } from '@/components/ui/EditorialPrimitives';

const REEL_CATEGORIES: { key: 'all' | ReelItem['category']; label: string }[] = [
  { key: 'all', label: 'All Reels' },
  { key: 'wedding', label: 'Wedding' },
  { key: 'pre-wedding', label: 'Pre-Wedding' },
  { key: 'haldi', label: 'Haldi' },
  { key: 'sangeet', label: 'Sangeet' },
  { key: 'mehendi', label: 'Mehendi' },
  { key: 'highlights', label: 'Highlights' },
  { key: 'drone', label: 'Drone' },
];

export default function ReelsClient() {
  const [activeCat, setActiveCat] = useState<'all' | ReelItem['category']>('all');
  const [modalUrl, setModalUrl] = useState<string | null>(null);
  const [modalTitle, setModalTitle] = useState<string>('');
  const [iframeLoaded, setIframeLoaded] = useState(false);

  const visibleReels = useMemo(
    () =>
      activeCat === 'all'
        ? REELS_ITEMS
        : REELS_ITEMS.filter((reel) => reel.category === activeCat),
    [activeCat]
  );

  const openModal = (reel: ReelItem) => {
    setIframeLoaded(false);
    setModalTitle(reel.title);
    setModalUrl(reel.embedUrl);
  };

  const closeModal = () => setModalUrl(null);

  useEffect(() => {
    document.body.style.overflow = modalUrl ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [modalUrl]);

  useEffect(() => {
    if (!modalUrl) return;
    const timer = setTimeout(() => setIframeLoaded(true), 4500);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [modalUrl]);

  return (
    <>
      <section className="py-16 sm:py-24 bg-alabaster">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <SectionHeader
            eyebrow="Fresh From Instagram"
            title="Watch Our"
            accent="Motion Reels"
            description="Select any reel below to preview it in our studio player, or follow us directly on Instagram."
            className="mb-12"
          />

          {/* Filter Pills */}
          <div className="flex flex-wrap justify-center gap-2 mb-12">
            {REEL_CATEGORIES.map((cat) => {
              const isActive = activeCat === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setActiveCat(cat.key)}
                  className={`relative px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.18em] font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? 'text-alabaster'
                      : 'bg-pure border border-champagne/30 text-inkmuted hover:text-garnet hover:border-garnet/40'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="reels-cat-pill"
                      transition={{ duration: 0.35, ease: LUXURY_EASE }}
                      className="absolute inset-0 rounded-full bg-garnet"
                    />
                  )}
                  <span className="relative z-10">{cat.label}</span>
                </button>
              );
            })}
          </div>

          {/* Reels Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
            {visibleReels.map((reel, idx) => (
              <Reveal key={reel.title} delay={(idx % 5) * 0.04}>
                <button
                  type="button"
                  onClick={() => openModal(reel)}
                  className="group relative w-full aspect-[9/16] rounded-2xl overflow-hidden border border-champagne/30 bg-pure shadow-[0_18px_42px_-24px_rgba(34,29,27,0.2)] cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-garnet"
                >
                  <img
                    src={reel.thumb}
                    alt={reel.alt}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/15 to-ink/20" />

                  <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between">
                    <span className="bg-pure/92 backdrop-blur-sm text-ink text-[10px] uppercase tracking-[0.18em] font-semibold px-2.5 py-1 rounded-full">
                      {reel.chip}
                    </span>
                    <span className="w-7 h-7 rounded-full bg-pure/90 text-garnet flex items-center justify-center text-xs">
                      <i className="fa-brands fa-instagram" />
                    </span>
                  </div>

                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-pure/92 text-garnet flex items-center justify-center opacity-85 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300 shadow-lg">
                    <Play className="w-4 h-4 fill-garnet ml-0.5" />
                  </div>

                  <div className="absolute bottom-0 inset-x-0 p-4 text-alabaster">
                    <div className="font-display italic text-base sm:text-lg leading-tight">
                      {reel.title}
                    </div>
                    <div className="mt-2 flex items-center gap-4 text-[11px] text-alabaster/85">
                      <span className="inline-flex items-center gap-1">
                        <Heart className="w-3 h-3 fill-champagnelight text-champagnelight" />
                        {reel.likes}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Eye className="w-3 h-3 text-champagnelight" />
                        {reel.views}
                      </span>
                    </div>
                  </div>
                </button>
              </Reveal>
            ))}
          </div>

          <div className="text-center mt-14">
            <a
              href={SITE_CONFIG.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 bg-garnet hover:bg-garnetdeep text-alabaster px-8 py-3.5 rounded-full text-xs uppercase tracking-[0.2em] font-semibold transition-all duration-300 shadow-[0_12px_28px_-14px_rgba(110,15,28,0.45)]"
            >
              <i className="fa-brands fa-instagram text-sm" />
              <span>See All Reels on Instagram</span>
            </a>
          </div>
        </div>
      </section>

      {/* Light-Themed Reel Embed Modal */}
      <AnimatePresence>
        {modalUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            role="dialog"
            aria-modal="true"
            aria-label={modalTitle || 'Watch Reel'}
            onClick={(e) => {
              if (e.target === e.currentTarget) closeModal();
            }}
            className="fixed inset-0 z-[100] bg-alabaster/92 backdrop-blur-md flex items-center justify-center p-4"
          >
            <div className="relative bg-pure border border-champagne/40 rounded-3xl p-4 sm:p-5 shadow-[0_28px_70px_-28px_rgba(34,29,27,0.3)] max-w-[430px] w-full">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-champagne/25">
                <span className="font-display italic text-lg text-ink truncate pr-4">
                  {modalTitle}
                </span>
                <button
                  type="button"
                  aria-label="Close modal"
                  onClick={closeModal}
                  className="w-9 h-9 rounded-full bg-alabaster border border-champagne/35 text-ink hover:text-garnet flex items-center justify-center cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="relative w-full h-[640px] max-h-[75vh] rounded-2xl overflow-hidden bg-ivory flex items-center justify-center">
                {!iframeLoaded && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-inkmuted z-10 bg-ivory">
                    <Loader2 className="w-6 h-6 animate-spin text-garnet" />
                    <span className="text-xs uppercase tracking-[0.2em]">Loading Reel…</span>
                  </div>
                )}

                <iframe
                  src={modalUrl}
                  className="w-full h-full border-0"
                  allowFullScreen
                  scrolling="no"
                  title={modalTitle || 'Instagram Reel Embed'}
                  onLoad={() => setIframeLoaded(true)}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
