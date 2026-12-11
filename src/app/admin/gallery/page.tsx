'use client';

import { Eye, Home, Image as ImageIcon, Plus, Store, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import AdminShell from '@/components/admin/AdminShell';

interface GalleryRow {
  id: number;
  slug: string;
  title: string;
  category: string;
  description: string;
  dimensions: string;
  image_url: string;
  show_in_gallery: number;
  show_in_homepage: number;
  show_in_marketplace: number;
  is_featured: number;
  status: 'draft' | 'published' | 'archived';
  views_count: number;
  created_at: string;
}

const IMAGE_PRESETS = [
  '/images/generated/hero-atelier-luxury.jpg',
  '/images/generated/tpl-luxury-perfume.jpg',
  '/images/generated/tpl-fashion-lookbook.jpg',
  '/images/generated/tpl-arch-gala.jpg',
  '/images/generated/tpl-botanical-invite.jpg',
  '/images/generated/wedding-royal-palace.jpg',
  '/images/generated/wedding-haldi-floral.jpg',
  '/images/generated/wedding-sangeet-evening.jpg',
];

export default function AdminGalleryPage() {
  const [items, setItems] = useState<GalleryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Invitations');
  const [dimensions, setDimensions] = useState('1080 × 1350 px');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('Luxury, Editorial');
  const [imageUrl, setImageUrl] = useState(IMAGE_PRESETS[0]);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [showInGallery, setShowInGallery] = useState(true);
  const [showInHomepage, setShowInHomepage] = useState(true);
  const [showInMarketplace, setShowInMarketplace] = useState(true);
  const [isFeatured, setIsFeatured] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch('/api/admin/gallery');
    if (res.ok) {
      const data = await res.json();
      setItems(data.items || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const raf = requestAnimationFrame(() => void load());
    return () => cancelAnimationFrame(raf);
  }, [load]);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = new FormData();
    form.append(
      'metadata',
      JSON.stringify({
        title,
        category,
        dimensions,
        description,
        tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
        imageUrl,
        showInGallery,
        showInHomepage,
        showInMarketplace,
        isFeatured,
        status: 'published',
      })
    );
    if (imageFile) form.append('imageFile', imageFile);

    const res = await fetch('/api/admin/gallery', { method: 'POST', body: form });
    if (res.ok) {
      setModalOpen(false);
      setTitle('');
      setDescription('');
      setImageFile(null);
      notify('Gallery artwork published to public showcase.');
      await load();
    }
  };

  const handleToggle = async (item: GalleryRow, field: 'show_in_gallery' | 'show_in_homepage' | 'show_in_marketplace' | 'is_featured') => {
    await fetch('/api/admin/gallery', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: item.id, [field]: item[field] ? 0 : 1 }),
    });
    await load();
  };

  const handleDelete = async (id: number) => {
    await fetch(`/api/admin/gallery?id=${id}`, { method: 'DELETE' });
    notify('Gallery item archived.');
    await load();
  };

  return (
    <AdminShell
      title="Gallery & Showcase CMS"
      subtitle="Upload artwork & control visibility across Gallery, Homepage, and Marketplace"
    >
      {() => (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-inkmuted">
              Showing {items.length} gallery plates stored in MySQL (`gallery_items`).
            </p>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2 bg-obsidian text-porcelain px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.16em] font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4 text-brasslight" />
              <span>Upload Gallery Artwork</span>
            </button>
          </div>

          {toast && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs text-emerald-900">
              {toast}
            </div>
          )}

          {loading ? (
            <div className="py-12 text-center text-sm text-inkmuted">Loading gallery CMS…</div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {items.map((item) => (
                <div key={item.id} className="bg-alabaster border border-sand rounded-2xl overflow-hidden flex flex-col justify-between">
                  <div>
                    <div className="aspect-[4/3] bg-stone relative">
                      <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
                      <span className="absolute top-2.5 left-2.5 bg-obsidian/85 text-porcelain text-[10px] uppercase tracking-[0.14em] px-2.5 py-0.5 rounded-full">
                        {item.status}
                      </span>
                    </div>
                    <div className="p-4 space-y-2">
                      <div className="text-[10px] uppercase tracking-[0.16em] text-brassdeep font-semibold">
                        {item.category} · {item.dimensions}
                      </div>
                      <h3 className="font-display text-xl text-obsidian">{item.title}</h3>
                      <p className="text-xs text-inkmuted line-clamp-2">{item.description}</p>
                    </div>
                  </div>

                  <div className="p-4 pt-3 border-t border-sand space-y-3">
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { field: 'show_in_gallery' as const, label: 'Gallery', icon: ImageIcon },
                        { field: 'show_in_homepage' as const, label: 'Homepage', icon: Home },
                        { field: 'show_in_marketplace' as const, label: 'Marketplace', icon: Store },
                        { field: 'is_featured' as const, label: 'Featured', icon: Eye },
                      ].map((t) => {
                        const active = Boolean(item[t.field]);
                        return (
                          <button
                            key={t.field}
                            type="button"
                            onClick={() => void handleToggle(item, t.field)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold cursor-pointer ${
                              active
                                ? 'bg-obsidian text-brasslight'
                                : 'bg-stone text-inkmuted'
                            }`}
                          >
                            <t.icon className="w-3 h-3" />
                            <span>{t.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center justify-between text-xs text-inksubtle">
                      <span className="font-mono">{item.views_count} views</span>
                      <button
                        type="button"
                        onClick={() => void handleDelete(item.id)}
                        className="text-red-700 hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {modalOpen && (
            <div className="fixed inset-0 z-50 bg-obsidian/70 flex items-center justify-center p-4">
              <form
                onSubmit={handleCreate}
                className="bg-porcelain border border-sand rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-2xl text-obsidian">Add Gallery Artwork</h2>
                  <button type="button" onClick={() => setModalOpen(false)} className="cursor-pointer">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <input
                  type="text"
                  required
                  placeholder="Artwork title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-sand bg-alabaster text-sm"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-sand bg-alabaster text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Dimensions (e.g. 1080 × 1350 px)"
                    value={dimensions}
                    onChange={(e) => setDimensions(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-sand bg-alabaster text-sm"
                  />
                </div>
                <textarea
                  rows={2}
                  required
                  placeholder="Curatorial description..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-sand bg-alabaster text-sm"
                />
                <input
                  type="text"
                  placeholder="Tags (comma separated)"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-sand bg-alabaster text-sm"
                />
                <div className="space-y-2">
                  <label className="block text-[11px] uppercase font-semibold text-inkmuted">
                    Upload Image File OR Select Preset
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                    className="w-full text-xs"
                  />
                  <select
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-sand bg-alabaster text-xs"
                  >
                    {IMAGE_PRESETS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={showInGallery} onChange={(e) => setShowInGallery(e.target.checked)} />
                    <span>Show in Gallery</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={showInHomepage} onChange={(e) => setShowInHomepage(e.target.checked)} />
                    <span>Show on Homepage</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={showInMarketplace} onChange={(e) => setShowInMarketplace(e.target.checked)} />
                    <span>Show in Marketplace</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />
                    <span>Mark Featured</span>
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full bg-obsidian text-porcelain py-3 rounded-full text-xs uppercase tracking-[0.18em] font-semibold cursor-pointer"
                >
                  Publish to Gallery
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </AdminShell>
  );
}
