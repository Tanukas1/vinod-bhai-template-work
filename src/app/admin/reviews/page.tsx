'use client';

import { Check, MessageSquareHeart, Star, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import AdminShell from '@/components/admin/AdminShell';

interface ReviewRow {
  id: number;
  full_name: string;
  email: string;
  template_title: string;
  rating: number;
  comment: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch('/api/admin/reviews');
    if (res.ok) {
      const data = await res.json();
      setReviews(data.reviews || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const raf = requestAnimationFrame(() => void load());
    return () => cancelAnimationFrame(raf);
  }, [load]);

  const handleModerate = async (id: number, status: 'approved' | 'rejected') => {
    await fetch('/api/admin/reviews', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    await load();
  };

  const handleDelete = async (id: number) => {
    await fetch(`/api/admin/reviews?id=${id}`, { method: 'DELETE' });
    await load();
  };

  return (
    <AdminShell
      title="Reviews & Testimonials Moderation"
      subtitle="Approve or reject customer reviews before displaying on public template pages"
    >
      {() => (
        <div className="bg-alabaster border border-sand rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 font-display text-2xl text-obsidian">
            <MessageSquareHeart className="w-5 h-5 text-brassdeep" />
            <h2>All Template Reviews ({reviews.length})</h2>
          </div>

          {loading ? (
            <p className="text-xs text-inkmuted">Loading reviews…</p>
          ) : reviews.length === 0 ? (
            <p className="text-xs text-inkmuted">No reviews submitted yet.</p>
          ) : (
            <div className="space-y-3">
              {reviews.map((r) => (
                <div key={r.id} className="border border-sand rounded-2xl p-4 bg-porcelain flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-obsidian">{r.full_name}</span>
                      <span className="text-xs text-inkmuted">on {r.template_title}</span>
                      <span className="flex gap-0.5">
                        {Array.from({ length: r.rating }).map((_, idx) => (
                          <Star key={idx} className="w-3 h-3 fill-brass text-brass" />
                        ))}
                      </span>
                    </div>
                    <p className="text-xs text-ink">{r.comment}</p>
                    <div className="text-[10px] font-mono text-inksubtle">
                      Status: {r.status.toUpperCase()} · {new Date(r.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => void handleModerate(r.id, 'approved')}
                      className="inline-flex items-center gap-1 bg-emerald-700 text-white px-3.5 py-1.5 rounded-full text-xs cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" /> Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleModerate(r.id, 'rejected')}
                      className="inline-flex items-center gap-1 bg-amber-700 text-white px-3.5 py-1.5 rounded-full text-xs cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" /> Reject
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(r.id)}
                      className="p-2 text-red-700 hover:bg-red-50 rounded-full cursor-pointer"
                      aria-label="Delete review"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </AdminShell>
  );
}
