'use client';

import { CheckCircle, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import AdminShell from '@/components/admin/AdminShell';

interface CategoryRow {
  id: number;
  slug: string;
  name: string;
  kind: 'graphic' | 'video' | 'wedding_invitation';
  description: string | null;
  sort_order: number;
  is_active: number;
  template_count: number;
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [kindFilter, setKindFilter] = useState<'all' | 'graphic' | 'video' | 'wedding_invitation'>('all');
  const [name, setName] = useState('');
  const [kind, setKind] = useState<'graphic' | 'video' | 'wedding_invitation'>('wedding_invitation');
  const [desc, setDesc] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/categories');
    if (res.ok) {
      const data = await res.json();
      setCategories(data.categories || []);
    }
  }, []);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      load();
    });
    return () => cancelAnimationFrame(raf);
  }, [load]);

  const notify = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(null), 2600);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, kind, description: desc }),
    });
    if (res.ok) {
      setName('');
      setDesc('');
      notify('Category created.');
      load();
    }
  };

  const toggleActive = async (c: CategoryRow) => {
    await fetch('/api/admin/categories', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: c.id, is_active: !c.is_active }),
    });
    notify('Category status updated.');
    load();
  };

  const handleDelete = async (id: number) => {
    await fetch(`/api/admin/categories?id=${id}`, { method: 'DELETE' });
    notify('Category removed.');
    load();
  };

  const visible = categories.filter((c) => kindFilter === 'all' || c.kind === kindFilter);

  return (
    <AdminShell title="Category Management" subtitle="Organize graphic, video, and wedding invitation categories">
      {() => (
        <div className="space-y-6">
          {toast && (
            <div className="rounded-2xl bg-obsidian text-porcelain px-5 py-3 text-xs font-semibold flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-brasslight" />
              <span>{toast}</span>
            </div>
          )}

          <div className="grid lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 space-y-4">
              <div className="flex flex-wrap gap-2">
                {(['all', 'graphic', 'video', 'wedding_invitation'] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setKindFilter(k)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold capitalize cursor-pointer ${
                      kindFilter === k
                        ? 'bg-obsidian text-porcelain'
                        : 'bg-alabaster border border-sand text-inkmuted'
                    }`}
                  >
                    {k.replace('_', ' ')}
                  </button>
                ))}
              </div>

              <div className="bg-alabaster border border-sand rounded-2xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-stone border-b border-sand text-[10px] uppercase tracking-[0.18em] text-inksubtle">
                    <tr>
                      <th className="py-3.5 px-4">Category</th>
                      <th className="py-3.5 px-4">Kind</th>
                      <th className="py-3.5 px-4">Templates</th>
                      <th className="py-3.5 px-4">Visibility</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sand">
                    {visible.map((c) => (
                      <tr key={c.id} className="hover:bg-porcelain">
                        <td className="py-3 px-4 font-semibold text-ink">{c.name}</td>
                        <td className="py-3 px-4 capitalize text-inkmuted">{c.kind.replace('_', ' ')}</td>
                        <td className="py-3 px-4 font-mono">{c.template_count}</td>
                        <td className="py-3 px-4">
                          <button
                            type="button"
                            onClick={() => toggleActive(c)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold cursor-pointer ${
                              c.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-stone text-inksubtle'
                            }`}
                          >
                            {c.is_active ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                            <span>{c.is_active ? 'Active' : 'Hidden'}</span>
                          </button>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleDelete(c.id)}
                            className="p-1.5 rounded-lg hover:bg-red-50 text-red-600 cursor-pointer"
                            aria-label={`Delete ${c.name}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <form
              onSubmit={handleAdd}
              className="lg:col-span-4 bg-alabaster border border-sand rounded-2xl p-6 space-y-4"
            >
              <h2 className="font-display text-2xl text-obsidian flex items-center gap-2">
                <Plus className="w-5 h-5 text-brassdeep" />
                <span>Add Category</span>
              </h2>
              <div>
                <label className="text-[11px] uppercase font-semibold text-inkmuted block mb-1">
                  Category Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="editorial-input"
                />
              </div>
              <div>
                <label className="text-[11px] uppercase font-semibold text-inkmuted block mb-1">
                  Marketplace Type
                </label>
                <select
                  value={kind}
                  onChange={(e) =>
                    setKind(e.target.value as 'graphic' | 'video' | 'wedding_invitation')
                  }
                  className="editorial-input"
                >
                  <option value="graphic">Graphic Design</option>
                  <option value="video">Video &amp; Motion</option>
                  <option value="wedding_invitation">Wedding Invitation</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] uppercase font-semibold text-inkmuted block mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  className="editorial-input resize-none"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-obsidian text-porcelain py-3 rounded-full text-xs uppercase tracking-[0.18em] font-semibold cursor-pointer"
              >
                Create Category
              </button>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
