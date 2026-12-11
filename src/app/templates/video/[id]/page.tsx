'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  Clock,
  Film,
  Heart,
  Music,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { usePlatformStore } from '@/lib/designStore';

export default function VideoTemplateDetailPage() {
  const params = useParams<{ id: string }>();
  const { allVideoTemplates, favoriteIds, toggleFavorite } = usePlatformStore();

  const video =
    allVideoTemplates.find((v) => v.id === params.id || v.slug === params.id) ||
    allVideoTemplates[0];

  const [playing, setPlaying] = useState(true);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!playing || !video) return;
    const interval = setInterval(() => {
      setElapsed((prev) => {
        const next = prev + 0.1;
        return next >= video.durationSec ? 0 : Number(next.toFixed(1));
      });
    }, 100);
    return () => clearInterval(interval);
  }, [playing, video]);

  if (!video) return null;

  const isFav = favoriteIds.includes(video.id);
  const activeScene =
    video.scenes.find(
      (s) => elapsed >= s.startSec && elapsed < s.startSec + s.durationSec
    ) || video.scenes[0];

  return (
    <div className="bg-obsidian text-porcelain min-h-screen pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <Link
          href="/templates/video"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] font-semibold text-porcelain/65 hover:text-brasslight mb-8"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Video Marketplace</span>
        </Link>

        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Interactive Video Preview Stage */}
          <div className="lg:col-span-7 bg-graphite border border-white/10 rounded-3xl p-6 sm:p-8">
            <div className="flex items-center justify-between mb-5 text-xs font-mono text-porcelain/65">
              <span>
                {video.aspectRatio} · {video.width}×{video.height} · {video.fps} FPS
              </span>
              <span>
                {elapsed.toFixed(1)}s / {video.durationSec}.0s
              </span>
            </div>

            <div className="flex items-center justify-center bg-charcoal rounded-2xl p-4 sm:p-8 min-h-[380px]">
              <div
                className="relative overflow-hidden rounded-xl border border-white/15 shadow-2xl w-full"
                style={{
                  aspectRatio: `${video.width} / ${video.height}`,
                  maxWidth: video.aspectRatio === '9:16' ? '280px' : '560px',
                  backgroundColor: activeScene?.bgColor || '#121214',
                }}
              >
                {activeScene && (
                  <>
                    <img
                      src={activeScene.mediaSrc}
                      alt={activeScene.headline}
                      className="w-full h-full object-cover transition-all duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-obsidian/25 to-obsidian/25" />
                    <div className="absolute inset-0 flex flex-col items-center justify-end p-6 text-center">
                      <span
                        className="text-[10px] uppercase tracking-[0.26em] font-semibold mb-1.5"
                        style={{ color: activeScene.accentColor }}
                      >
                        {activeScene.subline}
                      </span>
                      <h2
                        className="font-display italic text-3xl sm:text-4xl font-semibold leading-tight"
                        style={{ color: activeScene.textColor }}
                      >
                        {activeScene.headline}
                      </h2>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Playback Controls */}
            <div className="mt-5 space-y-3">
              <input
                type="range"
                min={0}
                max={video.durationSec}
                step={0.1}
                value={elapsed}
                onChange={(e) => setElapsed(Number(e.target.value))}
                aria-label="Scrub video preview timeline"
                className="w-full accent-brasslight cursor-pointer"
              />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPlaying((p) => !p)}
                    className="inline-flex items-center gap-2 bg-porcelain text-obsidian px-4 py-2 rounded-full text-xs font-semibold cursor-pointer"
                  >
                    {playing ? (
                      <>
                        <Pause className="w-3.5 h-3.5" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-obsidian" />
                        <span>Play Preview</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setElapsed(0);
                      setPlaying(true);
                    }}
                    className="w-9 h-9 rounded-full border border-white/15 text-porcelain/75 hover:text-porcelain flex items-center justify-center cursor-pointer"
                    aria-label="Restart preview"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>

                <span className="text-[11px] font-mono text-brasslight">
                  Scene: {activeScene?.label}
                </span>
              </div>
            </div>
          </div>

          {/* Info Panel */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <span className="bg-graphite border border-white/15 px-3 py-1 rounded-full text-[10px] uppercase tracking-[0.2em] font-semibold text-brasslight">
                  {video.category}
                </span>
                <span className="bg-brasslight text-obsidian px-3 py-1 rounded-full text-[10px] font-mono font-bold">
                  FREE DEMO
                </span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl font-medium text-porcelain leading-tight">
                {video.title}
              </h1>
              <p className="mt-4 text-sm sm:text-base text-porcelain/70 leading-relaxed">
                {video.description}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href={`/video-editor?template=${video.id}`}
                className="flex-1 inline-flex items-center justify-center gap-2 bg-brasslight hover:bg-porcelain text-obsidian px-7 py-4 rounded-full text-xs uppercase tracking-[0.2em] font-semibold transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                <span>Customize in Video Studio</span>
              </Link>

              <button
                type="button"
                onClick={() => toggleFavorite(video.id)}
                className={`inline-flex items-center justify-center gap-2 px-5 py-4 rounded-full border text-xs uppercase tracking-[0.18em] font-semibold cursor-pointer ${
                  isFav
                    ? 'bg-brasslight/15 border-brasslight text-brasslight'
                    : 'bg-graphite border-white/15 text-porcelain/80 hover:border-brasslight'
                }`}
              >
                <Heart className={`w-4 h-4 ${isFav ? 'fill-brasslight' : ''}`} />
                <span>{isFav ? 'Saved' : 'Save'}</span>
              </button>
            </div>

            {/* Specs */}
            <div className="bg-graphite border border-white/10 rounded-2xl p-6 space-y-4">
              <h2 className="text-[11px] uppercase tracking-[0.24em] font-semibold text-brasslight flex items-center gap-2">
                <Film className="w-3.5 h-3.5" />
                <span>Timeline &amp; Format Specs</span>
              </h2>
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <div className="text-porcelain/50">Aspect Ratio</div>
                  <div className="font-mono font-semibold text-porcelain mt-0.5">
                    {video.aspectRatio} ({video.width}×{video.height})
                  </div>
                </div>
                <div>
                  <div className="text-porcelain/50">Duration</div>
                  <div className="font-mono font-semibold text-porcelain mt-0.5 inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-brasslight" />
                    {video.durationSec} seconds · {video.fps}fps
                  </div>
                </div>
                <div className="col-span-2">
                  <div className="text-porcelain/50">Suggested Audio Track</div>
                  <div className="font-medium text-porcelain mt-0.5 inline-flex items-center gap-1.5">
                    <Music className="w-3.5 h-3.5 text-brasslight" />
                    {video.audioTrack}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 space-y-2">
                <div className="text-xs text-porcelain/55">Scene Breakdown:</div>
                {video.scenes.map((sc, i) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => setElapsed(sc.startSec)}
                    className="w-full text-left flex items-center justify-between px-3 py-2 rounded-xl bg-charcoal hover:bg-white/10 text-xs transition-colors cursor-pointer"
                  >
                    <span>
                      0{i + 1}. {sc.label} — <em className="text-brasslight">{sc.headline}</em>
                    </span>
                    <span className="font-mono text-porcelain/55">{sc.durationSec}s</span>
                  </button>
                ))}
              </div>
            </div>

            <p className="text-xs text-porcelain/50 leading-relaxed">
              Interactive timeline customization is live in the Video Studio. Cloud MP4 rendering
              and export pipeline integration is prepared for Phase 2.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
