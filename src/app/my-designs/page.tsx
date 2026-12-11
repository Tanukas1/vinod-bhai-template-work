'use client';

import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Edit3,
  Eye,
  Film,
  FolderHeart,
  Heart,
  Lock,
  LogIn,
  Palette,
  Pencil,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { SavedProject } from '@/data/platformData';
import { usePlatformStore } from '@/lib/designStore';
import { exportGraphicAsImage } from '@/lib/exportCanvas';
import TemplateCanvasPreview from '@/components/TemplateCanvasPreview';
import { InnerPageHero } from '@/components/ui/EditorialPrimitives';
import { LUXURY_EASE } from '@/components/ui/MotionPrimitives';

type DashboardTab = 'all' | 'wedding_invitation' | 'graphic' | 'video' | 'favorites' | 'downloads';

interface CloudProject {
  id: number;
  template_id: number | null;
  kind: 'graphic' | 'video' | 'wedding_invitation';
  title: string;
  custom_data_json: Record<string, string> | string | null;
  thumbnail_url: string | null;
  render_status: string;
  updated_at: string;
  template_title?: string | null;
  access_tier?: string;
  allow_download?: number;
  allow_editing?: number;
}

interface CloudFavorite {
  id: number;
  template_id: number;
  slug: string;
  title: string;
  kind: 'graphic' | 'video' | 'wedding_invitation';
  thumbnail_url: string | null;
  access_tier: string;
}

interface DownloadItem {
  id: number;
  template_id: number;
  template_title: string | null;
  kind: string | null;
  file_type: string;
  permission_result: string;
  created_at: string;
}

interface DownloadRequestItem {
  id: number;
  template_id: number;
  template_title: string | null;
  requested_format: string;
  status: string;
  admin_note: string | null;
  created_at: string;
}

interface RecentTemplateItem {
  template_id: number;
  title: string;
  kind: string;
  thumbnail_url: string | null;
  access_tier: string;
}

interface AuthUser {
  id: number;
  fullName: string;
  email: string;
}

