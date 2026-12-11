'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  Check,
  Clock,
  Copy,
  Download,
  Film,
  Lock,
  Music,
  Pause,
  Play,
  Send,
  Share2,
  Sparkles,
  Star,
} from 'lucide-react';
import { useEffect, useState } from 'react';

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

interface EditableField {
  id: number;
  field_key: string;
  field_label: string;
  field_type: string;
}

interface Review {
  id: number;
  rating: number;
  comment: string;
  full_name: string;
  created_at: string;
}

interface WeddingTemplateDetail {
  id: number;
  slug: string;
  title: string;
  category_name: string;
  description: string;
  aspect_ratio: string;
  width: number;
  height: number;
  resolution_label: string;
  duration_sec: number;
  fps: number;
  audio_track: string;
  access_tier: 'free' | 'premium' | 'approval_required' | 'unavailable';
  price_inr: string;
  allow_preview: number;
  allow_editing: number;
  allow_download: number;
  watermark_preview: number;
  thumbnail_url: string;
  scenes_json: string | Scene[];
}

export default function WeddingInvitationDetailPage() {
  const params = useParams<{ id: string }>();
  const [template, setTemplate] = useState<WeddingTemplateDetail | null>(null);
  const [fields, setFields] = useState<EditableField[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [similar, setSimilar] = useState<WeddingTemplateDetail[]>([]);
  const [loading, setLoading] = useState(true);

  const [playing, setPlaying] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const [copied, setCopied] = useState(false);

  // Download check / request state
  const [requestNote, setRequestNote] = useState('');
  const [accessMsg, setAccessMsg] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [reviewMsg, setReviewMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/templates/${params.id}`)
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        setTemplate(data.template || null);
        setFields(data.editableFields || []);
        setReviews(data.reviews || []);
        setSimilar(data.similar || []);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [params.id]);

  const scenes: Scene[] = (() => {
    if (!template?.scenes_json) return [];
    if (Array.isArray(template.scenes_json)) return template.scenes_json;
    try {
      return JSON.parse(template.scenes_json);
    } catch {
      return [];
    }
  })();

  useEffect(() => {
    if (!playing || !template) return;
    const t = setInterval(() => {
      setElapsed((prev) => {
        const next = prev + 0.2;
        return next >= template.duration_sec ? 0 : Number(next.toFixed(1));
      });
    }, 200);
    return () => clearInterval(t);
  }, [playing, template]);

  if (loading) {
    return (
      <div className="min-h-screen bg-obsidian text-porcelain pt-32 text-center text-sm">
        Loading wedding invitation details…
      </div>
    );
  }

  if (!template) {
    return (
      <div className="min-h-screen bg-obsidian text-porcelain pt-32 text-center px-5">
        <h1 className="font-display text-4xl mb-4">Invitation Not Found</h1>
        <Link href="/wedding-invitations" className="text-brasslight underline text-sm">
          Return to Wedding Invitation Marketplace
        </Link>
      </div>
    );
  }

  const activeScene =
    scenes.find((s) => elapsed >= s.startSec && elapsed < s.startSec + s.durationSec) || scenes[0];

  const renderTemplateText = (raw: string) =>
    raw
      .replace('{{family_names}}', 'Mrs. Meera & Mr. Rajesh Khanna')
      .replace('{{bride_name}}', 'Aanya')
      .replace('{{groom_name}}', 'Vikram')
      .replace('{{wedding_date}}', 'December 19, 2026')
      .replace('{{wedding_time}}', '7:30 PM')
      .replace('{{venue_name}}', 'The Oberoi Udaivilas')
      .replace('{{venue_address}}', 'Udaipur, Rajasthan')
      .replace('{{rsvp_contact}}', '+91 98765 43210');

  const handleCheckDownload = async () => {
    setAccessMsg(null);
    const res = await fetch('/api/downloads/check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ templateId: template.id, format: 'mp4', record: false }),
    });
    const data = await res.json();
    if (res.status === 401) {
      setAccessMsg('Please sign in first to verify download permissions or submit a request.');
      return;
    }
    if (data.allowed) {
      window.location.href = `/api/downloads/file/${template.id}?format=mp4`;
      return;
    }
    setAccessMsg(data.message || data.error);
  };

  const handleRequestApproval = async () => {
    setAccessMsg(null);
    const res = await fetch('/api/downloads/request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        templateId: template.id,
        requestedFormat: 'mp4',
        userNote: requestNote,
      }),
    });
    const data = await res.json();
    setAccessMsg(data.message || data.error);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewMsg(null);
    const res = await fetch('/api/customer/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ templateId: template.id, rating, comment: reviewText }),
    });
    const data = await res.json();
    if (!res.ok) {
      setReviewMsg(data.error || 'Sign in as a customer to submit a review.');
      return;
    }
    setReviewText('');
    setReviewMsg('Thank you! Your review has been published.');
    const refreshed = await fetch(`/api/templates/${template.id}`).then((r) => r.json());
    setReviews(refreshed.reviews || []);
  };

  return (
    <div className="bg-obsidian text-porcelain min-h-screen pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <Link
          href="/wedding-invitations"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] font-semibold text-porcelain/65 hover:text-brasslight mb-8"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Wedding Invitations</span>
        </Link>

        <div className="grid lg:grid-cols-12 gap-10 items-start">
          {/* Left Video Preview Stage */}
          <div className="lg:col-span-6 bg-graphite border border-white/10 rounded-3xl p-6 sm:p-8">
            <div className="flex items-center justify-between text-xs font-mono text-porcelain/65 mb-4">
              <span>
                {template.aspect_ratio} · {template.resolution_label}
              </span>
              <span>
                {elapsed.toFixed(1)}s / {template.duration_sec}.0s
              </span>
            </div>

            <div className="bg-charcoal rounded-2xl p-6 flex items-center justify-center">
              <div
                className="relative overflow-hidden rounded-xl border border-white/15 shadow-2xl w-full"
                style={{
                  aspectRatio: `${template.width} / ${template.height}`,
                  maxWidth: template.aspect_ratio === '9:16' ? '280px' : '540px',
                }}
              >
                <img
                  src={activeScene?.mediaSrc || template.thumbnail_url}
                  alt={template.title}
                  className="w-full h-full object-cover transition-all duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-obsidian/20 to-obsidian/20" />

                {Boolean(template.watermark_preview) && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <span className="font-mono text-xs uppercase tracking-[0.35em] text-white/35 -rotate-12 border border-white/20 px-4 py-1.5 rounded-full">
                      AUREL PROTECTED PREVIEW
                    </span>
                  </div>
                )}

                {activeScene && (
                  <div className="absolute inset-x-0 bottom-7 px-5 text-center">
                    <span
                      className="text-[10px] uppercase tracking-[0.24em] font-semibold block mb-1"
                      style={{ color: activeScene.accentColor || '#DEC08A' }}
                    >
                      {renderTemplateText(activeScene.subline)}
                    </span>
                    <h2 className="font-display italic text-2xl sm:text-3xl text-porcelain">
                      {renderTemplateText(activeScene.headline)}
                    </h2>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-5 space-y-3">
              <input
                type="range"
                min={0}
                max={template.duration_sec}
                step={0.2}
                value={elapsed}
                onChange={(e) => setElapsed(Number(e.target.value))}
                className="w-full accent-brasslight cursor-pointer"
              />
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  className="inline-flex items-center gap-2 bg-porcelain text-obsidian px-4 py-2 rounded-full text-xs font-semibold cursor-pointer"
                >
                  {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{playing ? 'Pause' : 'Play'}</span>
                </button>
                <span className="text-xs font-mono text-brasslight">
                  {activeScene?.label || 'Preview'}
                </span>
              </div>
            </div>
          </div>

          {/* Right Info + Actions */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="bg-graphite border border-white/15 px-3 py-1 rounded-full text-[10px] uppercase tracking-[0.2em] font-semibold text-brasslight">
                  {template.category_name}
                </span>
                <span className="bg-brasslight text-obsidian px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase">
                  {template.access_tier === 'free'
                    ? 'FREE'
                    : template.access_tier === 'premium'
                    ? `PREMIUM · ₹${Number(template.price_inr).toLocaleString('en-IN')}`
                    : template.access_tier.replace('_', ' ')}
                </span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl font-medium text-porcelain leading-tight">
                {template.title}
              </h1>
              <p className="mt-4 text-sm sm:text-base text-porcelain/70 leading-relaxed">
                {template.description}
              </p>
            </div>

            {/* Primary Customize CTA */}
            <div className="flex flex-wrap gap-3">
              {template.allow_editing ? (
                <Link
                  href={`/wedding-invitations/${template.id}/customize`}
                  className="flex-1 min-w-[240px] inline-flex items-center justify-center gap-2 bg-brasslight hover:bg-porcelain text-obsidian px-7 py-4 rounded-full text-xs uppercase tracking-[0.2em] font-semibold transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>PERSONALIZE THIS INVITATION</span>
                </Link>
              ) : (
                <div className="flex-1 inline-flex items-center justify-center gap-2 bg-graphite border border-white/15 text-porcelain/60 px-6 py-4 rounded-full text-xs">
                  <Lock className="w-4 h-4" />
                  <span>Editing Disabled by Administrator</span>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setElapsed(0);
                  setPlaying(true);
                }}
                className="inline-flex items-center gap-2 px-5 py-4 rounded-full bg-porcelain text-obsidian hover:bg-brasslight text-xs uppercase tracking-[0.16em] font-semibold cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-obsidian" />
                <span>PREVIEW VIDEO</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(window.location.href);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="inline-flex items-center gap-2 px-5 py-4 rounded-full bg-graphite border border-white/15 hover:border-brasslight text-xs font-semibold cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4 text-brasslight" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Link Copied' : 'Share'}</span>
              </button>

              <a
                href={`https://wa.me/?text=${encodeURIComponent(`Check out "${template.title}" on AUREL Studio`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-4 rounded-full bg-graphite border border-white/15 hover:border-brasslight text-xs font-semibold"
                aria-label="Share on WhatsApp"
              >
                <Share2 className="w-4 h-4 text-brasslight" />
              </a>
            </div>

            {/* Access & Download Control Box */}
            <div className="bg-graphite border border-white/10 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-[0.22em] font-semibold text-brasslight">
                  Template Access &amp; Download Policy
                </span>
                <Download className="w-4 h-4 text-porcelain/50" />
              </div>

              {template.access_tier === 'free' && Boolean(template.allow_download) && (
                <div className="space-y-3">
                  <p className="text-xs text-porcelain/70">
                    This template is <strong>Free</strong> for registered creators. Customize your
                    names, venue, and photos in the studio, or download the master template asset
                    directly when authorized.
                  </p>
                  <button
                    type="button"
                    onClick={handleCheckDownload}
                    className="inline-flex items-center gap-2 bg-porcelain text-obsidian px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Source Asset</span>
                  </button>
                </div>
              )}

              {template.access_tier === 'premium' && (
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 text-xs font-semibold text-brasslight">
                    <Lock className="w-3.5 h-3.5" />
                    <span>Premium Template — Payment Gateway Integration Pending</span>
                  </div>
                  <p className="text-xs text-porcelain/65">
                    You can preview and customize this invitation freely in draft mode. Paid
                    downloads require verified payment once Razorpay / payment gateway integration
                    is activated.
                  </p>
                </div>
              )}

              {template.access_tier === 'approval_required' && (
                <div className="space-y-3">
                  <p className="text-xs text-porcelain/70">
                    This exclusive invitation requires <strong>Administrator Approval</strong>{' '}
                    before download.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={requestNote}
                      onChange={(e) => setRequestNote(e.target.value)}
                      placeholder="Optional note (e.g., Wedding date & city)"
                      className="flex-1 bg-charcoal border border-white/15 rounded-full px-4 py-2 text-xs text-porcelain"
                    />
                    <button
                      type="button"
                      onClick={handleRequestApproval}
                      className="inline-flex items-center justify-center gap-1.5 bg-brasslight text-obsidian px-5 py-2 rounded-full text-xs font-semibold cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Request Download Access</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={handleCheckDownload}
                    className="text-xs underline text-porcelain/75 hover:text-brasslight cursor-pointer"
                  >
                    Already approved? Download now →
                  </button>
                </div>
              )}

              {(!template.allow_download || template.access_tier === 'unavailable') && (
                <p className="text-xs text-porcelain/65">
                  Downloads are currently disabled by the administrator for this template.
                </p>
              )}

              {accessMsg && (
                <div className="rounded-xl bg-charcoal border border-brasslight/40 px-4 py-2.5 text-xs text-brasslight">
                  {accessMsg}
                </div>
              )}
            </div>

            {/* Specs & Configurable Fields */}
            <div className="bg-graphite border border-white/10 rounded-2xl p-6 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <div className="text-porcelain/50">Aspect Ratio</div>
                  <div className="font-mono font-semibold mt-0.5">{template.aspect_ratio}</div>
                </div>
                <div>
                  <div className="text-porcelain/50">Duration</div>
                  <div className="font-mono font-semibold mt-0.5 inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-brasslight" />
                    {template.duration_sec}s · {template.fps}fps
                  </div>
                </div>
                <div>
                  <div className="text-porcelain/50">Audio Track</div>
                  <div className="font-medium mt-0.5 inline-flex items-center gap-1 truncate">
                    <Music className="w-3.5 h-3.5 text-brasslight shrink-0" />
                    <span className="truncate">{template.audio_track}</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-white/10">
                <div className="text-xs text-porcelain/60 mb-2 flex items-center gap-1.5">
                  <Film className="w-3.5 h-3.5 text-brasslight" />
                  <span>Customizable Fields Configured for This Template ({fields.length}):</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {fields.map((f) => (
                    <span
                      key={f.id}
                      className="text-[11px] px-2.5 py-1 rounded-full bg-charcoal border border-white/10 text-porcelain/80"
                    >
                      {f.field_label}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews & Ratings */}
        <div className="mt-16 pt-12 border-t border-white/10 grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-display text-3xl text-porcelain">
              Couple <em className="italic text-brasslight">Reviews</em> ({reviews.length})
            </h2>
            {reviews.length === 0 ? (
              <p className="text-sm text-porcelain/60">
                No reviews yet for this invitation template. Be the first to share feedback.
              </p>
            ) : (
              reviews.map((r) => (
                <div key={r.id} className="bg-graphite border border-white/10 rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-sm">{r.full_name}</span>
                    <div className="flex gap-1">
                      {Array.from({ length: r.rating }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-brasslight text-brasslight" />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-porcelain/75 leading-relaxed">{r.comment}</p>
                </div>
              ))
            )}
          </div>

          <form
            onSubmit={handleSubmitReview}
            className="lg:col-span-5 bg-graphite border border-white/10 rounded-2xl p-6 space-y-4 h-fit"
          >
            <h3 className="font-display text-2xl text-porcelain">Leave a Review</h3>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  className="cursor-pointer"
                  aria-label={`Rate ${n} stars`}
                >
                  <Star
                    className={`w-5 h-5 ${
                      n <= rating ? 'fill-brasslight text-brasslight' : 'text-porcelain/30'
                    }`}
                  />
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              required
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="Share how this wedding invitation worked for your celebration…"
              className="w-full bg-charcoal border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-porcelain resize-none"
            />
            {reviewMsg && <p className="text-xs text-brasslight">{reviewMsg}</p>}
            <button
              type="submit"
              className="w-full bg-brasslight text-obsidian py-2.5 rounded-full text-xs uppercase tracking-[0.18em] font-semibold cursor-pointer"
            >
              Submit Review
            </button>
          </form>
        </div>

        {similar.length > 0 && (
          <div className="mt-16 pt-12 border-t border-white/10">
            <h2 className="font-display text-3xl text-porcelain mb-6">
              Similar Wedding <em className="italic text-brasslight">Invitations</em>
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {similar.map((s) => (
                <Link
                  key={s.id}
                  href={`/wedding-invitations/${s.slug || s.id}`}
                  className="bg-graphite border border-white/10 hover:border-brasslight/60 rounded-2xl p-3 transition-all"
                >
                  <div className="aspect-[3/4] rounded-xl overflow-hidden bg-charcoal mb-3">
                    <img src={s.thumbnail_url} alt={s.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="text-[10px] uppercase tracking-[0.16em] text-brasslight font-semibold">
                    {s.category_name} · {s.duration_sec}s
                  </div>
                  <div className="font-display text-lg text-porcelain truncate mt-0.5">{s.title}</div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
