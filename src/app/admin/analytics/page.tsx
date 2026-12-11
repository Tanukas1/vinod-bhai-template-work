'use client';

import { Download, HardDrive } from 'lucide-react';
import { useEffect, useState } from 'react';
import AdminShell from '@/components/admin/AdminShell';

interface AnalyticsPayload {
  byKind: { kind: string; count: number; total_views: number; total_downloads: number }[];
  byTier: { access_tier: string; count: number }[];
  storage: { fileCount: number; totalBytes: number; totalMb: number };
}

export default function AdminAnalyticsPage() {
  const [data, setData] = useState<AnalyticsPayload | null>(null);

  useEffect(() => {
    fetch('/api/admin/analytics')
      .then((r) => r.json())
      .then((d) => {
        if (!d.error) setData(d);
      })
      .catch(() => {});
  }, []);

  return (
    <AdminShell
      title="Analytics, Storage & Reports"
      subtitle="Platform usage breakdown, private storage footprint, and permission-gated CSV exports"
    >
      {() => (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-3">
            <a
              href="/api/admin/analytics?export=users"
              className="inline-flex items-center gap-2 bg-obsidian text-porcelain px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.16em] font-semibold"
            >
              <Download className="w-3.5 h-3.5 text-brasslight" />
              <span>Export Users CSV</span>
            </a>
            <a
              href="/api/admin/analytics?export=downloads"
              className="inline-flex items-center gap-2 bg-alabaster border border-sand hover:border-obsidian text-obsidian px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.16em] font-semibold"
            >
              <Download className="w-3.5 h-3.5 text-brassdeep" />
              <span>Export Downloads CSV</span>
            </a>
          </div>

          {!data ? (
            <div className="py-12 text-center text-sm text-inksubtle">Loading analytics…</div>
          ) : (
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="bg-alabaster border border-sand rounded-2xl p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-2xl text-obsidian">Private Storage Usage</h2>
                  <HardDrive className="w-5 h-5 text-brassdeep" />
                </div>
                <div className="font-display text-4xl font-semibold text-obsidian">
                  {data.storage.totalMb} MB
                </div>
                <p className="text-xs text-inkmuted">
                  {data.storage.fileCount} protected source files inside{' '}
                  <code className="font-mono">storage/private_templates/</code>
                </p>
              </div>

              <div className="bg-alabaster border border-sand rounded-2xl p-6 space-y-3">
                <h2 className="font-display text-2xl text-obsidian">Templates By Format</h2>
                <div className="divide-y divide-sand text-xs">
                  {data.byKind.map((k) => (
                    <div key={k.kind} className="py-2.5 flex justify-between">
                      <span className="font-semibold capitalize">{k.kind.replace('_', ' ')}</span>
                      <span className="font-mono text-inkmuted">
                        {k.count} templates · {k.total_views} views · {k.total_downloads} dl
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-alabaster border border-sand rounded-2xl p-6 space-y-3">
                <h2 className="font-display text-2xl text-obsidian">Templates By Access Tier</h2>
                <div className="divide-y divide-sand text-xs">
                  {data.byTier.map((t) => (
                    <div key={t.access_tier} className="py-2.5 flex justify-between">
                      <span className="font-semibold capitalize">
                        {t.access_tier.replace('_', ' ')}
                      </span>
                      <span className="font-mono font-semibold">{t.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </AdminShell>
  );
}
