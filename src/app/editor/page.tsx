'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  Download,
  Eye,
  EyeOff,
  Grid,
  Image as ImageIcon,
  Layers,
  LayoutTemplate,
  Minus,
  Palette,
  Plus,
  Redo2,
  Save,
  Shapes,
  Trash2,
  Type,
  Undo2,
  Upload,
  X,
} from 'lucide-react';
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import BrandLogo from '@/components/BrandLogo';
import TemplateCanvasPreview from '@/components/TemplateCanvasPreview';
import {
  STUDIO_STOCK_IMAGES,
  type CanvasFontFamily,
  type CanvasLayer,
  type GraphicTemplate,
  type ImageLayer,
  type ShapeLayer,
  type TextLayer,
} from '@/data/platformData';
import { usePlatformStore } from '@/lib/designStore';
import { exportGraphicAsImage, exportGraphicAsPdf } from '@/lib/exportCanvas';

type LeftTab = 'templates' | 'text' | 'images' | 'uploads' | 'elements' | 'backgrounds' | 'layers';

const FONTS: CanvasFontFamily[] = [
  'Cormorant Garamond',
  'Playfair Display',
  'Plus Jakarta Sans',
  'Space Grotesk',
  'JetBrains Mono',
];

let layerCounter = 100;
function makeLayerId(prefix: string) {
  layerCounter += 1;
  return `${prefix}-${layerCounter}`;
}

const COLOR_SWATCHES = [
  '#121214',
  '#FAF9F6',
  '#F4EFE6',
  '#B88B4A',
  '#DEC08A',
  '#8E6730',
  '#6E0F1C',
  '#9E422C',
  '#595652',
  '#243028',
];

const CANVAS_PRESETS = [
  { label: 'Instagram Post (1080×1080)', w: 1080, h: 1080, aspect: '1:1 · 1080×1080 px' },
  { label: 'Instagram Story (1080×1920)', w: 1080, h: 1920, aspect: '9:16 · 1080×1920 px' },
  { label: 'Portrait Ad (1080×1350)', w: 1080, h: 1350, aspect: '4:5 · 1080×1350 px' },
  { label: 'Poster (1200×1600)', w: 1200, h: 1600, aspect: '3:4 · 1200×1600 px' },
  { label: 'Banner / YouTube (1600×900)', w: 1600, h: 900, aspect: '16:9 · 1600×900 px' },
];

