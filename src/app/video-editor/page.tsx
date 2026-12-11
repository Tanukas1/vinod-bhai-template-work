'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  Clock,
  Film,
  Layers,
  Music,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Type,
  Upload,
  X,
} from 'lucide-react';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import BrandLogo from '@/components/BrandLogo';
import {
  STUDIO_STOCK_IMAGES,
  type VideoScene,
  type VideoTemplate,
} from '@/data/platformData';
import { usePlatformStore } from '@/lib/designStore';

const ASPECT_OPTIONS: { ratio: VideoTemplate['aspectRatio']; w: number; h: number }[] = [
  { ratio: '9:16', w: 1080, h: 1920 },
  { ratio: '16:9', w: 1920, h: 1080 },
  { ratio: '1:1', w: 1080, h: 1080 },
];

function recalculateTimeline(scenes: VideoScene[]): { scenes: VideoScene[]; total: number } {
  let cursor = 0;
  const updated = scenes.map((sc) => {
    const next = { ...sc, startSec: cursor };
    cursor += sc.durationSec;
    return next;
  });
  return { scenes: updated, total: cursor };
}

function VideoEditorInner() {
  const searchParams = useSearchParams();
  const templateParam = searchParams.get('template');
  const projectParam = searchParams.get('project');

  const { allVideoTemplates, savedProjects, saveProject, hydrated } = usePlatformStore();

  const initialVideo = useMemo<VideoTemplate>(() => {
    if (projectParam) {
      const found = savedProjects.find((p) => p.id === projectParam && p.videoData);
      if (found?.videoData) return structuredClone(found.videoData);
    }
    if (templateParam) {
      const found = allVideoTemplates.find((v) => v.id === templateParam);
      if (found) return structuredClone(found);
    }
    return structuredClone(allVideoTemplates[0]);
  }, [projectParam, templateParam, savedProjects, allVideoTemplates]);

  const [doc, setDoc] = useState<VideoTemplate>(initialVideo);
  const [selectedSceneId, setSelectedSceneId] = useState<string>(initialVideo.scenes[0]?.id || '');
  const [playing, setPlaying] = useState<boolean>(false);
  const [playhead, setPlayhead] = useState<number>(0);
  const [exportNoticeOpen, setExportNoticeOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);

  const syncedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!hydrated) return;
    const key = `${projectParam || ''}:${templateParam || ''}`;
    if (syncedRef.current === key) return;
    syncedRef.current = key;
    const raf = requestAnimationFrame(() => {
      setDoc(initialVideo);
      setSelectedSceneId(initialVideo.scenes[0]?.id || '');
      setPlayhead(0);
    });
    return () => cancelAnimationFrame(raf);
  }, [hydrated, initialVideo, projectParam, templateParam]);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setPlayhead((prev) => {
        const next = prev + 0.1;
        return next >= doc.durationSec ? 0 : Number(next.toFixed(1));
      });
    }, 100);
    return () => clearInterval(timer);
  }, [playing, doc.durationSec]);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const activeScene =
    doc.scenes.find((s) => playhead >= s.startSec && playhead < s.startSec + s.durationSec) ||
    doc.scenes[0];

  const editedScene = doc.scenes.find((s) => s.id === selectedSceneId) || doc.scenes[0];

  const updateScene = (id: string, patch: Partial<VideoScene>) => {
    setDoc((prev) => {
      const mapped = prev.scenes.map((s) => (s.id === id ? { ...s, ...patch } : s));
      const { scenes, total } = recalculateTimeline(mapped);
      return { ...prev, scenes, durationSec: total };
    });
  };

  const addScene = () => {
    const newId = `s-${Date.now()}`;
    const newScene: VideoScene = {
      id: newId,
      label: `Scene ${doc.scenes.length + 1}`,
      startSec: doc.durationSec,
      durationSec: 4,
      headline: 'New Scene Title',
      subline: 'CUSTOM SUBCAPTION',
      mediaSrc: STUDIO_STOCK_IMAGES[doc.scenes.length % STUDIO_STOCK_IMAGES.length].src,
      bgColor: '#121214',
      accentColor: '#DEC08A',
      textColor: '#FAF9F6',
      transition: 'Crossfade',
    };
    setDoc((prev) => {
      const { scenes, total } = recalculateTimeline([...prev.scenes, newScene]);
      return { ...prev, scenes, durationSec: total };
    });
    setSelectedSceneId(newId);
    notify('Added timeline scene');
  };

  const removeScene = (id: string) => {
    if (doc.scenes.length <= 1) return;
    setDoc((prev) => {
      const filtered = prev.scenes.filter((s) => s.id !== id);
      const { scenes, total } = recalculateTimeline(filtered);
      return { ...prev, scenes, durationSec: total };
    });
    if (selectedSceneId === id) {
      setSelectedSceneId(doc.scenes[0]?.id || '');
    }
  };

  const handleSave = () => {
    const projId = projectParam || `vproj-${doc.id}-${Date.now()}`;
    saveProject({
      id: projId,
      kind: 'video',
      templateId: doc.id,
      title: doc.title,
      category: doc.category,
      updatedAt: new Date().toISOString().slice(0, 10),
      thumbnail: doc.thumbnail,
      videoData: doc,
    });
    notify('Video project saved to My Designs');
  };

  const handleSceneMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editedScene) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateScene(editedScene.id, { mediaSrc: reader.result });
        notify('Updated scene visual');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-[#141417] text-porcelain lg:overflow-hidden">
      {/* TOP BAR */}
      <header className="h-14 shrink-0 bg-obsidian border-b border-white/10 px-3 sm:px-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/templates/video"
            className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-porcelain/75 hover:text-porcelain shrink-0"
            aria-label="Back to Video Marketplace"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <Link href="/" className="hidden sm:inline-flex shrink-0">
            <BrandLogo variant="light" size="sm" />
          </Link>
          <span className="hidden sm:block h-5 w-px bg-white/15" />
          <input
            type="text"
            value={doc.title}
            onChange={(e) => setDoc((prev) => ({ ...prev, title: e.target.value }))}
            aria-label="Video project title"
            className="bg-transparent border border-transparent hover:border-white/15 focus:border-brasslight rounded-md px-2 py-1 text-xs sm:text-sm font-medium focus:outline-none truncate max-w-[150px] sm:max-w-[240px]"
          />
        </div>

        {/* Aspect Ratio Selector */}
        <div className="hidden md:flex items-center gap-1.5 bg-graphite border border-white/10 rounded-full p-1">
          {ASPECT_OPTIONS.map((opt) => (
            <button
              key={opt.ratio}
              type="button"
              onClick={() =>
                setDoc((prev) => ({
                  ...prev,
                  aspectRatio: opt.ratio,
                  width: opt.w,
                  height: opt.h,
                }))
              }
              className={`px-3 py-1 rounded-full text-[11px] font-mono font-semibold cursor-pointer ${
                doc.aspectRatio === opt.ratio
                  ? 'bg-brasslight text-obsidian'
                  : 'text-porcelain/65 hover:text-porcelain'
              }`}
            >
              {opt.ratio}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold cursor-pointer"
          >
            <Save className="w-3.5 h-3.5 text-brasslight" />
            <span>Save</span>
          </button>
          <button
            type="button"
            onClick={() => setExportNoticeOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-brasslight hover:bg-porcelain text-obsidian text-xs font-semibold cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Render Pipeline</span>
          </button>
        </div>
      </header>

      {/* MAIN WORKSPACE */}
      <div className="flex-1 grid lg:grid-cols-12 overflow-hidden">
        {/* LEFT: TEMPLATES & SCENES */}
        <aside className="lg:col-span-3 bg-graphite border-b lg:border-b-0 lg:border-r border-white/10 p-4 overflow-y-auto space-y-5">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] uppercase tracking-[0.22em] text-brasslight font-semibold flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                <span>Scenes ({doc.scenes.length})</span>
              </span>
              <button
                type="button"
                onClick={addScene}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-brasslight hover:text-porcelain cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Scene</span>
              </button>
            </div>

            <div className="space-y-2">
              {doc.scenes.map((sc, idx) => {
                const isSelected = editedScene?.id === sc.id;
                return (
                  <div
                    key={sc.id}
                    className={`rounded-xl p-2.5 border flex items-center gap-3 cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-brasslight/15 border-brasslight'
                        : 'bg-charcoal border-white/10 hover:border-white/25'
                    }`}
                    onClick={() => {
                      setSelectedSceneId(sc.id);
                      setPlayhead(sc.startSec);
                    }}
                  >
                    <img
                      src={sc.mediaSrc}
                      alt={sc.label}
                      className="w-11 h-11 rounded-lg object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold truncate">
                        0{idx + 1}. {sc.label}
                      </div>
                      <div className="text-[10px] text-porcelain/55 truncate">{sc.headline}</div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <span className="font-mono text-[10px] text-brasslight">
                        {sc.durationSec}s
                      </span>
                      {doc.scenes.length > 1 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeScene(sc.id);
                          }}
                          aria-label={`Delete ${sc.label}`}
                          className="p-1 text-porcelain/45 hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-white/10">
            <div className="text-[10px] uppercase tracking-[0.22em] text-brasslight font-semibold mb-3">
              Switch Video Template
            </div>
            <div className="grid grid-cols-2 gap-2">
              {allVideoTemplates.slice(0, 6).map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => {
                    const clone = structuredClone(v);
                    setDoc(clone);
                    setSelectedSceneId(clone.scenes[0]?.id || '');
                    setPlayhead(0);
                    notify(`Loaded "${v.title}"`);
                  }}
                  className={`rounded-xl overflow-hidden border text-left cursor-pointer ${
                    doc.id === v.id ? 'border-brasslight' : 'border-white/10 hover:border-white/30'
                  }`}
                >
                  <img src={v.thumbnail} alt={v.title} className="w-full aspect-video object-cover" />
                  <div className="p-1.5 text-[10px] truncate bg-charcoal">{v.title}</div>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* CENTER: VIDEO PREVIEW STAGE */}
        <main className="lg:col-span-6 studio-canvas-backdrop flex flex-col items-center justify-center p-4 sm:p-6 overflow-auto">
          <div
            className="relative overflow-hidden rounded-2xl border border-white/15 shadow-[0_32px_80px_-20px_rgba(0,0,0,0.75)] w-full transition-all duration-300"
            style={{
              aspectRatio: `${doc.width} / ${doc.height}`,
              maxWidth: doc.aspectRatio === '9:16' ? '260px' : doc.aspectRatio === '1:1' ? '360px' : '540px',
              backgroundColor: activeScene?.bgColor || '#121214',
            }}
          >
            {activeScene && (
              <>
                <img
                  src={activeScene.mediaSrc}
                  alt={activeScene.headline}
                  className="w-full h-full object-cover transition-all duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-obsidian/20 to-obsidian/20" />
                <div className="absolute inset-0 flex flex-col items-center justify-end p-6 text-center">
                  <span
                    className="text-[10px] uppercase tracking-[0.26em] font-semibold mb-1.5"
                    style={{ color: activeScene.accentColor }}
                  >
                    {activeScene.subline}
                  </span>
                  <h2
                    className="font-display italic text-2xl sm:text-4xl font-semibold leading-tight"
                    style={{ color: activeScene.textColor }}
                  >
                    {activeScene.headline}
                  </h2>
                </div>
              </>
            )}
          </div>

          <div className="mt-5 flex items-center gap-3 bg-obsidian/90 border border-white/15 rounded-full px-4 py-2">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="w-8 h-8 rounded-full bg-brasslight text-obsidian flex items-center justify-center cursor-pointer"
              aria-label={playing ? 'Pause' : 'Play'}
            >
              {playing ? (
                <Pause className="w-3.5 h-3.5" />
              ) : (
                <Play className="w-3.5 h-3.5 fill-obsidian ml-0.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setPlayhead(0);
                setPlaying(true);
              }}
              className="p-1.5 text-porcelain/70 hover:text-porcelain cursor-pointer"
              aria-label="Restart"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono text-xs text-porcelain/85">
              {playhead.toFixed(1)}s / {doc.durationSec}.0s
            </span>
            <span className="hidden sm:inline text-white/20">|</span>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] text-brasslight">
              <Music className="w-3.5 h-3.5" />
              {doc.audioTrack}
            </span>
          </div>
        </main>

        {/* RIGHT: SCENE CUSTOMIZATION */}
        <aside className="lg:col-span-3 bg-graphite border-t lg:border-t-0 lg:border-l border-white/10 p-4 overflow-y-auto space-y-4">
          {editedScene && (
            <>
              <div className="pb-3 border-b border-white/10">
                <div className="text-[10px] uppercase tracking-[0.22em] text-brasslight font-semibold flex items-center gap-1.5">
                  <Type className="w-3.5 h-3.5" />
                  <span>Scene Customization</span>
                </div>
                <div className="text-sm font-medium mt-0.5">{editedScene.label}</div>
              </div>

              <div>
                <label className="text-[11px] text-porcelain/65 block mb-1">Scene Label</label>
                <input
                  type="text"
                  value={editedScene.label}
                  onChange={(e) => updateScene(editedScene.id, { label: e.target.value })}
                  className="w-full bg-charcoal border border-white/15 rounded-xl px-3 py-2 text-xs text-porcelain"
                />
              </div>

              <div>
                <label className="text-[11px] text-porcelain/65 block mb-1">Headline Text</label>
                <input
                  type="text"
                  value={editedScene.headline}
                  onChange={(e) => updateScene(editedScene.id, { headline: e.target.value })}
                  className="w-full bg-charcoal border border-white/15 rounded-xl px-3 py-2 text-xs text-porcelain"
                />
              </div>

              <div>
                <label className="text-[11px] text-porcelain/65 block mb-1">Subline Text</label>
                <input
                  type="text"
                  value={editedScene.subline}
                  onChange={(e) => updateScene(editedScene.id, { subline: e.target.value })}
                  className="w-full bg-charcoal border border-white/15 rounded-xl px-3 py-2 text-xs text-porcelain"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-porcelain/65 block mb-1">
                    Duration ({editedScene.durationSec}s)
                  </label>
                  <input
                    type="range"
                    min={2}
                    max={12}
                    value={editedScene.durationSec}
                    onChange={(e) =>
                      updateScene(editedScene.id, { durationSec: Number(e.target.value) })
                    }
                    className="w-full accent-brasslight"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-porcelain/65 block mb-1">Transition</label>
                  <select
                    value={editedScene.transition}
                    onChange={(e) =>
                      updateScene(editedScene.id, {
                        transition: e.target.value as VideoScene['transition'],
                      })
                    }
                    className="w-full bg-charcoal border border-white/15 rounded-lg px-2 py-1.5 text-xs text-porcelain"
                  >
                    <option>Crossfade</option>
                    <option>Iris Wipe</option>
                    <option>Slide Up</option>
                    <option>Film Cut</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-porcelain/65 block mb-1">Text Color</label>
                  <input
                    type="color"
                    value={editedScene.textColor}
                    onChange={(e) => updateScene(editedScene.id, { textColor: e.target.value })}
                    className="w-full h-9 rounded-lg bg-charcoal border border-white/15 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-porcelain/65 block mb-1">Accent Color</label>
                  <input
                    type="color"
                    value={editedScene.accentColor}
                    onChange={(e) => updateScene(editedScene.id, { accentColor: e.target.value })}
                    className="w-full h-9 rounded-lg bg-charcoal border border-white/15 cursor-pointer"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 space-y-2.5">
                <div className="text-[11px] text-porcelain/65">Scene Visual Media</div>
                <label className="block border border-dashed border-white/25 hover:border-brasslight rounded-xl p-3 text-center text-xs cursor-pointer">
                  <Upload className="w-4 h-4 mx-auto mb-1 text-brasslight" />
                  <span>Upload Clip Frame / Image</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleSceneMediaUpload}
                    className="hidden"
                  />
                </label>

                <div className="grid grid-cols-4 gap-1.5">
                  {STUDIO_STOCK_IMAGES.slice(0, 8).map((img) => (
                    <button
                      key={img.src}
                      type="button"
                      onClick={() => updateScene(editedScene.id, { mediaSrc: img.src })}
                      className={`rounded-lg overflow-hidden border cursor-pointer ${
                        editedScene.mediaSrc === img.src
                          ? 'border-brasslight'
                          : 'border-white/10'
                      }`}
                    >
                      <img src={img.src} alt={img.label} className="w-full aspect-square object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </aside>
      </div>

      {/* BOTTOM TIMELINE BAR */}
      <footer className="bg-obsidian border-t border-white/10 px-4 py-3 shrink-0">
        <div className="flex items-center justify-between text-[11px] font-mono text-porcelain/60 mb-2">
          <span className="inline-flex items-center gap-1.5 text-brasslight">
            <Film className="w-3.5 h-3.5" />
            <span>TIMELINE · {doc.scenes.length} SCENES</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            Total Duration: {doc.durationSec}s
          </span>
        </div>

        {/* Multi-Clip Timeline Track */}
        <div className="relative bg-graphite border border-white/10 rounded-xl p-2 overflow-x-auto">
          <div className="flex gap-1.5 min-w-[460px]">
            {doc.scenes.map((sc) => {
              const pct = Math.max(12, (sc.durationSec / Math.max(1, doc.durationSec)) * 100);
              const active = activeScene?.id === sc.id;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => {
                    setSelectedSceneId(sc.id);
                    setPlayhead(sc.startSec);
                  }}
                  style={{ width: `${pct}%` }}
                  className={`text-left rounded-lg p-2 border transition-all cursor-pointer ${
                    active
                      ? 'bg-brasslight/20 border-brasslight'
                      : 'bg-charcoal border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span className="truncate font-semibold text-porcelain">{sc.label}</span>
                    <span className="text-brasslight">{sc.durationSec}s</span>
                  </div>
                  <div className="text-[10px] text-porcelain/55 truncate mt-0.5">
                    {sc.headline} · {sc.transition}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </footer>

      {/* Honest Render Pipeline Architecture Modal */}
      <AnimatePresence>
        {exportNoticeOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setExportNoticeOpen(false);
            }}
            className="fixed inset-0 z-50 bg-obsidian/85 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div className="bg-graphite border border-white/15 rounded-2xl max-w-md w-full p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-[0.22em] text-brasslight font-semibold">
                  Phase 2 Render Architecture
                </span>
                <button
                  type="button"
                  onClick={() => setExportNoticeOpen(false)}
                  className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <h3 className="font-display text-2xl text-porcelain">
                Cloud Video Rendering Ready
              </h3>
              <p className="text-xs text-porcelain/75 leading-relaxed">
                Your timeline ({doc.scenes.length} scenes, {doc.durationSec}s, {doc.aspectRatio}) is
                configured and ready to save in <strong>My Designs</strong>. Server-side MP4/MOV
                rendering is intentionally deferred to the backend rendering phase so no fake video
                download is generated.
              </p>
              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    handleSave();
                    setExportNoticeOpen(false);
                  }}
                  className="flex-1 py-2.5 rounded-full bg-brasslight text-obsidian text-xs font-semibold cursor-pointer"
                >
                  Save Project to My Designs
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 bg-porcelain text-obsidian px-5 py-2.5 rounded-full text-xs font-semibold shadow-2xl inline-flex items-center gap-2"
          >
            <Check className="w-4 h-4 text-brassdeep" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function VideoEditorPage() {
  return (
    <Suspense fallback={<div className="h-screen bg-[#141417] text-porcelain flex items-center justify-center text-sm">Loading AUREL Video Studio…</div>}>
      <VideoEditorInner />
    </Suspense>
  );
}
