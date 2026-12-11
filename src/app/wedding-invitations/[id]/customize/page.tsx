'use client';

import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Download,
  Film,
  Loader2,
  Monitor,
  Pause,
  Play,
  RotateCcw,
  Save,
  Smartphone,
  Sparkles,
  Square,
  Upload,
} from 'lucide-react';
import { Suspense, useEffect, useState } from 'react';

interface EditableField {
  id: number;
  field_key: string;
  field_label: string;
  field_type: 'text' | 'textarea' | 'date' | 'time' | 'color' | 'font' | 'image' | 'music';
  default_value: string | null;
  is_required: number;
}

interface Scene {
  id: string;
  label: string;
  startSec: number;
  durationSec: number;
  headline: string;
  subline: string;
  mediaSrc: string;
  accentColor: string;
  textColor: string;
}

interface TemplateData {
  id: number;
  slug: string;
  title: string;
  category_name: string;
  aspect_ratio: string;
  width: number;
  height: number;
  resolution_label: string;
  duration_sec: number;
  access_tier: string;
  price_inr: string;
  allow_editing: number;
  allow_saving: number;
  allow_download: number;
  thumbnail_url: string;
  scenes_json: string | Scene[];
}

interface RenderJobState {
  id: number;
  status: 'queued' | 'preparing' | 'rendering' | 'processing' | 'ready' | 'failed';
  progress_pct: number;
  error_message: string | null;
  downloadReady?: boolean;
}

const SUPPORTED_FONTS = [
  'Cormorant Garamond',
  'Playfair Display',
  'Plus Jakarta Sans',
  'Space Grotesk',
];

const SUPPORTED_MUSIC = [
  'Sitar & Velvet Strings (Licensed Demo)',
  'Royal Shehnai & Soft Tabla (Licensed Demo)',
  'Acoustic Ivory Piano (Licensed Demo)',
  'Golden Hour Ambient Strings (Licensed Demo)',
];

