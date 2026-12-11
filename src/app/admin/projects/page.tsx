'use client';

import { Film, FolderHeart, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import AdminShell from '@/components/admin/AdminShell';

interface ProjectRow {
  id: number;
  title: string;
  kind: string;
  render_status: string;
  user_name: string;
  user_email: string;
  template_title: string | null;
  updated_at: string;
}

interface RenderJobRow {
  id: number;
  template_title: string | null;
  user_name: string;
  status: string;
  progress_pct: number;
  aspect_ratio: string;
  error_message: string | null;
  created_at: string;
}

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const [renderJobs, setRenderJobs] = useState<RenderJobRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch('/api/admin/projects');
    if (res.ok) {
      const data = await res.json();
      setProjects(data.projects || []);
      setRenderJobs(data.renderJobs || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const raf = requestAnimationFrame(() => void load());
    return () => cancelAnimationFrame(raf);
  }, [load]);

  const handleDelete = async (id: number) => {
    await fetch(`/api/admin/projects?id=${id}`, { method: 'DELETE' });
    await load();
  };

  return (
    <AdminShell
      title="Customer Projects & Render Queue"
      subtitle="Audit saved wedding/graphic projects and monitor background FFmpeg render jobs"
    >
      {() => (
        <div className="space-y-8">
          <div className="bg-alabaster border border-sand rounded-2xl p-6">
            <h2 className="font-display text-2xl text-obsidian mb-4 flex items-center gap-2">
              <Film className="w-5 h-5 text-brassdeep" />
              <span>Video Render Queue ({renderJobs.length})</span>
            </h2>
            {loading ? (
              <p className="text-xs text-inkmuted">Loading render queue…</p>
            ) : renderJobs.length === 0 ? (
              <p className="text-xs text-inkmuted">No MP4 render jobs queued yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-sand text-[10px] uppercase tracking-[0.16em] text-inksubtle">
                    <tr>
                      <th className="py-2 pr-4">Job</th>
                      <th className="py-2 pr-4">Customer</th>
                      <th className="py-2 pr-4">Template</th>
                      <th className="py-2 pr-4">Aspect</th>
                      <th className="py-2 pr-4">Status</th>
                      <th className="py-2 pr-4">Diagnostics</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sand">
                    {renderJobs.map((j) => (
                      <tr key={j.id}>
                        <td className="py-3 pr-4 font-mono">#{j.id}</td>
                        <td className="py-3 pr-4">{j.user_name}</td>
                        <td className="py-3 pr-4">{j.template_title || 'Template'}</td>
                        <td className="py-3 pr-4 font-mono">{j.aspect_ratio}</td>
                        <td className="py-3 pr-4">
                          <span className="px-2 py-0.5 rounded-full bg-stone font-mono text-[10px] uppercase">
                            {j.status} ({j.progress_pct}%)
                          </span>
                        </td>
                        <td className="py-3 pr-4 text-inkmuted max-w-xs truncate">
                          {j.error_message || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="bg-alabaster border border-sand rounded-2xl p-6">
            <h2 className="font-display text-2xl text-obsidian mb-4 flex items-center gap-2">
              <FolderHeart className="w-5 h-5 text-brassdeep" />
              <span>Saved Customer Projects ({projects.length})</span>
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-sand text-[10px] uppercase tracking-[0.16em] text-inksubtle">
                  <tr>
                    <th className="py-2 pr-4">Title</th>
                    <th className="py-2 pr-4">Customer</th>
                    <th className="py-2 pr-4">Kind</th>
                    <th className="py-2 pr-4">Status</th>
                    <th className="py-2 pr-4">Updated</th>
                    <th className="py-2">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand">
                  {projects.map((p) => (
                    <tr key={p.id}>
                      <td className="py-3 pr-4 font-medium text-obsidian">{p.title}</td>
                      <td className="py-3 pr-4 text-inkmuted">{p.user_name} ({p.user_email})</td>
                      <td className="py-3 pr-4 uppercase font-mono text-[10px]">{p.kind}</td>
                      <td className="py-3 pr-4">{p.render_status}</td>
                      <td className="py-3 pr-4 font-mono">{new Date(p.updated_at).toLocaleDateString()}</td>
                      <td className="py-3">
                        <button
                          type="button"
                          onClick={() => void handleDelete(p.id)}
                          className="text-red-700 hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
