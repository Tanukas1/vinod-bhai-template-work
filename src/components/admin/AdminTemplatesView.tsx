'use client';

import { CheckCircle, Plus, Search, Trash2, Upload, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import AdminShell from '@/components/admin/AdminShell';

interface TemplateRow {
  id: number;
  title: string;
  kind: 'graphic' | 'video' | 'wedding_invitation';
  category_id: number | null;
  category_name: string | null;
  aspect_ratio: string;
  width: number;
  height: number;
  duration_sec: number;
  access_tier: 'free' | 'premium' | 'approval_required' | 'unavailable';
  price_inr: string;
  status: 'draft' | 'published' | 'unpublished' | 'archived';
  is_featured: number;
  is_trending: number;
  downloads_count: number;
  views_count: number;
  thumbnail_url: string;
  editable_fields_count: number;
}

interface CatRow {
  id: number;
  name: string;
  kind: 'graphic' | 'video' | 'wedding_invitation';
}

export default function AdminTemplatesView({
  defaultKind = 'all',
  pageTitle = 'Template Management',
  pageSubtitle = 'Upload, edit, publish, configure editable fields, and manage all templates',
}: {
  defaultKind?: 'all' | 'graphic' | 'video' | 'wedding_invitation';
  pageTitle?: string;
  pageSubtitle?: string;
}) {
  const [templates, setTemplates] = useState<TemplateRow[]>([]);
  const [categories, setCategories] = useState<CatRow[]>([]);
  const [kindFilter, setKindFilter] = useState<string>(defaultKind);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  const [uploadOpen, setUploadOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [kind, setKind] = useState<'graphic' | 'video' | 'wedding_invitation'>(
    defaultKind === 'all' ? 'wedding_invitation' : defaultKind
  );
  const [categoryId, setCategoryId] = useState<number | ''>('');
  const [description, setDescription] = useState('');
  const [aspectRatio, setAspectRatio] = useState('9:16');
  const [width, setWidth] = useState(1080);
  const [height, setHeight] = useState(1920);
  const [durationSec, setDurationSec] = useState(25);
  const [accessTier, setAccessTier] = useState<'free' | 'premium' | 'approval_required' | 'unavailable'>('free');
  const [priceInr, setPriceInr] = useState(0);
  const [status, setStatus] = useState<'draft' | 'published'>('published');
  const [tagsText, setTagsText] = useState('luxury, invitation, modern');
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [thumbPreviewUrl, setThumbPreviewUrl] = useState('/images/generated/tpl-botanical-invite.jpg');
  const [uploadErr, setUploadErr] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const sp = new URLSearchParams();
    if (kindFilter !== 'all') sp.set('kind', kindFilter);
    if (statusFilter !== 'all') sp.set('status', statusFilter);
    if (search.trim()) sp.set('search', search.trim());

    const res = await fetch(`/api/admin/templates?${sp.toString()}`);
    if (res.ok) {
      const data = await res.json();
      setTemplates(data.templates || []);
      setCategories(data.categories || []);
    }
    setLoading(false);
  }, [kindFilter, statusFilter, search]);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      load();
    });
    return () => cancelAnimationFrame(raf);
  }, [load]);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const handleBulk = async (bulkAction: 'publish' | 'unpublish' | 'archive' | 'delete') => {
    if (selectedIds.length === 0) return;
    const res = await fetch('/api/admin/templates', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids: selectedIds, bulkAction }),
    });
    if (res.ok) {
      setSelectedIds([]);
      notify(`Applied "${bulkAction}" to selected templates.`);
      load();
    }
  };

  const handleQuickPatch = async (id: number, patch: Record<string, unknown>) => {
    const res = await fetch(`/api/admin/templates/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || 'Update failed');
      return;
    }
    notify('Template updated.');
    load();
  };

  const handleDelete = async (id: number) => {
    const res = await fetch(`/api/admin/templates/${id}`, { method: 'DELETE' });
    if (res.ok) {
      notify('Template archived & soft-deleted.');
      load();
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadErr(null);
    setSubmitting(true);

    const editableFields =
      kind === 'wedding_invitation'
        ? [
            { field_key: 'bride_name', field_label: "Bride's Name", field_type: 'text', default_value: 'Aanya', is_required: true },
            { field_key: 'groom_name', field_label: "Groom's Name", field_type: 'text', default_value: 'Vikram', is_required: true },
            { field_key: 'wedding_date', field_label: 'Wedding Date', field_type: 'date', default_value: '2026-12-19', is_required: true },
            { field_key: 'venue_name', field_label: 'Venue Name', field_type: 'text', default_value: 'The Oberoi Udaivilas', is_required: true },
          ]
        : [{ field_key: 'headline', field_label: 'Main Headline', field_type: 'text', default_value: title, is_required: true }];

    const form = new FormData();
    form.append(
      'metadata',
      JSON.stringify({
        title,
        kind,
        categoryId: categoryId || null,
        collectionName: 'Editorial Minimal',
        description,
        aspectRatio,
        width,
        height,
        durationSec: kind === 'graphic' ? 0 : durationSec,
        accessTier,
        priceInr,
        status,
        isFeatured: false,
        isTrending: false,
        tags: tagsText.split(',').map((t) => t.trim()).filter(Boolean),
        editableFields,
        thumbnailUrl: thumbPreviewUrl,
        allowVideo: kind !== 'graphic',
      })
    );
    if (thumbnailFile) form.append('thumbnailFile', thumbnailFile);
    if (sourceFile) form.append('sourceFile', sourceFile);

    const res = await fetch('/api/admin/templates', { method: 'POST', body: form });
    const data = await res.json();
    setSubmitting(false);

    if (!res.ok) {
      setUploadErr(data.error || 'Upload failed.');
      return;
    }

    setUploadOpen(false);
    setTitle('');
    setDescription('');
    setThumbnailFile(null);
    setSourceFile(null);
    notify(
      data.duplicateWarning
        ? `Template uploaded! Warning: ${data.duplicateWarning}`
        : 'New template uploaded and stored in MySQL.'
    );
    load();
  };

  return (
    <AdminShell title={pageTitle} subtitle={pageSubtitle}>
      {() => (
        <div className="space-y-6">
          {toast && (
            <div className="rounded-2xl bg-obsidian text-porcelain px-5 py-3 text-xs font-semibold flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-brasslight" />
              <span>{toast}</span>
            </div>
          )}

          {/* Controls */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-inksubtle absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search templates…"
                  className="w-full bg-alabaster border border-sand rounded-full pl-10 pr-4 py-2 text-xs"
                />
              </div>

              {defaultKind === 'all' && (
                <select
                  value={kindFilter}
                  onChange={(e) => setKindFilter(e.target.value)}
                  className="bg-alabaster border border-sand rounded-full px-3.5 py-2 text-xs font-semibold"
                >
                  <option value="all">All Types</option>
                  <option value="graphic">Graphic</option>
                  <option value="video">Video</option>
                  <option value="wedding_invitation">Wedding Invitations</option>
                </select>
              )}

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-alabaster border border-sand rounded-full px-3.5 py-2 text-xs font-semibold"
              >
                <option value="all">All Statuses</option>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="unpublished">Unpublished</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {selectedIds.length > 0 && (
                <div className="flex items-center gap-1.5 bg-stone px-3 py-1.5 rounded-full text-xs">
                  <span className="font-semibold">{selectedIds.length} selected:</span>
                  <button type="button" onClick={() => handleBulk('publish')} className="underline cursor-pointer">
                    Publish
                  </button>
                  <button type="button" onClick={() => handleBulk('unpublish')} className="underline cursor-pointer">
                    Unpublish
                  </button>
                  <button type="button" onClick={() => handleBulk('delete')} className="underline text-red-600 cursor-pointer">
                    Delete
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => setUploadOpen(true)}
                className="inline-flex items-center gap-2 bg-obsidian text-porcelain px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.16em] font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4 text-brasslight" />
                <span>Upload Template</span>
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="bg-alabaster border border-sand rounded-2xl overflow-x-auto">
            <table className="w-full min-w-[960px] text-left text-xs">
              <thead className="bg-stone border-b border-sand text-[10px] uppercase tracking-[0.18em] text-inksubtle">
                <tr>
                  <th className="py-3.5 px-4 w-10">
                    <input
                      type="checkbox"
                      checked={templates.length > 0 && selectedIds.length === templates.length}
                      onChange={(e) =>
                        setSelectedIds(e.target.checked ? templates.map((t) => t.id) : [])
                      }
                    />
                  </th>
                  <th className="py-3.5 px-4">Template</th>
                  <th className="py-3.5 px-4">Type / Category</th>
                  <th className="py-3.5 px-4">Specs</th>
                  <th className="py-3.5 px-4">Access Tier</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Flags</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-inksubtle">
                      Loading templates from MySQL…
                    </td>
                  </tr>
                ) : templates.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-inksubtle">
                      No templates found.
                    </td>
                  </tr>
                ) : (
                  templates.map((t) => (
                    <tr key={t.id} className="hover:bg-porcelain">
                      <td className="py-3 px-4">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(t.id)}
                          onChange={(e) =>
                            setSelectedIds((prev) =>
                              e.target.checked
                                ? [...prev, t.id]
                                : prev.filter((id) => id !== t.id)
                            )
                          }
                        />
                      </td>
                      <td className="py-3 px-4 flex items-center gap-3">
                        <img
                          src={t.thumbnail_url}
                          alt={t.title}
                          className="w-11 h-11 rounded-lg object-cover border border-sand shrink-0"
                        />
                        <div>
                          <div className="font-semibold text-ink">{t.title}</div>
                          <div className="text-[11px] text-inksubtle">
                            {t.views_count} views · {t.downloads_count} dl · {t.editable_fields_count} fields
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold capitalize">{t.kind.replace('_', ' ')}</div>
                        <div className="text-inksubtle">{t.category_name || 'Uncategorized'}</div>
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-inkmuted">
                        {t.aspect_ratio} ({t.width}×{t.height})
                        {t.duration_sec > 0 ? ` · ${t.duration_sec}s` : ''}
                      </td>
                      <td className="py-3 px-4">
                        <select
                          value={t.access_tier}
                          onChange={(e) =>
                            handleQuickPatch(t.id, { access_tier: e.target.value })
                          }
                          className="bg-porcelain border border-sand rounded-lg px-2 py-1 text-[11px] font-semibold"
                        >
                          <option value="free">Free</option>
                          <option value="approval_required">Approval Required</option>
                          <option value="premium">Premium</option>
                          <option value="unavailable">Unavailable</option>
                        </select>
                      </td>
                      <td className="py-3 px-4">
                        <select
                          value={t.status}
                          onChange={(e) => handleQuickPatch(t.id, { status: e.target.value })}
                          className="bg-porcelain border border-sand rounded-lg px-2 py-1 text-[11px] font-semibold"
                        >
                          <option value="published">Published</option>
                          <option value="draft">Draft</option>
                          <option value="unpublished">Unpublished</option>
                          <option value="archived">Archived</option>
                        </select>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleQuickPatch(t.id, { is_featured: !t.is_featured })}
                            className={`px-2 py-0.5 rounded text-[10px] font-semibold cursor-pointer ${
                              t.is_featured
                                ? 'bg-obsidian text-brasslight'
                                : 'bg-stone text-inksubtle'
                            }`}
                          >
                            Featured
                          </button>
                          <button
                            type="button"
                            onClick={() => handleQuickPatch(t.id, { is_trending: !t.is_trending })}
                            className={`px-2 py-0.5 rounded text-[10px] font-semibold cursor-pointer ${
                              t.is_trending
                                ? 'bg-terracotta text-porcelain'
                                : 'bg-stone text-inksubtle'
                            }`}
                          >
                            Trending
                          </button>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete(t.id)}
                          aria-label={`Archive ${t.title}`}
                          className="p-1.5 rounded-lg border border-sand hover:bg-red-50 text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Upload Modal */}
          {uploadOpen && (
            <div className="fixed inset-0 z-50 bg-obsidian/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
              <form
                onSubmit={handleUploadSubmit}
                className="bg-alabaster border border-sand rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-4 my-auto shadow-2xl"
              >
                <div className="flex items-center justify-between pb-3 border-b border-sand">
                  <h2 className="font-display text-3xl text-obsidian">Upload New Template</h2>
                  <button
                    type="button"
                    onClick={() => setUploadOpen(false)}
                    className="w-9 h-9 rounded-full border border-sand flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] uppercase font-semibold text-inkmuted block mb-1">
                      Template Kind
                    </label>
                    <select
                      value={kind}
                      onChange={(e) =>
                        setKind(e.target.value as 'graphic' | 'video' | 'wedding_invitation')
                      }
                      className="editorial-input"
                    >
                      <option value="graphic">Graphic Template</option>
                      <option value="video">Video Template</option>
                      <option value="wedding_invitation">Wedding Invitation Video</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] uppercase font-semibold text-inkmuted block mb-1">
                      Category
                    </label>
                    <select
                      value={categoryId}
                      onChange={(e) => setCategoryId(e.target.value ? Number(e.target.value) : '')}
                      className="editorial-input"
                    >
                      <option value="">Select category…</option>
                      {categories
                        .filter((c) => c.kind === kind)
                        .map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] uppercase font-semibold text-inkmuted block mb-1">
                    Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Udaipur Royal Mandap Invitation"
                    className="editorial-input"
                  />
                </div>

                <div>
                  <label className="text-[11px] uppercase font-semibold text-inkmuted block mb-1">
                    Description *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="editorial-input resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="text-[10px] uppercase font-semibold text-inkmuted block mb-1">
                      Aspect Ratio
                    </label>
                    <input
                      type="text"
                      value={aspectRatio}
                      onChange={(e) => setAspectRatio(e.target.value)}
                      className="editorial-input font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-semibold text-inkmuted block mb-1">
                      Width (px)
                    </label>
                    <input
                      type="number"
                      value={width}
                      onChange={(e) => setWidth(Number(e.target.value))}
                      className="editorial-input font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-semibold text-inkmuted block mb-1">
                      Height (px)
                    </label>
                    <input
                      type="number"
                      value={height}
                      onChange={(e) => setHeight(Number(e.target.value))}
                      className="editorial-input font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-semibold text-inkmuted block mb-1">
                      Duration (sec)
                    </label>
                    <input
                      type="number"
                      value={durationSec}
                      onChange={(e) => setDurationSec(Number(e.target.value))}
                      className="editorial-input font-mono"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[10px] uppercase font-semibold text-inkmuted block mb-1">
                      Access Tier
                    </label>
                    <select
                      value={accessTier}
                      onChange={(e) =>
                        setAccessTier(
                          e.target.value as 'free' | 'premium' | 'approval_required' | 'unavailable'
                        )
                      }
                      className="editorial-input"
                    >
                      <option value="free">Free</option>
                      <option value="approval_required">Approval Required</option>
                      <option value="premium">Premium (Future Payment)</option>
                      <option value="unavailable">Unavailable</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-semibold text-inkmuted block mb-1">
                      Price (INR)
                    </label>
                    <input
                      type="number"
                      value={priceInr}
                      onChange={(e) => setPriceInr(Number(e.target.value))}
                      className="editorial-input font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-semibold text-inkmuted block mb-1">
                      Publish Status
                    </label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as 'draft' | 'published')}
                      className="editorial-input"
                    >
                      <option value="published">Published</option>
                      <option value="draft">Save as Draft</option>
                    </select>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <label className="border border-dashed border-sand hover:border-brass rounded-2xl p-4 text-center cursor-pointer bg-porcelain">
                    <Upload className="w-5 h-5 text-brassdeep mx-auto mb-1" />
                    <span className="text-xs font-semibold block">Upload Public Thumbnail</span>
                    <span className="text-[10px] text-inksubtle block">
                      {thumbnailFile ? thumbnailFile.name : 'PNG / JPG / WebP'}
                    </span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(e) => {
                        const f = e.target.files?.[0] || null;
                        setThumbnailFile(f);
                        if (f) setThumbPreviewUrl(URL.createObjectURL(f));
                      }}
                      className="hidden"
                    />
                  </label>

                  <label className="border border-dashed border-sand hover:border-brass rounded-2xl p-4 text-center cursor-pointer bg-porcelain">
                    <Upload className="w-5 h-5 text-brassdeep mx-auto mb-1" />
                    <span className="text-xs font-semibold block">
                      Upload Private Source Asset
                    </span>
                    <span className="text-[10px] text-inksubtle block">
                      {sourceFile ? sourceFile.name : 'Stored securely outside public/'}
                    </span>
                    <input
                      type="file"
                      accept="image/*,video/mp4,application/pdf"
                      onChange={(e) => setSourceFile(e.target.files?.[0] || null)}
                      className="hidden"
                    />
                  </label>
                </div>

                <div>
                  <label className="text-[10px] uppercase font-semibold text-inkmuted block mb-1">
                    Tags (comma separated)
                  </label>
                  <input
                    type="text"
                    value={tagsText}
                    onChange={(e) => setTagsText(e.target.value)}
                    className="editorial-input"
                  />
                </div>

                {uploadErr && <p className="text-xs text-red-600 font-medium">{uploadErr}</p>}

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setUploadOpen(false)}
                    className="px-5 py-2.5 rounded-full border border-sand text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2.5 rounded-full bg-obsidian text-porcelain text-xs uppercase tracking-[0.16em] font-semibold cursor-pointer disabled:opacity-60"
                  >
                    {submitting ? 'Uploading…' : 'Save Template'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}
    </AdminShell>
  );
}