function WeddingCustomizerInner() {
  const params = useParams<{ id: string }>();
  const sp = useSearchParams();
  const projectIdParam = sp.get('projectId');

  const [template, setTemplate] = useState<TemplateData | null>(null);
  const [fields, setFields] = useState<EditableField[]>([]);
  const [values, setValues] = useState<Record<string, string>>({});
  const [defaults, setDefaults] = useState<Record<string, string>>({});
  const [projectTitle, setProjectTitle] = useState('');
  const [activeProjectId, setActiveProjectId] = useState<number | null>(
    projectIdParam ? Number(projectIdParam) : null
  );
  const [loading, setLoading] = useState(true);

  const [exportAspect, setExportAspect] = useState<'9:16' | '16:9' | '1:1'>('9:16');
  const [device, setDevice] = useState<'mobile' | 'desktop'>('mobile');
  const [playing, setPlaying] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [renderJob, setRenderJob] = useState<RenderJobState | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const res = await fetch(`/api/templates/${params.id}`);
      const data = await res.json();
      if (!active || !data.template) {
        if (active) setLoading(false);
        return;
      }

      const tpl = data.template as TemplateData;
      const flds = (data.editableFields || []) as EditableField[];
      const initMap: Record<string, string> = {};
      for (const f of flds) {
        initMap[f.field_key] = f.default_value || '';
      }

      setTemplate(tpl);
      setFields(flds);
      setDefaults(initMap);
      setValues(initMap);
      setProjectTitle(`${tpl.title} — Custom`);
      const ratio = tpl.aspect_ratio === '16:9' ? '16:9' : tpl.aspect_ratio === '1:1' ? '1:1' : '9:16';
      setExportAspect(ratio);
      setDevice(ratio === '16:9' ? 'desktop' : 'mobile');

      if (projectIdParam) {
        const projRes = await fetch('/api/customer/projects');
        if (projRes.ok) {
          const projData = await projRes.json();
          const found = (projData.projects || []).find(
            (p: { id: number }) => p.id === Number(projectIdParam)
          );
          if (found && active) {
            setProjectTitle(found.title);
            const parsed =
              typeof found.custom_data_json === 'string'
                ? JSON.parse(found.custom_data_json)
                : found.custom_data_json || {};
            setValues({ ...initMap, ...parsed });
          }
        }
      }
      if (active) setLoading(false);
    };
    void load();
    return () => {
      active = false;
    };
  }, [params.id, projectIdParam]);

  useEffect(() => {
    if (!playing || !template) return;
    const timer = setInterval(() => {
      setElapsed((prev) => {
        const next = prev + 0.25;
        return next >= template.duration_sec ? 0 : Number(next.toFixed(2));
      });
    }, 250);
    return () => clearInterval(timer);
  }, [playing, template]);

  // Poll active render job until ready or failed
  useEffect(() => {
    if (!renderJob || renderJob.status === 'ready' || renderJob.status === 'failed') return;
    const timer = setInterval(async () => {
      const res = await fetch(`/api/render-jobs/${renderJob.id}`);
      if (res.ok) {
        const data = await res.json();
        if (data.job) {
          setRenderJob(data.job);
        }
      }
    }, 1200);
    return () => clearInterval(timer);
  }, [renderJob]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#141417] text-porcelain flex items-center justify-center text-sm">
        Loading Wedding Invitation Studio…
      </div>
    );
  }

  if (!template) {
    return (
      <div className="min-h-screen bg-[#141417] text-porcelain pt-32 text-center">
        Template not found.
      </div>
    );
  }

  const scenes: Scene[] = (() => {
    if (!template.scenes_json) return [];
    if (Array.isArray(template.scenes_json)) return template.scenes_json;
    try {
      return JSON.parse(template.scenes_json);
    } catch {
      return [];
    }
  })();

  const activeScene =
    scenes.find((s) => elapsed >= s.startSec && elapsed < s.startSec + s.durationSec) || scenes[0];

  const interpolate = (str: string) =>
    str
      .replace('{{family_names}}', values.family_names || 'With Family Blessings')
      .replace('{{bride_name}}', values.bride_name || 'Bride')
      .replace('{{groom_name}}', values.groom_name || 'Groom')
      .replace('{{wedding_date}}', values.wedding_date || 'Wedding Date')
      .replace('{{wedding_time}}', values.wedding_time || 'Evening')
      .replace('{{venue_name}}', values.venue_name || 'Royal Venue')
      .replace('{{venue_address}}', values.venue_address || '')
      .replace('{{rsvp_contact}}', values.rsvp_details || '');

  const handlePhotoUpload = (key: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setValues((prev) => ({ ...prev, [key]: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const saveProjectToDb = async (): Promise<number | null> => {
    setErrorMsg(null);
    setStatusMsg(null);
    setSaving(true);
    try {
      const res = await fetch('/api/customer/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: activeProjectId ?? undefined,
          templateId: template.id,
          kind: 'wedding_invitation',
          title: projectTitle,
          customData: values,
          thumbnailUrl: values.couple_photo || template.thumbnail_url,
          renderStatus: 'saved',
        }),
      });
      const data = await res.json();
      if (res.status === 401) {
        setErrorMsg('Please sign in to save your customized wedding invitation to My Projects.');
        return null;
      }
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not save project.');
        return null;
      }
      const savedId = data.projectId || activeProjectId;
      if (savedId) setActiveProjectId(savedId);
      setStatusMsg('Project saved cleanly to MySQL My Designs.');
      return savedId ?? null;
    } catch {
      setErrorMsg('Network error while saving project.');
      return null;
    } finally {
      setSaving(false);
    }
  };

  const handleQueueRender = async () => {
    setErrorMsg(null);
    setStatusMsg(null);
    const savedId = await saveProjectToDb();
    if (!savedId) return;

    const res = await fetch('/api/render-jobs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        templateId: template.id,
        projectId: savedId,
        aspectRatio: exportAspect,
        customData: values,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setErrorMsg(data.error || 'Download permission is required before rendering MP4 output.');
      return;
    }
    setRenderJob({
      id: data.jobId,
      status: data.status || 'queued',
      progress_pct: 5,
      error_message: null,
      downloadReady: false,
    });
  };

  const fontChoice = values.font_style || 'Cormorant Garamond';
  const colorChoice = values.text_color || '#FAF9F6';

  return (
    <div className="min-h-screen bg-[#141417] text-porcelain pt-20 pb-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 space-y-6">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <Link
              href={`/wedding-invitations/${template.slug || template.id}`}
              className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center"
              aria-label="Back to invitation details"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <div className="text-[10px] uppercase tracking-[0.22em] text-brasslight font-semibold">
                {template.category_name} · Studio Editor
              </div>
              <input
                type="text"
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                className="bg-transparent font-display text-2xl sm:text-3xl text-porcelain focus:outline-none border-b border-transparent focus:border-brasslight"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setValues(defaults);
                setStatusMsg('Reset all fields to template defaults.');
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-graphite border border-white/15 text-xs font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => void saveProjectToDb()}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/15 text-xs font-semibold cursor-pointer"
            >
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5 text-brasslight" />}
              <span>Save Project</span>
            </button>

            <button
              type="button"
              disabled={saving || (renderJob !== null && !['ready', 'failed'].includes(renderJob.status))}
              onClick={() => void handleQueueRender()}
              className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-brasslight hover:bg-porcelain text-obsidian text-xs uppercase tracking-[0.16em] font-semibold cursor-pointer disabled:opacity-60"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Render MP4 Export</span>
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="rounded-2xl bg-garnet/35 border border-garnet px-5 py-3.5 text-xs flex items-center justify-between gap-4">
            <span>{errorMsg}</span>
            <Link
              href={`/login?next=/wedding-invitations/${template.id}/customize`}
              className="underline font-semibold text-brasslight shrink-0"
            >
              Sign In / Check Access →
            </Link>
          </div>
        )}

        {statusMsg && (
          <div className="rounded-2xl bg-graphite border border-brasslight/40 px-5 py-3 text-xs text-brasslight flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}

        {/* 3-COLUMN EDITOR WORKSPACE */}
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: EDITABLE SCHEMA FIELDS */}
          <div className="lg:col-span-4 bg-graphite border border-white/10 rounded-3xl p-5 sm:p-6 space-y-4 max-h-[760px] overflow-y-auto">
            <div className="pb-3 border-b border-white/10 flex items-center justify-between">
              <div>
                <h2 className="font-display text-2xl text-porcelain">Ceremony Fields</h2>
                <p className="text-[11px] text-porcelain/60">
                  Admin-configured details update your preview live.
                </p>
              </div>
              <Film className="w-4 h-4 text-brasslight" />
            </div>

            <div className="space-y-4">
              {fields.map((field) => {
                const val = values[field.field_key] ?? '';
                return (
                  <div key={field.id}>
                    <label className="block text-[10px] uppercase tracking-[0.18em] text-brasslight font-semibold mb-1.5">
                      {field.field_label}
                      {Boolean(field.is_required) && <span className="text-red-400 ml-1">*</span>}
                    </label>

                    {field.field_type === 'textarea' ? (
                      <textarea
                        rows={2}
                        value={val}
                        onChange={(e) => setValues((p) => ({ ...p, [field.field_key]: e.target.value }))}
                        className="w-full bg-charcoal border border-white/15 rounded-xl px-3.5 py-2 text-xs text-porcelain resize-none focus:outline-none focus:border-brasslight"
                      />
                    ) : field.field_type === 'font' ? (
                      <select
                        value={val}
                        onChange={(e) => setValues((p) => ({ ...p, [field.field_key]: e.target.value }))}
                        className="w-full bg-charcoal border border-white/15 rounded-xl px-3.5 py-2 text-xs text-porcelain"
                      >
                        {SUPPORTED_FONTS.map((f) => (
                          <option key={f} value={f}>
                            {f}
                          </option>
                        ))}
                      </select>
                    ) : field.field_type === 'music' ? (
                      <select
                        value={val}
                        onChange={(e) => setValues((p) => ({ ...p, [field.field_key]: e.target.value }))}
                        className="w-full bg-charcoal border border-white/15 rounded-xl px-3.5 py-2 text-xs text-porcelain"
                      >
                        {SUPPORTED_MUSIC.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                    ) : field.field_type === 'color' ? (
                      <div className="flex items-center gap-3">
                        <input
                          type="color"
                          value={val || '#FAF9F6'}
                          onChange={(e) => setValues((p) => ({ ...p, [field.field_key]: e.target.value }))}
                          className="w-10 h-9 rounded-lg bg-charcoal border border-white/15 cursor-pointer"
                        />
                        <span className="font-mono text-xs text-porcelain/75">{val}</span>
                      </div>
                    ) : field.field_type === 'image' ? (
                      <label className="flex items-center justify-between gap-2 border border-dashed border-white/25 hover:border-brasslight rounded-xl p-3 cursor-pointer bg-charcoal/50 text-xs">
                        <span className="inline-flex items-center gap-2">
                          <Upload className="w-3.5 h-3.5 text-brasslight" />
                          <span>Upload Couple / Background Photo</span>
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handlePhotoUpload(field.field_key, e)}
                          className="hidden"
                        />
                      </label>
                    ) : (
                      <input
                        type={field.field_type === 'date' ? 'date' : field.field_type === 'time' ? 'time' : 'text'}
                        value={val}
                        onChange={(e) => setValues((p) => ({ ...p, [field.field_key]: e.target.value }))}
                        className="w-full bg-charcoal border border-white/15 rounded-xl px-3.5 py-2 text-xs text-porcelain focus:outline-none focus:border-brasslight"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* CENTER: LIVE ANIMATED VIDEO PREVIEW */}
          <div className="lg:col-span-5 bg-graphite border border-white/10 rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-porcelain/65">
                {elapsed.toFixed(1)}s / {template.duration_sec}.0s
              </span>
              <div className="inline-flex bg-charcoal border border-white/10 rounded-full p-1">
                <button
                  type="button"
                  onClick={() => setDevice('mobile')}
                  className={`px-3 py-1 rounded-full text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${
                    device === 'mobile' ? 'bg-brasslight text-obsidian' : 'text-porcelain/70'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Mobile</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDevice('desktop')}
                  className={`px-3 py-1 rounded-full text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${
                    device === 'desktop' ? 'bg-brasslight text-obsidian' : 'text-porcelain/70'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span>Desktop</span>
                </button>
              </div>
            </div>

            <div className="bg-charcoal rounded-2xl p-5 flex items-center justify-center min-h-[450px]">
              <div
                className={`relative overflow-hidden shadow-2xl transition-all duration-300 ${
                  device === 'mobile'
                    ? 'w-[250px] rounded-[2rem] border-[7px] border-obsidian'
                    : 'w-full max-w-[460px] rounded-xl border border-white/15'
                }`}
                style={{
                  aspectRatio:
                    exportAspect === '16:9'
                      ? '16 / 9'
                      : exportAspect === '1:1'
                      ? '1 / 1'
                      : '9 / 16',
                }}
              >
                <img
                  src={values.couple_photo || activeScene?.mediaSrc || template.thumbnail_url}
                  alt="Live invitation scene preview"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian/90 via-obsidian/25 to-obsidian/20" />

                <div className="absolute inset-x-0 bottom-7 px-5 text-center space-y-1.5">
                  <div className="text-[10px] uppercase tracking-[0.24em] text-brasslight font-semibold">
                    {activeScene ? interpolate(activeScene.subline) : ''}
                  </div>
                  <h2
                    className="text-2xl sm:text-3xl italic font-semibold leading-tight"
                    style={{ fontFamily: `"${fontChoice}", Georgia, serif`, color: colorChoice }}
                  >
                    {activeScene
                      ? interpolate(activeScene.headline)
                      : `${values.bride_name || ''} & ${values.groom_name || ''}`}
                  </h2>
                  {values.invitation_message && activeScene?.id === 'ws2' && (
                    <p className="text-[11px] text-porcelain/80 line-clamp-2 pt-1">
                      {values.invitation_message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex items-center gap-2 bg-porcelain text-obsidian px-4 py-2 rounded-full text-xs font-semibold cursor-pointer"
              >
                {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{playing ? 'Pause' : 'Play'}</span>
              </button>
              <span className="text-[11px] font-mono text-porcelain/60">
                Scene: {activeScene?.label || 'Opening'}
              </span>
            </div>
          </div>

          {/* RIGHT: TEMPLATE SPECS, OUTPUT FORMAT & RENDER STATUS */}
          <div className="lg:col-span-3 space-y-5">
            <div className="bg-graphite border border-white/10 rounded-3xl p-5 space-y-4">
              <h3 className="font-display text-xl text-porcelain">Output Configuration</h3>

              <div>
                <span className="block text-[10px] uppercase tracking-[0.18em] text-porcelain/60 mb-2">
                  Export Aspect Ratio
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: '9:16', label: '9:16', icon: Smartphone },
                    { id: '16:9', label: '16:9', icon: Monitor },
                    { id: '1:1', label: '1:1', icon: Square },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setExportAspect(opt.id as '9:16' | '16:9' | '1:1')}
                      className={`py-2 px-2 rounded-xl border text-xs font-mono flex flex-col items-center gap-1 cursor-pointer ${
                        exportAspect === opt.id
                          ? 'bg-brasslight text-obsidian border-brasslight font-bold'
                          : 'bg-charcoal border-white/15 text-porcelain/75'
                      }`}
                    >
                      <opt.icon className="w-3.5 h-3.5" />
                      <span>{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 text-xs pt-2 border-t border-white/10">
                <div className="flex justify-between">
                  <span className="text-porcelain/60">Category</span>
                  <span className="text-porcelain text-right">{template.category_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-porcelain/60">Format</span>
                  <span className="font-mono text-porcelain">MP4 (H.264)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-porcelain/60">Duration</span>
                  <span className="font-mono text-porcelain">{template.duration_sec}s</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-porcelain/60">Access Policy</span>
                  <span className="uppercase font-semibold text-brasslight">
                    {template.access_tier.replace('_', ' ')}
                  </span>
                </div>
              </div>
            </div>

            {/* Live Render Job Progress Panel */}
            <div className="bg-graphite border border-white/10 rounded-3xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl text-porcelain">Render Queue Status</h3>
                {renderJob && (
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-charcoal border border-white/15 text-brasslight">
                    #{renderJob.id} · {renderJob.status}
                  </span>
                )}
              </div>

              {!renderJob ? (
                <p className="text-xs text-porcelain/65 leading-relaxed">
                  Click <strong>Render MP4 Export</strong> above to verify permissions, save your project to MySQL, and enqueue an FFmpeg render job (`Preparing → Rendering → Processing → Ready`).
                </p>
              ) : (
                <div className="space-y-3">
                  <div className="w-full h-2 rounded-full bg-charcoal overflow-hidden">
                    <div
                      className="h-full bg-brasslight transition-all duration-300"
                      style={{ width: `${renderJob.progress_pct}%` }}
                    />
                  </div>
                  <div className="text-xs text-porcelain/80">
                    Stage: <strong className="uppercase">{renderJob.status}</strong> ({renderJob.progress_pct}%)
                  </div>

                  {renderJob.status === 'failed' && renderJob.error_message && (
                    <div className="rounded-xl bg-garnet/30 border border-garnet p-3 text-[11px] text-porcelain/90 flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-brasslight shrink-0 mt-0.5" />
                      <span>{renderJob.error_message}</span>
                    </div>
                  )}

                  {renderJob.downloadReady && (
                    <a
                      href={`/api/render-jobs/${renderJob.id}/download`}
                      className="w-full inline-flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-obsidian px-4 py-2.5 rounded-full text-xs uppercase tracking-[0.16em] font-semibold"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download Rendered MP4</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* BOTTOM TIMELINE OVERVIEW */}
        <div className="bg-graphite border border-white/10 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] uppercase tracking-[0.2em] text-brasslight font-semibold mr-2">
              Scene Timeline:
            </span>
            {scenes.map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => setElapsed(sc.startSec)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-mono cursor-pointer transition-colors ${
                  activeScene?.id === sc.id
                    ? 'bg-brasslight text-obsidian font-bold'
                    : 'bg-charcoal border border-white/10 text-porcelain/75 hover:text-porcelain'
                }`}
              >
                {sc.label} ({sc.startSec}s)
              </button>
            ))}
          </div>

          <div className="text-[11px] font-mono text-porcelain/55">
            Project ID: {activeProjectId ? `#${activeProjectId}` : 'Unsaved Draft'}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function WeddingInvitationCustomizePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#141417] text-porcelain flex items-center justify-center text-sm">
          Loading Customizer…
        </div>
      }
    >
      <WeddingCustomizerInner />
    </Suspense>
  );
}