export default function MyDesignsPage() {
  const {
    savedProjects: localProjects,
    favoriteIds,
    allGraphicTemplates,
    allVideoTemplates,
    toggleFavorite,
    deleteProject: deleteLocalProject,
  } = usePlatformStore();

  const [tab, setTab] = useState<DashboardTab>('all');
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loadingCloud, setLoadingCloud] = useState(true);
  const [cloudProjects, setCloudProjects] = useState<CloudProject[]>([]);
  const [cloudFavorites, setCloudFavorites] = useState<CloudFavorite[]>([]);
  const [downloads, setDownloads] = useState<DownloadItem[]>([]);
  const [downloadRequests, setDownloadRequests] = useState<DownloadRequestItem[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<RecentTemplateItem[]>([]);
  const [previewProject, setPreviewProject] = useState<SavedProject | null>(null);
  const [previewCloud, setPreviewCloud] = useState<CloudProject | null>(null);
  const [exportingId, setExportingId] = useState<string | number | null>(null);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [renamingId, setRenamingId] = useState<number | null>(null);
  const [renameText, setRenameText] = useState('');

  const loadCloudWorkspace = useCallback(async () => {
    setLoadingCloud(true);
    try {
      const meRes = await fetch('/api/auth/me');
      const meData = await meRes.json();
      if (!meData?.user) {
        setUser(null);
        setCloudProjects([]);
        setCloudFavorites([]);
        return;
      }
      setUser(meData.user);

      const [projRes, favRes, acctRes] = await Promise.all([
        fetch('/api/customer/projects'),
        fetch('/api/customer/favorites'),
        fetch('/api/customer/account'),
      ]);

      if (projRes.ok) {
        const p = await projRes.json();
        setCloudProjects(p.projects || []);
      }
      if (favRes.ok) {
        const f = await favRes.json();
        setCloudFavorites(f.favorites || []);
      }
      if (acctRes.ok) {
        const a = await acctRes.json();
        setDownloads(a.downloads || []);
        setDownloadRequests(a.downloadRequests || []);
        setRecentlyViewed(a.recentlyViewed || []);
      }
    } catch {
      // Keep local workspace accessible if network/DB unavailable
    } finally {
      setLoadingCloud(false);
    }
  }, []);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      void loadCloudWorkspace();
    });
    return () => cancelAnimationFrame(id);
  }, [loadCloudWorkspace]);

  const visibleCloudProjects = useMemo(() => {
    if (tab === 'graphic') return cloudProjects.filter((p) => p.kind === 'graphic');
    if (tab === 'video') return cloudProjects.filter((p) => p.kind === 'video');
    if (tab === 'wedding_invitation') {
      return cloudProjects.filter((p) => p.kind === 'wedding_invitation');
    }
    return cloudProjects;
  }, [cloudProjects, tab]);

  const visibleLocalProjects = useMemo(() => {
    if (tab === 'wedding_invitation') return [];
    if (tab === 'graphic') return localProjects.filter((p) => p.kind === 'graphic');
    if (tab === 'video') return localProjects.filter((p) => p.kind === 'video');
    return localProjects;
  }, [localProjects, tab]);

  const favoriteGraphic = allGraphicTemplates.filter((t) => favoriteIds.includes(t.id));
  const favoriteVideo = allVideoTemplates.filter((v) => favoriteIds.includes(v.id));

  const handleLocalDownload = async (proj: SavedProject) => {
    if (!proj.graphicData) return;
    setExportingId(proj.id);
    try {
      await exportGraphicAsImage(proj.graphicData, 'png');
    } finally {
      setExportingId(null);
    }
  };

  const handleCloudAction = async (
    id: number,
    action: 'rename' | 'duplicate' | 'delete',
    title?: string
  ) => {
    setNotice(null);
    const res = await fetch(`/api/customer/projects/${id}`, {
      method: action === 'delete' ? 'DELETE' : 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: action === 'delete' ? undefined : JSON.stringify({ action, title }),
    });
    const data = await res.json();
    if (!res.ok) {
      setNotice({ type: 'err', text: data.error || 'Action failed.' });
      return;
    }
    setRenamingId(null);
    setNotice({
      type: 'ok',
      text:
        action === 'duplicate'
          ? 'Project duplicated in your cloud library.'
          : action === 'delete'
          ? 'Project removed from My Designs.'
          : 'Project title updated.',
    });
    await loadCloudWorkspace();
  };

  const handleCloudDownload = async (proj: CloudProject) => {
    if (!proj.template_id) return;
    setNotice(null);
    setExportingId(proj.id);
    try {
      const format = proj.kind === 'graphic' ? 'png' : 'mp4';
      const checkRes = await fetch('/api/downloads/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          templateId: proj.template_id,
          format,
          projectId: proj.id,
          record: false,
        }),
      });
      const checkData = await checkRes.json();
      if (!checkRes.ok || !checkData.allowed) {
        setNotice({
          type: 'err',
          text:
            checkData.reason ||
            'Download permission not yet granted. Request manual approval from the template detail page.',
        });
        return;
      }

      if (proj.kind === 'wedding_invitation' || proj.kind === 'video') {
        setNotice({
          type: 'ok',
          text:
            'Template access approved. Downloading base template package — personalized MP4 video rendering awaits backend FFmpeg worker integration.',
        });
      }
      const a = document.createElement('a');
      a.href = `/api/downloads/file/${proj.template_id}?format=${format}&projectId=${proj.id}`;
      a.download = '';
      document.body.appendChild(a);
      a.click();
      a.remove();
    } finally {
      setExportingId(null);
    }
  };

  const handleToggleCloudFavorite = async (templateId: number) => {
    await fetch('/api/customer/favorites', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ templateId }),
    });
    await loadCloudWorkspace();
  };

  const getContinueUrl = (proj: CloudProject) => {
    if (proj.kind === 'wedding_invitation' && proj.template_id) {
      return `/wedding-invitations/${proj.template_id}/customize?projectId=${proj.id}`;
    }
    if (proj.kind === 'video') {
      return `/video-editor?project=${proj.id}`;
    }
    return `/editor?project=${proj.id}`;
  };

  const totalProjectsCount = cloudProjects.length + localProjects.length;
  const totalFavoritesCount = cloudFavorites.length + favoriteGraphic.length + favoriteVideo.length;

  return (
    <div className="bg-porcelain text-ink">
      <InnerPageHero
        breadcrumb="My Designs"
        eyebrow="Personal Workspace · Cloud Library & Favorites"
        title="My Creative"
        accent="Library"
        description="Manage saved wedding invitation drafts, customized graphic & motion projects, favorites, and download approvals."
        metaLabel={user ? 'Signed In As' : 'Saved Projects'}
        metaValue={user ? user.fullName : `${totalProjectsCount} Local Designs`}
        actions={
          <>
            <Link
              href="/wedding-invitations"
              className="inline-flex items-center gap-2 bg-obsidian hover:bg-charcoal text-porcelain px-6 py-3 rounded-full text-xs uppercase tracking-[0.18em] font-semibold"
            >
              <Sparkles className="w-3.5 h-3.5 text-brasslight" />
              <span>Customize Wedding Invite</span>
            </Link>
            <Link
              href="/editor"
              className="inline-flex items-center gap-2 bg-alabaster border border-sand hover:border-brass text-obsidian px-6 py-3 rounded-full text-xs uppercase tracking-[0.18em] font-semibold"
            >
              <Palette className="w-3.5 h-3.5 text-brassdeep" />
              <span>Graphic Studio</span>
            </Link>
            {user ? (
              <Link
                href="/account"
                className="inline-flex items-center gap-2 bg-alabaster border border-sand hover:border-brass text-obsidian px-5 py-3 rounded-full text-xs uppercase tracking-[0.18em] font-semibold"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-brassdeep" />
                <span>Account &amp; 2FA</span>
              </Link>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-2 bg-alabaster border border-brass text-obsidian px-5 py-3 rounded-full text-xs uppercase tracking-[0.18em] font-semibold"
              >
                <LogIn className="w-3.5 h-3.5 text-brassdeep" />
                <span>Sign In to Sync</span>
              </Link>
            )}
          </>
        }
      />

      <section className="py-12 sm:py-16 bg-alabaster min-h-[55vh]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-8">
          {!loadingCloud && !user && (
            <div className="bg-porcelain border border-brass/40 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <UserCheck className="w-5 h-5 text-brassdeep mt-0.5 shrink-0" />
                <div>
                  <h2 className="font-display text-xl text-obsidian">
                    Sync Your Wedding &amp; Studio Projects to MySQL Cloud
                  </h2>
                  <p className="text-xs text-inkmuted mt-1">
                    Sign in to save customized wedding invitations across devices, track download approvals, and manage favorites.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <Link
                  href="/login"
                  className="bg-obsidian text-porcelain px-5 py-2.5 rounded-full text-[11px] uppercase tracking-[0.18em] font-semibold"
                >
                  Customer Login
                </Link>
                <Link
                  href="/register"
                  className="bg-alabaster border border-sand text-obsidian px-5 py-2.5 rounded-full text-[11px] uppercase tracking-[0.18em] font-semibold"
                >
                  Register
                </Link>
              </div>
            </div>
          )}

          {notice && (
            <div
              className={`rounded-2xl px-4 py-3 text-sm border flex items-center justify-between ${
                notice.type === 'ok'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-red-50 border-red-200 text-red-900'
              }`}
            >
              <span>{notice.text}</span>
              <button
                type="button"
                onClick={() => setNotice(null)}
                className="p-1 cursor-pointer opacity-70 hover:opacity-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Tabs */}
          <div className="flex flex-wrap gap-2 pb-6 border-b border-sand">
            {(
              [
                { key: 'all', label: `All Saved (${totalProjectsCount})` },
                {
                  key: 'wedding_invitation',
                  label: `Wedding Invites (${cloudProjects.filter((p) => p.kind === 'wedding_invitation').length})`,
                },
                {
                  key: 'graphic',
                  label: `Graphic (${cloudProjects.filter((p) => p.kind === 'graphic').length + localProjects.filter((p) => p.kind === 'graphic').length})`,
                },
                {
                  key: 'video',
                  label: `Video (${cloudProjects.filter((p) => p.kind === 'video').length + localProjects.filter((p) => p.kind === 'video').length})`,
                },
                {
                  key: 'favorites',
                  label: `Favorites (${totalFavoritesCount})`,
                },
                ...(user
                  ? [
                      {
                        key: 'downloads' as const,
                        label: `Downloads & Requests (${downloads.length + downloadRequests.length})`,
                      },
                    ]
                  : []),
              ] as const
            ).map((t) => {
              const active = tab === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setTab(t.key)}
                  className={`relative px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.16em] font-semibold cursor-pointer transition-colors ${
                    active
                      ? 'text-porcelain'
                      : 'bg-porcelain border border-sand text-inkmuted hover:text-obsidian'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="mydesigns-tab"
                      transition={{ duration: 0.3, ease: LUXURY_EASE }}
                      className="absolute inset-0 rounded-full bg-obsidian"
                    />
                  )}
                  <span className="relative z-10">{t.label}</span>
                </button>
              );
            })}
          </div>

          {tab === 'downloads' ? (
            <div className="grid lg:grid-cols-2 gap-6">
              <div className="bg-porcelain border border-sand rounded-2xl p-6">
                <h2 className="font-display text-2xl text-obsidian mb-4">Download Approval Requests</h2>
                {downloadRequests.length === 0 ? (
                  <p className="text-sm text-inkmuted">No manual approval requests submitted yet.</p>
                ) : (
                  <div className="space-y-3">
                    {downloadRequests.map((req) => (
                      <div key={req.id} className="border border-sand rounded-xl p-4 bg-alabaster">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-sm text-ink">
                            {req.template_title || `Template #${req.template_id}`}
                          </span>
                          <span
                            className={`text-[10px] uppercase tracking-[0.16em] font-semibold px-2.5 py-0.5 rounded-full ${
                              req.status === 'approved'
                                ? 'bg-emerald-100 text-emerald-800'
                                : req.status === 'rejected'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {req.status}
                          </span>
                        </div>
                        <div className="text-xs text-inkmuted mt-1">
                          Format: {req.requested_format.toUpperCase()} · Requested{' '}
                          {new Date(req.created_at).toLocaleDateString()}
                        </div>
                        {req.admin_note && (
                          <p className="text-xs text-ink mt-2 bg-porcelain border border-sand rounded-lg px-3 py-2">
                            Admin Note: {req.admin_note}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-porcelain border border-sand rounded-2xl p-6">
                <h2 className="font-display text-2xl text-obsidian mb-4">Download History</h2>
                {downloads.length === 0 ? (
                  <p className="text-sm text-inkmuted">No template downloads recorded yet.</p>
                ) : (
                  <div className="space-y-3">
                    {downloads.map((d) => (
                      <div
                        key={d.id}
                        className="border border-sand rounded-xl p-4 bg-alabaster flex items-center justify-between gap-3"
                      >
                        <div>
                          <div className="font-semibold text-sm text-ink">
                            {d.template_title || `Template #${d.template_id}`}
                          </div>
                          <div className="text-xs text-inkmuted mt-0.5">
                            {d.file_type.toUpperCase()} · {new Date(d.created_at).toLocaleString()}
                          </div>
                        </div>
                        <span className="text-[10px] uppercase tracking-[0.14em] px-2.5 py-1 rounded-full bg-porcelain border border-sand text-ink">
                          {d.permission_result}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : tab !== 'favorites' ? (
            visibleCloudProjects.length + visibleLocalProjects.length > 0 ? (
              <div className="space-y-10">
                {visibleCloudProjects.length > 0 && (
                  <div>
                    {visibleLocalProjects.length > 0 && (
                      <h2 className="text-xs uppercase tracking-[0.22em] font-semibold text-inkmuted mb-4">
                        Saved Cloud Projects ({visibleCloudProjects.length})
                      </h2>
                    )}
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7">
                      {visibleCloudProjects.map((proj) => (
                        <article
                          key={`cloud-${proj.id}`}
                          className="group bg-porcelain border border-sand rounded-2xl p-4 flex flex-col justify-between hover:border-brass/60 transition-all"
                        >
                          <div>
                            <div className="relative rounded-xl overflow-hidden bg-stone aspect-[4/3]">
                              <img
                                src={proj.thumbnail_url || '/images/hero-atelier.jpg'}
                                alt={proj.title}
                                className="w-full h-full object-cover"
                              />
                              <span className="absolute top-3 left-3 bg-alabaster/95 border border-sand text-obsidian text-[10px] uppercase tracking-[0.16em] font-semibold px-2.5 py-1 rounded-full">
                                {proj.kind.replace('_', ' ')}
                              </span>
                              <button
                                type="button"
                                onClick={() => setPreviewCloud(proj)}
                                aria-label={`Preview ${proj.title}`}
                                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-alabaster/95 border border-sand text-obsidian flex items-center justify-center cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <div className="mt-4 px-1">
                              <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-inksubtle">
                                <span>
                                  {proj.render_status === 'render_pending_integration'
                                    ? 'Render queued (FFmpeg integration pending)'
                                    : `Saved · ${new Date(proj.updated_at).toLocaleDateString()}`}
                                </span>
                                {proj.access_tier && (
                                  <span className="uppercase">{proj.access_tier}</span>
                                )}
                              </div>

                              {renamingId === proj.id ? (
                                <div className="mt-2 flex items-center gap-1.5">
                                  <input
                                    type="text"
                                    value={renameText}
                                    onChange={(e) => setRenameText(e.target.value)}
                                    className="flex-1 px-3 py-1.5 rounded-lg border border-brass bg-alabaster text-sm"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleCloudAction(proj.id, 'rename', renameText)}
                                    className="px-3 py-1.5 rounded-lg bg-obsidian text-porcelain text-xs cursor-pointer"
                                  >
                                    Save
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setRenamingId(null)}
                                    className="p-1.5 text-inkmuted cursor-pointer"
                                  >
                                    <X className="w-4 h-4" />
                                  </button>
                                </div>
                              ) : (
                                <h3 className="font-display text-2xl font-medium text-ink mt-1">
                                  {proj.title}
                                </h3>
                              )}
                            </div>
                          </div>

                          <div className="mt-5 pt-4 border-t border-sand flex items-center justify-between gap-2 px-1">
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleCloudDownload(proj)}
                                disabled={exportingId === proj.id}
                                title="Verify permission & download"
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-alabaster border border-sand hover:border-obsidian text-[10px] uppercase tracking-[0.14em] font-semibold cursor-pointer"
                              >
                                <Download className="w-3 h-3" />
                                <span>{exportingId === proj.id ? '...' : 'Export'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setRenamingId(proj.id);
                                  setRenameText(proj.title);
                                }}
                                title="Rename"
                                className="p-1.5 rounded-full text-inksubtle hover:text-obsidian hover:bg-stone cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleCloudAction(proj.id, 'duplicate')}
                                title="Duplicate"
                                className="p-1.5 rounded-full text-inksubtle hover:text-obsidian hover:bg-stone cursor-pointer"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleCloudAction(proj.id, 'delete')}
                                title="Delete"
                                className="p-1.5 rounded-full text-inksubtle hover:text-red-600 hover:bg-red-50 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <Link
                              href={getContinueUrl(proj)}
                              className="inline-flex items-center gap-1.5 bg-obsidian hover:bg-charcoal text-porcelain px-4 py-2 rounded-full text-[10px] uppercase tracking-[0.18em] font-semibold"
                            >
                              <Edit3 className="w-3 h-3 text-brasslight" />
                              <span>Edit</span>
                            </Link>
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                )}

                {visibleLocalProjects.length > 0 && (
                  <div>
                    <h2 className="text-xs uppercase tracking-[0.22em] font-semibold text-inkmuted mb-4">
                      Browser Studio Drafts ({visibleLocalProjects.length})
                    </h2>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7">
                      {visibleLocalProjects.map((proj) => (
                        <article
                          key={proj.id}
                          className="group bg-porcelain border border-sand rounded-2xl p-4 flex flex-col justify-between hover:border-brass/60 transition-all"
                        >
                          <div>
                            <div className="relative rounded-xl overflow-hidden bg-stone p-4">
                              <div className="aspect-[4/3] flex items-center justify-center">
                                {proj.kind === 'graphic' && proj.graphicData ? (
                                  <TemplateCanvasPreview
                                    template={proj.graphicData}
                                    className="max-h-[210px] w-auto mx-auto rounded-lg shadow-md"
                                  />
                                ) : (
                                  <img
                                    src={proj.thumbnail}
                                    alt={proj.title}
                                    className="w-full h-full object-cover rounded-lg"
                                  />
                                )}
                              </div>

                              <span className="absolute top-3 left-3 bg-alabaster/95 border border-sand text-obsidian text-[10px] uppercase tracking-[0.16em] font-semibold px-2.5 py-1 rounded-full inline-flex items-center gap-1">
                                {proj.kind === 'graphic' ? (
                                  <Palette className="w-3 h-3 text-brassdeep" />
                                ) : (
                                  <Film className="w-3 h-3 text-brassdeep" />
                                )}
                                <span>{proj.kind}</span>
                              </span>

                              <button
                                type="button"
                                onClick={() => setPreviewProject(proj)}
                                aria-label={`Preview ${proj.title}`}
                                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-alabaster/95 border border-sand text-obsidian flex items-center justify-center cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <div className="mt-4 px-1">
                              <div className="text-[10px] font-mono text-inksubtle">
                                {proj.category} · Updated {proj.updatedAt}
                              </div>
                              <h3 className="font-display text-2xl font-medium text-ink mt-1">
                                {proj.title}
                              </h3>
                            </div>
                          </div>

                          <div className="mt-5 pt-4 border-t border-sand flex items-center justify-between gap-2 px-1">
                            <div className="flex items-center gap-1.5">
                              {proj.kind === 'graphic' && proj.graphicData && (
                                <button
                                  type="button"
                                  disabled={exportingId === proj.id}
                                  onClick={() => handleLocalDownload(proj)}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-alabaster border border-sand hover:border-obsidian text-[10px] uppercase tracking-[0.14em] font-semibold cursor-pointer"
                                >
                                  <Download className="w-3 h-3" />
                                  <span>{exportingId === proj.id ? 'Exporting…' : 'PNG'}</span>
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => deleteLocalProject(proj.id)}
                                aria-label={`Delete ${proj.title}`}
                                className="p-2 rounded-full text-inksubtle hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <Link
                              href={
                                proj.kind === 'graphic'
                                  ? `/editor?project=${proj.id}`
                                  : `/video-editor?project=${proj.id}`
                              }
                              className="inline-flex items-center gap-1.5 bg-obsidian hover:bg-charcoal text-porcelain px-4 py-2 rounded-full text-[10px] uppercase tracking-[0.18em] font-semibold"
                            >
                              <Edit3 className="w-3 h-3 text-brasslight" />
                              <span>Continue Editing</span>
                            </Link>
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-porcelain border border-sand rounded-3xl py-20 px-6 text-center">
                <FolderHeart className="w-10 h-10 text-brass mx-auto mb-4" />
                <h2 className="font-display text-3xl text-obsidian mb-2">
                  No saved projects here yet
                </h2>
                <p className="text-sm text-inkmuted max-w-md mx-auto mb-7">
                  Open any wedding invitation or studio template, customize your names, venue, and music, and click Save Project.
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  <Link
                    href="/wedding-invitations"
                    className="inline-flex items-center gap-2 bg-obsidian text-porcelain px-7 py-3.5 rounded-full text-xs uppercase tracking-[0.18em] font-semibold"
                  >
                    <span>Explore Wedding Invitations</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    href="/templates"
                    className="inline-flex items-center gap-2 bg-alabaster border border-sand text-obsidian px-7 py-3.5 rounded-full text-xs uppercase tracking-[0.18em] font-semibold"
                  >
                    <span>Browse All Templates</span>
                  </Link>
                </div>
              </div>
            )
          ) : (
            <div className="space-y-10">
              {totalFavoritesCount === 0 ? (
                <div className="bg-porcelain border border-sand rounded-3xl py-20 px-6 text-center">
                  <Heart className="w-10 h-10 text-brass mx-auto mb-4" />
                  <h2 className="font-display text-3xl text-obsidian mb-2">
                    Your Favorites list is empty
                  </h2>
                  <p className="text-sm text-inkmuted max-w-md mx-auto mb-7">
                    Bookmark any wedding invitation, graphic, or video template to revisit it instantly.
                  </p>
                  <Link
                    href="/wedding-invitations"
                    className="inline-flex items-center gap-2 bg-obsidian text-porcelain px-7 py-3.5 rounded-full text-xs uppercase tracking-[0.18em] font-semibold"
                  >
                    <span>Explore Marketplace</span>
                  </Link>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {cloudFavorites.map((fav) => (
                    <div
                      key={`cfav-${fav.id}`}
                      className="bg-porcelain border border-sand rounded-2xl p-4 flex flex-col justify-between"
                    >
                      <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-stone">
                        <img
                          src={fav.thumbnail_url || '/images/hero-atelier.jpg'}
                          alt={fav.title}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => handleToggleCloudFavorite(fav.template_id)}
                          aria-label="Remove favorite"
                          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-alabaster border border-sand flex items-center justify-center cursor-pointer"
                        >
                          <Heart className="w-3.5 h-3.5 fill-terracotta text-terracotta" />
                        </button>
                      </div>
                      <div className="mt-4 flex items-center justify-between gap-2">
                        <div>
                          <div className="text-[10px] uppercase tracking-[0.18em] text-brassdeep font-semibold">
                            {fav.kind.replace('_', ' ')} · {fav.access_tier}
                          </div>
                          <h3 className="font-display text-xl text-ink">{fav.title}</h3>
                        </div>
                        <Link
                          href={
                            fav.kind === 'wedding_invitation'
                              ? `/wedding-invitations/${fav.template_id}`
                              : '/templates'
                          }
                          className="bg-obsidian text-porcelain px-4 py-2 rounded-full text-[10px] uppercase tracking-[0.16em] font-semibold shrink-0"
                        >
                          Open
                        </Link>
                      </div>
                    </div>
                  ))}
                  {favoriteGraphic.map((tpl) => (
                    <div
                      key={tpl.id}
                      className="bg-porcelain border border-sand rounded-2xl p-4 flex flex-col justify-between"
                    >
                      <div className="bg-stone rounded-xl p-4 relative">
                        <TemplateCanvasPreview
                          template={tpl}
                          className="max-h-[200px] w-auto mx-auto rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => toggleFavorite(tpl.id)}
                          aria-label="Remove favorite"
                          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-alabaster border border-sand flex items-center justify-center cursor-pointer"
                        >
                          <Heart className="w-3.5 h-3.5 fill-terracotta text-terracotta" />
                        </button>
                      </div>
                      <div className="mt-4 flex items-center justify-between">
                        <div>
                          <div className="text-[10px] uppercase tracking-[0.18em] text-brassdeep font-semibold">
                            {tpl.category}
                          </div>
                          <h3 className="font-display text-xl text-ink">{tpl.title}</h3>
                        </div>
                        <Link
                          href={`/editor?template=${tpl.id}`}
                          className="bg-obsidian text-porcelain px-4 py-2 rounded-full text-[10px] uppercase tracking-[0.16em] font-semibold"
                        >
                          Customize
                        </Link>
                      </div>
                    </div>
                  ))}
                  {favoriteVideo.map((v) => (
                    <div
                      key={v.id}
                      className="bg-obsidian text-porcelain border border-white/10 rounded-2xl p-4 flex flex-col justify-between"
                    >
                      <div className="relative aspect-video rounded-xl overflow-hidden bg-charcoal">
                        <img src={v.thumbnail} alt={v.title} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => toggleFavorite(v.id)}
                          aria-label="Remove favorite"
                          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-obsidian/80 border border-white/15 flex items-center justify-center cursor-pointer"
                        >
                          <Heart className="w-3.5 h-3.5 fill-brasslight text-brasslight" />
                        </button>
                      </div>
                      <div className="mt-4 flex items-center justify-between">
                        <div>
                          <div className="text-[10px] uppercase tracking-[0.18em] text-brasslight font-semibold">
                            {v.category}
                          </div>
                          <h3 className="font-display text-xl">{v.title}</h3>
                        </div>
                        <Link
                          href={`/video-editor?template=${v.id}`}
                          className="bg-brasslight text-obsidian px-4 py-2 rounded-full text-[10px] uppercase tracking-[0.16em] font-semibold"
                        >
                          Customize
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {recentlyViewed.length > 0 && (
            <div className="pt-8 border-t border-sand">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-2xl text-obsidian flex items-center gap-2">
                  <Clock className="w-5 h-5 text-brassdeep" />
                  <span>Recently Viewed Templates</span>
                </h2>
                <Link
                  href="/wedding-invitations"
                  className="text-xs uppercase tracking-[0.18em] font-semibold text-brassdeep hover:text-obsidian"
                >
                  Explore More →
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {recentlyViewed.map((item) => (
                  <Link
                    key={item.template_id}
                    href={
                      item.kind === 'wedding_invitation'
                        ? `/wedding-invitations/${item.template_id}`
                        : '/templates'
                    }
                    className="bg-porcelain border border-sand rounded-xl p-3 hover:border-brass transition-colors"
                  >
                    <div className="aspect-[4/3] rounded-lg overflow-hidden bg-stone mb-2">
                      <img
                        src={item.thumbnail_url || '/images/hero-atelier.jpg'}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="text-[10px] uppercase tracking-[0.14em] text-inksubtle flex items-center justify-between">
                      <span>{item.kind.replace('_', ' ')}</span>
                      {item.access_tier === 'premium' ? (
                        <Lock className="w-3 h-3 text-brassdeep" />
                      ) : (
                        <CheckCircle2 className="w-3 h-3 text-emerald-700" />
                      )}
                    </div>
                    <div className="font-medium text-sm text-ink truncate mt-0.5">{item.title}</div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Preview Modal for Local & Cloud */}
      <AnimatePresence>
        {(previewProject || previewCloud) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setPreviewProject(null);
                setPreviewCloud(null);
              }
            }}
            className="fixed inset-0 z-50 bg-obsidian/75 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div className="bg-porcelain border border-sand rounded-3xl max-w-xl w-full p-6 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.2em] text-brassdeep font-semibold">
                    {previewProject
                      ? previewProject.category
                      : previewCloud?.kind.replace('_', ' ')}
                  </div>
                  <h3 className="font-display text-2xl text-ink">
                    {previewProject ? previewProject.title : previewCloud?.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPreviewProject(null);
                    setPreviewCloud(null);
                  }}
                  className="w-9 h-9 rounded-full border border-sand bg-alabaster flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="bg-stone rounded-2xl p-5 flex items-center justify-center">
                {previewProject ? (
                  previewProject.kind === 'graphic' && previewProject.graphicData ? (
                    <TemplateCanvasPreview
                      template={previewProject.graphicData}
                      className="max-h-[52vh] w-auto rounded-lg shadow-lg"
                    />
                  ) : (
                    <img
                      src={previewProject.thumbnail}
                      alt={previewProject.title}
                      className="max-h-[52vh] rounded-lg object-cover"
                    />
                  )
                ) : (
                  <img
                    src={previewCloud?.thumbnail_url || '/images/hero-atelier.jpg'}
                    alt={previewCloud?.title || 'Project'}
                    className="max-h-[52vh] rounded-lg object-cover"
                  />
                )}
              </div>
              <div className="flex justify-end gap-3">
                <Link
                  href={
                    previewProject
                      ? previewProject.kind === 'graphic'
                        ? `/editor?project=${previewProject.id}`
                        : `/video-editor?project=${previewProject.id}`
                      : previewCloud
                      ? getContinueUrl(previewCloud)
                      : '/my-designs'
                  }
                  className="bg-obsidian text-porcelain px-6 py-2.5 rounded-full text-xs uppercase tracking-[0.18em] font-semibold"
                >
                  Continue Editing
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