function GraphicEditorInner() {
  const searchParams = useSearchParams();
  const templateParam = searchParams.get('template');
  const projectParam = searchParams.get('project');

  const { allGraphicTemplates, savedProjects, saveProject, hydrated } = usePlatformStore();

  const initialDoc = useMemo<GraphicTemplate>(() => {
    if (projectParam) {
      const foundProj = savedProjects.find((p) => p.id === projectParam && p.graphicData);
      if (foundProj?.graphicData) return structuredClone(foundProj.graphicData);
    }
    if (templateParam) {
      const foundTpl = allGraphicTemplates.find((t) => t.id === templateParam);
      if (foundTpl) return structuredClone(foundTpl);
    }
    return structuredClone(allGraphicTemplates[0]);
  }, [projectParam, templateParam, savedProjects, allGraphicTemplates]);

  const [doc, setDoc] = useState<GraphicTemplate>(initialDoc);
  const [history, setHistory] = useState<GraphicTemplate[]>([]);
  const [redoStack, setRedoStack] = useState<GraphicTemplate[]>([]);
  const [selectedLayerId, setSelectedLayerId] = useState<string>(
    initialDoc.layers.find((l) => l.type === 'text')?.id || initialDoc.layers[0]?.id || ''
  );
  const [leftTab, setLeftTab] = useState<LeftTab>('text');
  const [mobilePanel, setMobilePanel] = useState<'canvas' | 'tools' | 'inspector'>('canvas');
  const [zoom, setZoom] = useState<number>(100);
  const [showGuides, setShowGuides] = useState<boolean>(true);
  const [previewOpen, setPreviewOpen] = useState<boolean>(false);
  const [downloadMenuOpen, setDownloadMenuOpen] = useState<boolean>(false);
  const [exporting, setExporting] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);

  const syncedQueryRef = useRef<string | null>(null);

  useEffect(() => {
    if (!hydrated) return;
    const key = `${projectParam || ''}:${templateParam || ''}`;
    if (syncedQueryRef.current === key) return;
    syncedQueryRef.current = key;
    const raf = requestAnimationFrame(() => {
      setDoc(initialDoc);
      setHistory([]);
      setRedoStack([]);
      setSelectedLayerId(
        initialDoc.layers.find((l) => l.type === 'text')?.id || initialDoc.layers[0]?.id || ''
      );
    });
    return () => cancelAnimationFrame(raf);
  }, [hydrated, initialDoc, projectParam, templateParam]);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  }, []);

  const commitDoc = useCallback((updater: (prev: GraphicTemplate) => GraphicTemplate) => {
    setDoc((prev) => {
      const next = updater(prev);
      setHistory((h) => [...h.slice(-24), prev]);
      setRedoStack([]);
      return next;
    });
  }, []);

  const undo = () => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setRedoStack((r) => [doc, ...r]);
    setDoc(previous);
  };

  const redo = () => {
    if (redoStack.length === 0) return;
    const [next, ...rest] = redoStack;
    setRedoStack(rest);
    setHistory((h) => [...h, doc]);
    setDoc(next);
  };

  const selectedLayer = doc.layers.find((l) => l.id === selectedLayerId) || null;

  const updateLayer = (id: string, patch: Partial<CanvasLayer>) => {
    commitDoc((prev) => ({
      ...prev,
      layers: prev.layers.map((l) => (l.id === id ? ({ ...l, ...patch } as CanvasLayer) : l)),
    }));
  };

  const addTextLayer = (preset: 'heading' | 'sub' | 'caption') => {
    const newId = makeLayerId('txt');
    const newLayer: TextLayer = {
      id: newId,
      type: 'text',
      name: preset === 'heading' ? 'Editorial Heading' : preset === 'sub' ? 'Subheadline' : 'Caption',
      x: 15,
      y: 42,
      width: 70,
      height: 14,
      opacity: 1,
      visible: true,
      text:
        preset === 'heading'
          ? 'New Headline'
          : preset === 'sub'
          ? 'CRAFTED IN AUREL STUDIO'
          : 'Supporting editorial details go here.',
      fontFamily: preset === 'heading' ? 'Cormorant Garamond' : 'Plus Jakarta Sans',
      fontSize: preset === 'heading' ? 74 : preset === 'sub' ? 24 : 20,
      fontWeight: preset === 'heading' ? 600 : 500,
      italic: preset === 'heading',
      color: doc.backgroundColor === '#121214' || doc.backgroundColor === '#19191D' ? '#FAF9F6' : '#161618',
      textAlign: 'center',
      letterSpacing: preset === 'sub' ? 22 : 0,
      lineHeight: 1.15,
    };
    commitDoc((prev) => ({ ...prev, layers: [...prev.layers, newLayer] }));
    setSelectedLayerId(newId);
    notify('Added text layer');
  };

  const addImageOrReplace = (src: string, label = 'Custom Image') => {
    if (selectedLayer?.type === 'image') {
      updateLayer(selectedLayer.id, { src } as Partial<ImageLayer>);
      notify('Replaced selected image');
      return;
    }
    const newId = makeLayerId('img');
    const newImg: ImageLayer = {
      id: newId,
      type: 'image',
      name: label,
      x: 20,
      y: 20,
      width: 60,
      height: 45,
      opacity: 1,
      visible: true,
      borderRadius: 12,
      src,
    };
    commitDoc((prev) => ({ ...prev, layers: [...prev.layers, newImg] }));
    setSelectedLayerId(newId);
    notify('Added image to canvas');
  };

  const addShapeLayer = (shape: ShapeLayer['shape']) => {
    const newId = makeLayerId('shp');
    const newShape: ShapeLayer = {
      id: newId,
      type: 'shape',
      name: shape === 'circle' ? 'Accent Circle' : shape === 'line' ? 'Hairline Rule' : 'Frame Box',
      x: shape === 'line' ? 25 : 30,
      y: shape === 'line' ? 50 : 30,
      width: shape === 'line' ? 50 : 40,
      height: shape === 'line' ? 0.5 : 30,
      opacity: 0.9,
      visible: true,
      shape,
      fill: shape === 'rect' ? 'transparent' : '#B88B4A',
      stroke: shape === 'rect' ? '#B88B4A' : undefined,
      strokeWidth: shape === 'rect' ? 3 : 0,
      borderRadius: shape === 'rect' ? 8 : 0,
    };
    commitDoc((prev) => ({ ...prev, layers: [...prev.layers, newShape] }));
    setSelectedLayerId(newId);
    notify('Added geometric element');
  };

  const moveLayerOrder = (id: string, dir: -1 | 1) => {
    commitDoc((prev) => {
      const idx = prev.layers.findIndex((l) => l.id === id);
      if (idx === -1) return prev;
      const target = idx + dir;
      if (target < 0 || target >= prev.layers.length) return prev;
      const copy = [...prev.layers];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return { ...prev, layers: copy };
    });
  };

  const deleteLayer = (id: string) => {
    commitDoc((prev) => ({
      ...prev,
      layers: prev.layers.filter((l) => l.id !== id),
    }));
    if (selectedLayerId === id) setSelectedLayerId('');
  };

  const handleUploadFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const dataUrl = reader.result;
        setUploadedImages((prev) => [dataUrl, ...prev]);
        addImageOrReplace(dataUrl, file.name.replace(/\.[^.]+$/, ''));
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSave = () => {
    const projId = projectParam || `proj-${doc.id}-${Date.now()}`;
    saveProject({
      id: projId,
      kind: 'graphic',
      templateId: doc.id,
      title: doc.title,
      category: doc.category,
      updatedAt: new Date().toISOString().slice(0, 10),
      thumbnail: doc.thumbnail,
      graphicData: doc,
    });
    notify('Saved to My Designs');
  };

  const handleExport = async (fmt: 'png' | 'jpeg' | 'pdf') => {
    setExporting(fmt);
    setDownloadMenuOpen(false);
    try {
      if (fmt === 'pdf') {
        await exportGraphicAsPdf(doc);
      } else {
        await exportGraphicAsImage(doc, fmt);
      }
      notify(`Exported ${fmt.toUpperCase()} successfully`);
    } catch {
      notify('Export failed — please try again');
    } finally {
      setExporting(null);
    }
  };

  const LEFT_TABS: { key: LeftTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { key: 'templates', label: 'Templates', icon: LayoutTemplate },
    { key: 'text', label: 'Text', icon: Type },
    { key: 'images', label: 'Images', icon: ImageIcon },
    { key: 'uploads', label: 'Uploads', icon: Upload },
    { key: 'elements', label: 'Elements', icon: Shapes },
    { key: 'backgrounds', label: 'Canvas', icon: Palette },
    { key: 'layers', label: 'Layers', icon: Layers },
  ];

  return (
    <div className="h-screen flex flex-col bg-[#141417] text-porcelain overflow-hidden">
      {/* ======================== TOP TOOLBAR ======================== */}
      <header className="h-14 shrink-0 bg-obsidian border-b border-white/10 px-3 sm:px-5 flex items-center justify-between gap-3 z-30">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/templates/graphic"
            className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-porcelain/75 hover:text-porcelain shrink-0"
            title="Back to Marketplace"
            aria-label="Back to Graphic Marketplace"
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
            aria-label="Design title"
            className="bg-transparent border border-transparent hover:border-white/15 focus:border-brasslight rounded-md px-2 py-1 text-xs sm:text-sm font-medium text-porcelain focus:outline-none truncate max-w-[150px] sm:max-w-[240px]"
          />
        </div>

        {/* Center Undo/Redo + Dimensions */}
        <div className="hidden md:flex items-center gap-2">
          <button
            type="button"
            onClick={undo}
            disabled={history.length === 0}
            title="Undo"
            aria-label="Undo"
            className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-35 flex items-center justify-center cursor-pointer"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={redo}
            disabled={redoStack.length === 0}
            title="Redo"
            aria-label="Redo"
            className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-35 flex items-center justify-center cursor-pointer"
          >
            <Redo2 className="w-4 h-4" />
          </button>

          <span className="h-5 w-px bg-white/15 mx-1" />

          <select
            value={`${doc.width}x${doc.height}`}
            onChange={(e) => {
              const found = CANVAS_PRESETS.find((p) => `${p.w}x${p.h}` === e.target.value);
              if (!found) return;
              commitDoc((prev) => ({
                ...prev,
                width: found.w,
                height: found.h,
                aspectLabel: found.aspect,
              }));
            }}
            aria-label="Canvas dimensions"
            className="bg-graphite border border-white/15 rounded-lg px-2.5 py-1.5 text-[11px] font-mono text-porcelain/85 cursor-pointer focus:outline-none focus:border-brasslight"
          >
            {!CANVAS_PRESETS.some((p) => p.w === doc.width && p.h === doc.height) && (
              <option value={`${doc.width}x${doc.height}`}>
                Custom ({doc.width}×{doc.height})
              </option>
            )}
            {CANVAS_PRESETS.map((p) => (
              <option key={p.label} value={`${p.w}x${p.h}`}>
                {p.w} × {p.h} px
              </option>
            ))}
          </select>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-medium cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold cursor-pointer"
          >
            <Save className="w-3.5 h-3.5 text-brasslight" />
            <span className="hidden sm:inline">Save</span>
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setDownloadMenuOpen((o) => !o)}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-brasslight hover:bg-porcelain text-obsidian text-xs font-semibold cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{exporting ? `Exporting…` : 'Download'}</span>
            </button>

            {downloadMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-graphite border border-white/15 rounded-xl shadow-2xl p-1.5 z-50">
                <div className="px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-porcelain/50">
                  Free Export ({doc.width}×{doc.height})
                </div>
                {(['png', 'jpeg', 'pdf'] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => handleExport(fmt)}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-white/10 text-xs font-medium flex items-center justify-between cursor-pointer"
                  >
                    <span>Download {fmt.toUpperCase()}</span>
                    <span className="text-[10px] font-mono text-brasslight">FREE</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile View Switcher */}
      <div className="lg:hidden bg-obsidian border-b border-white/10 px-3 py-1.5 flex items-center justify-center gap-2 shrink-0">
        {(
          [
            { key: 'canvas', label: 'Canvas' },
            { key: 'tools', label: 'Tools & Layers' },
            { key: 'inspector', label: 'Properties' },
          ] as const
        ).map((m) => (
          <button
            key={m.key}
            type="button"
            onClick={() => setMobilePanel(m.key)}
            className={`px-3 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
              mobilePanel === m.key ? 'bg-brasslight text-obsidian' : 'text-porcelain/70'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* ======================== WORKSPACE BODY ======================== */}
      <div className="flex-1 flex overflow-hidden">
        {/* LEFT RAIL + PANEL */}
        <aside
          className={`${
            mobilePanel === 'tools' ? 'flex w-full' : 'hidden'
          } lg:flex lg:w-[320px] shrink-0 bg-graphite border-r border-white/10 overflow-hidden`}
        >
          {/* Icon Rail */}
          <div className="w-16 shrink-0 bg-obsidian border-r border-white/10 py-3 flex flex-col items-center gap-1.5 overflow-y-auto">
            {LEFT_TABS.map((t) => {
              const Icon = t.icon;
              const active = leftTab === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setLeftTab(t.key)}
                  className={`w-12 py-2.5 rounded-xl flex flex-col items-center gap-1 text-[9px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-brasslight text-obsidian'
                      : 'text-porcelain/60 hover:text-porcelain hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          {/* Left Drawer Content */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4">
            {leftTab === 'templates' && (
              <>
                <h2 className="text-xs uppercase tracking-[0.2em] font-semibold text-brasslight">
                  Switch Template
                </h2>
                <div className="grid grid-cols-2 gap-2.5">
                  {allGraphicTemplates.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => {
                        const clone = structuredClone(tpl);
                        commitDoc(() => clone);
                        setSelectedLayerId(
                          clone.layers.find((l) => l.type === 'text')?.id || ''
                        );
                        notify(`Loaded "${tpl.title}"`);
                      }}
                      className={`text-left rounded-xl p-1.5 border transition-colors cursor-pointer ${
                        doc.id === tpl.id
                          ? 'border-brasslight bg-white/10'
                          : 'border-white/10 hover:border-white/30 bg-charcoal'
                      }`}
                    >
                      <TemplateCanvasPreview template={tpl} className="rounded-lg" />
                      <div className="text-[10px] font-medium mt-1.5 truncate px-0.5">
                        {tpl.title}
                      </div>
                    </button>
                  ))}
                </div>
              </>
            )}

            {leftTab === 'text' && (
              <>
                <h2 className="text-xs uppercase tracking-[0.2em] font-semibold text-brasslight">
                  Add Typography
                </h2>
                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => addTextLayer('heading')}
                    className="w-full text-left p-3.5 rounded-xl bg-charcoal hover:bg-white/10 border border-white/10 cursor-pointer"
                  >
                    <div className="font-display text-2xl italic">Add Editorial Heading</div>
                    <div className="text-[10px] text-porcelain/50 mt-0.5">Cormorant Garamond · 74px</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => addTextLayer('sub')}
                    className="w-full text-left p-3.5 rounded-xl bg-charcoal hover:bg-white/10 border border-white/10 cursor-pointer"
                  >
                    <div className="text-xs uppercase tracking-[0.22em] font-semibold">
                      Add Tracked Subheading
                    </div>
                    <div className="text-[10px] text-porcelain/50 mt-1">Plus Jakarta Sans · 24px</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => addTextLayer('caption')}
                    className="w-full text-left p-3.5 rounded-xl bg-charcoal hover:bg-white/10 border border-white/10 cursor-pointer"
                  >
                    <div className="text-xs text-porcelain/85">Add Body / Caption Line</div>
                    <div className="text-[10px] text-porcelain/50 mt-0.5">Plus Jakarta Sans · 20px</div>
                  </button>
                </div>
              </>
            )}

            {leftTab === 'images' && (
              <>
                <h2 className="text-xs uppercase tracking-[0.2em] font-semibold text-brasslight">
                  Studio Artwork Library
                </h2>
                <p className="text-[11px] text-porcelain/55">
                  {selectedLayer?.type === 'image'
                    ? 'Click any artwork below to replace your selected image layer.'
                    : 'Click any artwork to add it to your canvas.'}
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {STUDIO_STOCK_IMAGES.map((img) => (
                    <button
                      key={img.src}
                      type="button"
                      onClick={() => addImageOrReplace(img.src, img.label)}
                      className="group rounded-xl overflow-hidden border border-white/10 hover:border-brasslight bg-charcoal cursor-pointer text-left"
                    >
                      <img
                        src={img.src}
                        alt={img.label}
                        className="w-full aspect-square object-cover group-hover:scale-105 transition-transform"
                      />
                      <div className="p-1.5 text-[10px] truncate text-porcelain/80">
                        {img.label}
                      </div>
                    </button>
                  ))}
                </div>
              </>
            )}

            {leftTab === 'uploads' && (
              <>
                <h2 className="text-xs uppercase tracking-[0.2em] font-semibold text-brasslight">
                  Upload Your Media
                </h2>
                <label className="block border border-dashed border-brass/50 hover:border-brasslight rounded-2xl p-6 text-center cursor-pointer bg-charcoal/50 transition-colors">
                  <Upload className="w-6 h-6 text-brasslight mx-auto mb-2" />
                  <span className="text-xs font-semibold block">Choose Image File</span>
                  <span className="text-[10px] text-porcelain/50 block mt-1">
                    PNG, JPG, WebP — renders live on canvas
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleUploadFile}
                    className="hidden"
                  />
                </label>

                {uploadedImages.length > 0 && (
                  <div className="grid grid-cols-2 gap-2.5">
                    {uploadedImages.map((src, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => addImageOrReplace(src, `Upload ${i + 1}`)}
                        className="rounded-xl overflow-hidden border border-white/15 cursor-pointer"
                      >
                        <img src={src} alt={`Upload ${i + 1}`} className="w-full aspect-square object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}

            {leftTab === 'elements' && (
              <>
                <h2 className="text-xs uppercase tracking-[0.2em] font-semibold text-brasslight">
                  Geometric Elements
                </h2>
                <div className="grid grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => addShapeLayer('rect')}
                    className="p-4 rounded-xl bg-charcoal hover:bg-white/10 border border-white/10 flex flex-col items-center gap-2 cursor-pointer"
                  >
                    <span className="w-8 h-6 border-2 border-brasslight rounded-sm" />
                    <span className="text-[10px]">Frame</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => addShapeLayer('circle')}
                    className="p-4 rounded-xl bg-charcoal hover:bg-white/10 border border-white/10 flex flex-col items-center gap-2 cursor-pointer"
                  >
                    <span className="w-7 h-7 rounded-full bg-brasslight" />
                    <span className="text-[10px]">Circle</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => addShapeLayer('line')}
                    className="p-4 rounded-xl bg-charcoal hover:bg-white/10 border border-white/10 flex flex-col items-center gap-2 cursor-pointer"
                  >
                    <span className="w-8 h-0.5 bg-brasslight my-3" />
                    <span className="text-[10px]">Rule</span>
                  </button>
                </div>
              </>
            )}

            {leftTab === 'backgrounds' && (
              <>
                <h2 className="text-xs uppercase tracking-[0.2em] font-semibold text-brasslight">
                  Canvas Background
                </h2>
                <div className="grid grid-cols-5 gap-2">
                  {COLOR_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() =>
                        commitDoc((prev) => ({ ...prev, backgroundColor: hex }))
                      }
                      aria-label={`Set background color ${hex}`}
                      className={`w-full aspect-square rounded-lg border cursor-pointer ${
                        doc.backgroundColor === hex
                          ? 'border-brasslight ring-2 ring-brasslight/50'
                          : 'border-white/20'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
                <div className="pt-2">
                  <label className="text-[11px] text-porcelain/65 block mb-1.5">
                    Custom Background Hex
                  </label>
                  <input
                    type="color"
                    value={doc.backgroundColor}
                    onChange={(e) =>
                      commitDoc((prev) => ({ ...prev, backgroundColor: e.target.value }))
                    }
                    className="w-full h-10 rounded-lg bg-charcoal border border-white/15 cursor-pointer"
                  />
                </div>
              </>
            )}

            {leftTab === 'layers' && (
              <>
                <h2 className="text-xs uppercase tracking-[0.2em] font-semibold text-brasslight">
                  Canvas Layers ({doc.layers.length})
                </h2>
                <div className="space-y-1.5">
                  {[...doc.layers].reverse().map((layer) => {
                    const active = selectedLayerId === layer.id;
                    return (
                      <div
                        key={layer.id}
                        className={`rounded-xl px-3 py-2.5 border flex items-center justify-between gap-2 text-xs ${
                          active
                            ? 'bg-brasslight/15 border-brasslight text-porcelain'
                            : 'bg-charcoal border-white/10 text-porcelain/75'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedLayerId(layer.id)}
                          className="flex-1 text-left truncate font-medium cursor-pointer"
                        >
                          {layer.name}
                        </button>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => moveLayerOrder(layer.id, 1)}
                            title="Bring Forward"
                            className="p-1 hover:text-brasslight cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveLayerOrder(layer.id, -1)}
                            title="Send Backward"
                            className="p-1 hover:text-brasslight cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => updateLayer(layer.id, { visible: !layer.visible })}
                            title={layer.visible ? 'Hide' : 'Show'}
                            className="p-1 hover:text-brasslight cursor-pointer"
                          >
                            {layer.visible ? (
                              <Eye className="w-3.5 h-3.5" />
                            ) : (
                              <EyeOff className="w-3.5 h-3.5 opacity-50" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteLayer(layer.id)}
                            title="Delete Layer"
                            className="p-1 hover:text-red-400 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </aside>

        {/* CENTER ARTBOARD */}
        <main
          className={`${
            mobilePanel === 'canvas' ? 'flex' : 'hidden'
          } lg:flex flex-1 studio-canvas-backdrop flex-col items-center justify-between p-4 sm:p-8 overflow-auto relative`}
        >
          <div className="flex-1 w-full flex items-center justify-center py-4">
            <div
              className="transition-all duration-200 shadow-[0_36px_90px_-20px_rgba(0,0,0,0.7)]"
              style={{
                width: `${Math.min(540, Math.round(420 * (zoom / 100)))}px`,
                maxWidth: '100%',
              }}
            >
              <TemplateCanvasPreview
                template={doc}
                interactive
                selectedLayerId={selectedLayerId}
                onSelectLayer={(id) => {
                  setSelectedLayerId(id);
                }}
                showGuides={showGuides}
                className="rounded-sm"
              />
            </div>
          </div>

          {/* Bottom Zoom & Guides Bar */}
          <div className="mt-3 bg-obsidian/90 backdrop-blur-md border border-white/15 rounded-full px-4 py-1.5 flex items-center gap-3 text-xs">
            <button
              type="button"
              onClick={() => setShowGuides((g) => !g)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full cursor-pointer ${
                showGuides ? 'bg-brasslight/20 text-brasslight' : 'text-porcelain/65'
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
              <span>Guides</span>
            </button>
            <span className="h-4 w-px bg-white/15" />
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(50, z - 15))}
              aria-label="Zoom out"
              className="p-1 hover:text-brasslight cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono text-[11px] w-10 text-center">{zoom}%</span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(140, z + 15))}
              aria-label="Zoom in"
              className="p-1 hover:text-brasslight cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </main>

        {/* RIGHT INSPECTOR PANEL */}
        <aside
          className={`${
            mobilePanel === 'inspector' ? 'block w-full' : 'hidden'
          } lg:block lg:w-[300px] shrink-0 bg-graphite border-l border-white/10 p-4 overflow-y-auto space-y-5`}
        >
          {selectedLayer ? (
            <>
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.2em] text-brasslight font-semibold">
                    {selectedLayer.type} Layer
                  </div>
                  <div className="text-sm font-medium truncate max-w-[180px]">
                    {selectedLayer.name}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => deleteLayer(selectedLayer.id)}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/20 text-porcelain/65 hover:text-red-300 cursor-pointer"
                  aria-label="Delete selected layer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* TEXT CONTROLS */}
              {selectedLayer.type === 'text' && (
                <div className="space-y-4">
                  <div>
                    <label className="text-[11px] text-porcelain/65 block mb-1.5">Text Content</label>
                    <textarea
                      rows={3}
                      value={(selectedLayer as TextLayer).text}
                      onChange={(e) =>
                        updateLayer(selectedLayer.id, { text: e.target.value } as Partial<TextLayer>)
                      }
                      className="w-full bg-charcoal border border-white/15 rounded-xl px-3 py-2 text-xs text-porcelain focus:outline-none focus:border-brasslight resize-none"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] text-porcelain/65 block mb-1.5">Font Family</label>
                    <select
                      value={(selectedLayer as TextLayer).fontFamily}
                      onChange={(e) =>
                        updateLayer(selectedLayer.id, {
                          fontFamily: e.target.value as CanvasFontFamily,
                        } as Partial<TextLayer>)
                      }
                      className="w-full bg-charcoal border border-white/15 rounded-xl px-3 py-2 text-xs text-porcelain cursor-pointer"
                    >
                      {FONTS.map((f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[11px] text-porcelain/65 block mb-1">
                        Size ({(selectedLayer as TextLayer).fontSize}px)
                      </label>
                      <input
                        type="range"
                        min={14}
                        max={140}
                        value={(selectedLayer as TextLayer).fontSize}
                        onChange={(e) =>
                          updateLayer(selectedLayer.id, {
                            fontSize: Number(e.target.value),
                          } as Partial<TextLayer>)
                        }
                        className="w-full accent-brasslight"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-porcelain/65 block mb-1">Weight</label>
                      <select
                        value={(selectedLayer as TextLayer).fontWeight}
                        onChange={(e) =>
                          updateLayer(selectedLayer.id, {
                            fontWeight: Number(e.target.value) as 400 | 500 | 600 | 700,
                          } as Partial<TextLayer>)
                        }
                        className="w-full bg-charcoal border border-white/15 rounded-lg px-2 py-1.5 text-xs text-porcelain"
                      >
                        <option value={400}>Regular 400</option>
                        <option value={500}>Medium 500</option>
                        <option value={600}>SemiBold 600</option>
                        <option value={700}>Bold 700</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex bg-charcoal border border-white/15 rounded-lg p-0.5">
                      {(
                        [
                          { k: 'left', icon: AlignLeft },
                          { k: 'center', icon: AlignCenter },
                          { k: 'right', icon: AlignRight },
                        ] as const
                      ).map((a) => {
                        const Icon = a.icon;
                        const active = (selectedLayer as TextLayer).textAlign === a.k;
                        return (
                          <button
                            key={a.k}
                            type="button"
                            onClick={() =>
                              updateLayer(selectedLayer.id, {
                                textAlign: a.k,
                              } as Partial<TextLayer>)
                            }
                            className={`p-1.5 rounded-md cursor-pointer ${
                              active ? 'bg-brasslight text-obsidian' : 'text-porcelain/65'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        updateLayer(selectedLayer.id, {
                          italic: !(selectedLayer as TextLayer).italic,
                        } as Partial<TextLayer>)
                      }
                      className={`px-2.5 py-1.5 rounded-lg border text-xs italic font-serif cursor-pointer ${
                        (selectedLayer as TextLayer).italic
                          ? 'bg-brasslight text-obsidian border-brasslight'
                          : 'bg-charcoal border-white/15 text-porcelain/75'
                      }`}
                    >
                      Italic
                    </button>
                  </div>

                  <div>
                    <label className="text-[11px] text-porcelain/65 block mb-1.5">Text Color</label>
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {COLOR_SWATCHES.slice(0, 8).map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() =>
                            updateLayer(selectedLayer.id, { color: c } as Partial<TextLayer>)
                          }
                          className={`w-6 h-6 rounded-md border cursor-pointer ${
                            (selectedLayer as TextLayer).color === c
                              ? 'border-brasslight ring-2 ring-brasslight/40'
                              : 'border-white/20'
                          }`}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                      <input
                        type="color"
                        value={(selectedLayer as TextLayer).color}
                        onChange={(e) =>
                          updateLayer(selectedLayer.id, {
                            color: e.target.value,
                          } as Partial<TextLayer>)
                        }
                        className="w-6 h-6 rounded-md bg-transparent cursor-pointer"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[11px] text-porcelain/65 block mb-1">
                        Tracking ({(selectedLayer as TextLayer).letterSpacing})
                      </label>
                      <input
                        type="range"
                        min={-5}
                        max={40}
                        value={(selectedLayer as TextLayer).letterSpacing}
                        onChange={(e) =>
                          updateLayer(selectedLayer.id, {
                            letterSpacing: Number(e.target.value),
                          } as Partial<TextLayer>)
                        }
                        className="w-full accent-brasslight"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-porcelain/65 block mb-1">
                        Line Height ({(selectedLayer as TextLayer).lineHeight})
                      </label>
                      <input
                        type="range"
                        min={0.9}
                        max={2.0}
                        step={0.05}
                        value={(selectedLayer as TextLayer).lineHeight}
                        onChange={(e) =>
                          updateLayer(selectedLayer.id, {
                            lineHeight: Number(e.target.value),
                          } as Partial<TextLayer>)
                        }
                        className="w-full accent-brasslight"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* IMAGE CONTROLS */}
              {selectedLayer.type === 'image' && (
                <div className="space-y-4">
                  <button
                    type="button"
                    onClick={() => {
                      setLeftTab('images');
                      setMobilePanel('tools');
                    }}
                    className="w-full py-2.5 px-3 rounded-xl bg-brasslight text-obsidian text-xs font-semibold cursor-pointer"
                  >
                    Replace Image From Library
                  </button>
                  <div>
                    <label className="text-[11px] text-porcelain/65 block mb-1">
                      Corner Radius ({(selectedLayer as ImageLayer).borderRadius}px)
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={60}
                      value={(selectedLayer as ImageLayer).borderRadius}
                      onChange={(e) =>
                        updateLayer(selectedLayer.id, {
                          borderRadius: Number(e.target.value),
                        } as Partial<ImageLayer>)
                      }
                      className="w-full accent-brasslight"
                    />
                  </div>
                </div>
              )}

              {/* SHAPE CONTROLS */}
              {selectedLayer.type === 'shape' && (
                <div className="space-y-4">
                  <div>
                    <label className="text-[11px] text-porcelain/65 block mb-1.5">Fill Color</label>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          updateLayer(selectedLayer.id, {
                            fill: 'transparent',
                          } as Partial<ShapeLayer>)
                        }
                        className="px-2 py-1 rounded text-[10px] border border-white/20 bg-charcoal cursor-pointer"
                      >
                        None
                      </button>
                      {COLOR_SWATCHES.slice(0, 7).map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() =>
                            updateLayer(selectedLayer.id, { fill: c } as Partial<ShapeLayer>)
                          }
                          className="w-6 h-6 rounded-md border border-white/20 cursor-pointer"
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* COMMON POSITION, SIZE & OPACITY */}
              <div className="pt-4 border-t border-white/10 space-y-3">
                <div className="text-[10px] uppercase tracking-[0.2em] text-brasslight font-semibold">
                  Position, Size &amp; Opacity
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div>
                    <label className="text-[10px] text-porcelain/55">X ({Math.round(selectedLayer.x)}%)</label>
                    <input
                      type="range"
                      min={0}
                      max={90}
                      value={selectedLayer.x}
                      onChange={(e) => updateLayer(selectedLayer.id, { x: Number(e.target.value) })}
                      className="w-full accent-brasslight"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-porcelain/55">Y ({Math.round(selectedLayer.y)}%)</label>
                    <input
                      type="range"
                      min={0}
                      max={95}
                      value={selectedLayer.y}
                      onChange={(e) => updateLayer(selectedLayer.id, { y: Number(e.target.value) })}
                      className="w-full accent-brasslight"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-porcelain/55">
                      Width ({Math.round(selectedLayer.width)}%)
                    </label>
                    <input
                      type="range"
                      min={10}
                      max={100}
                      value={selectedLayer.width}
                      onChange={(e) =>
                        updateLayer(selectedLayer.id, { width: Number(e.target.value) })
                      }
                      className="w-full accent-brasslight"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-porcelain/55">
                      Opacity ({Math.round(selectedLayer.opacity * 100)}%)
                    </label>
                    <input
                      type="range"
                      min={0.1}
                      max={1}
                      step={0.05}
                      value={selectedLayer.opacity}
                      onChange={(e) =>
                        updateLayer(selectedLayer.id, { opacity: Number(e.target.value) })
                      }
                      className="w-full accent-brasslight"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    updateLayer(selectedLayer.id, {
                      x: Math.max(0, (100 - selectedLayer.width) / 2),
                    })
                  }
                  className="w-full py-2 rounded-lg bg-charcoal hover:bg-white/10 border border-white/15 text-[11px] font-medium cursor-pointer"
                >
                  Center Horizontally on Artboard
                </button>
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <div className="text-[10px] uppercase tracking-[0.2em] text-brasslight font-semibold">
                Artboard Settings
              </div>
              <p className="text-xs text-porcelain/65 leading-relaxed">
                Click any text, image, or shape directly on the canvas to edit its properties, or
                pick a canvas background color below.
              </p>
              <div className="grid grid-cols-5 gap-2">
                {COLOR_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() =>
                      commitDoc((prev) => ({ ...prev, backgroundColor: hex }))
                    }
                    className="w-full aspect-square rounded-lg border border-white/20 cursor-pointer"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* Preview Modal */}
      <AnimatePresence>
        {previewOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setPreviewOpen(false);
            }}
            className="fixed inset-0 z-50 bg-obsidian/90 backdrop-blur-md flex flex-col items-center justify-center p-6"
          >
            <div className="max-w-lg w-full flex items-center justify-between mb-4">
              <span className="font-mono text-xs text-brasslight">
                {doc.title} · {doc.width}×{doc.height} px
              </span>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="w-full max-w-md">
              <TemplateCanvasPreview template={doc} className="rounded-lg shadow-2xl mx-auto max-h-[75vh] w-auto" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-porcelain text-obsidian px-5 py-2.5 rounded-full text-xs font-semibold shadow-2xl inline-flex items-center gap-2"
          >
            <Check className="w-4 h-4 text-brassdeep" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function GraphicEditorPage() {
  return (
    <Suspense fallback={<div className="h-screen bg-[#141417] text-porcelain flex items-center justify-center text-sm">Loading AUREL Graphic Studio…</div>}>
      <GraphicEditorInner />
    </Suspense>
  );
}
