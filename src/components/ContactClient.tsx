'use client';

import { ArrowRight, Check, Loader2, Send } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { SITE_CONFIG } from '@/data/siteData';
import { Reveal } from '@/components/ui/MotionPrimitives';

type RequiredField =
  | 'bride_name'
  | 'groom_name'
  | 'phone'
  | 'email'
  | 'wedding_date'
  | 'city'
  | 'service';

export default function ContactClient({ initialItems }: { initialItems?: string }) {
  const [formData, setFormData] = useState({
    bride_name: '',
    groom_name: '',
    phone: '',
    email: '',
    wedding_date: '',
    city: '',
    service: '',
    budget: '',
    source: '',
    message: initialItems ? `Interested in: ${initialItems}` : '',
  });

  const [errors, setErrors] = useState<Partial<Record<RequiredField, boolean>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const successRef = useRef<HTMLDivElement>(null);
  const fieldRefs = useRef<Partial<Record<RequiredField, HTMLElement | null>>>({});

  useEffect(() => {
    if (submitted && successRef.current) {
      successRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [submitted]);

  const handleFieldChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (field in errors) {
      setErrors((prev) => ({ ...prev, [field]: false }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    const requiredKeys: RequiredField[] = [
      'bride_name',
      'groom_name',
      'phone',
      'email',
      'wedding_date',
      'city',
      'service',
    ];
    const nextErrors: Partial<Record<RequiredField, boolean>> = {};
    let firstInvalid: RequiredField | null = null;

    for (const key of requiredKeys) {
      if (!formData[key].trim()) {
        nextErrors[key] = true;
        if (!firstInvalid) firstInvalid = key;
      }
    }

    if (firstInvalid) {
      setErrors(nextErrors);
      const el = fieldRefs.current[firstInvalid];
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceForm: 'contact',
          ...formData,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error || 'Please check your details and try again.');
        setSubmitting(false);
        return;
      }
      setSubmitting(false);
      setSubmitted(true);
    } catch {
      setServerError('Unable to send enquiry right now. Please WhatsApp us or try again.');
      setSubmitting(false);
    }
  };

  return (
    <Reveal className="bg-pure border border-champagne/30 rounded-2xl p-6 sm:p-10 shadow-[0_24px_60px_-32px_rgba(34,29,27,0.12)]">
      {!submitted ? (
        <form id="contactForm" onSubmit={handleSubmit} noValidate className="space-y-5">
          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="bride_name"
                className="block text-[11px] uppercase tracking-[0.2em] font-semibold text-inkmuted mb-2"
              >
                Bride&apos;s Name <span className="text-garnet">*</span>
              </label>
              <input
                ref={(el) => {
                  fieldRefs.current.bride_name = el;
                }}
                className={`editorial-input ${errors.bride_name ? 'editorial-input-error' : ''}`}
                type="text"
                id="bride_name"
                name="bride_name"
                placeholder="Priya"
                required
                value={formData.bride_name}
                onChange={(e) => handleFieldChange('bride_name', e.target.value)}
              />
            </div>

            <div>
              <label
                htmlFor="groom_name"
                className="block text-[11px] uppercase tracking-[0.2em] font-semibold text-inkmuted mb-2"
              >
                Groom&apos;s Name <span className="text-garnet">*</span>
              </label>
              <input
                ref={(el) => {
                  fieldRefs.current.groom_name = el;
                }}
                className={`editorial-input ${errors.groom_name ? 'editorial-input-error' : ''}`}
                type="text"
                id="groom_name"
                name="groom_name"
                placeholder="Rahul"
                required
                value={formData.groom_name}
                onChange={(e) => handleFieldChange('groom_name', e.target.value)}
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="phone"
                className="block text-[11px] uppercase tracking-[0.2em] font-semibold text-inkmuted mb-2"
              >
                WhatsApp / Phone <span className="text-garnet">*</span>
              </label>
              <input
                ref={(el) => {
                  fieldRefs.current.phone = el;
                }}
                className={`editorial-input ${errors.phone ? 'editorial-input-error' : ''}`}
                type="tel"
                id="phone"
                name="phone"
                placeholder="+91 98765 43210"
                required
                value={formData.phone}
                onChange={(e) => handleFieldChange('phone', e.target.value)}
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="block text-[11px] uppercase tracking-[0.2em] font-semibold text-inkmuted mb-2"
              >
                Email Address <span className="text-garnet">*</span>
              </label>
              <input
                ref={(el) => {
                  fieldRefs.current.email = el;
                }}
                className={`editorial-input ${errors.email ? 'editorial-input-error' : ''}`}
                type="email"
                id="email"
                name="email"
                placeholder="you@gmail.com"
                required
                value={formData.email}
                onChange={(e) => handleFieldChange('email', e.target.value)}
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="wedding_date"
                className="block text-[11px] uppercase tracking-[0.2em] font-semibold text-inkmuted mb-2"
              >
                Wedding Date <span className="text-garnet">*</span>
              </label>
              <input
                ref={(el) => {
                  fieldRefs.current.wedding_date = el;
                }}
                className={`editorial-input ${errors.wedding_date ? 'editorial-input-error' : ''}`}
                type="date"
                id="wedding_date"
                name="wedding_date"
                required
                value={formData.wedding_date}
                onChange={(e) => handleFieldChange('wedding_date', e.target.value)}
              />
            </div>

            <div>
              <label
                htmlFor="city"
                className="block text-[11px] uppercase tracking-[0.2em] font-semibold text-inkmuted mb-2"
              >
                Wedding City <span className="text-garnet">*</span>
              </label>
              <input
                ref={(el) => {
                  fieldRefs.current.city = el;
                }}
                className={`editorial-input ${errors.city ? 'editorial-input-error' : ''}`}
                type="text"
                id="city"
                name="city"
                placeholder="Lucknow, Jaipur, Mumbai…"
                required
                value={formData.city}
                onChange={(e) => handleFieldChange('city', e.target.value)}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="service"
              className="block text-[11px] uppercase tracking-[0.2em] font-semibold text-inkmuted mb-2"
            >
              Services Interested In <span className="text-garnet">*</span>
            </label>
            <select
              ref={(el) => {
                fieldRefs.current.service = el;
              }}
              className={`editorial-input cursor-pointer ${
                errors.service ? 'editorial-input-error' : ''
              }`}
              id="service"
              name="service"
              required
              value={formData.service}
              onChange={(e) => handleFieldChange('service', e.target.value)}
            >
              <option value="" disabled>
                Select a service…
              </option>
              <optgroup label="Videography">
                <option>Wedding Film</option>
                <option>Pre-Wedding Shoot</option>
                <option>Wedding Highlight Reel</option>
                <option>Same-Day Edit</option>
                <option>Drone Coverage</option>
                <option>Instagram Reels</option>
                <option>Full Wedding Package (Silver)</option>
                <option>Full Wedding Package (Gold)</option>
                <option>Full Wedding Package (Platinum)</option>
              </optgroup>
              <optgroup label="Custom Creation">
                <option>3D Invitation</option>
                <option>Moving Caricature</option>
                <option>Custom Stationery</option>
                <option>Acrylic Cards</option>
                <option>Custom Candles</option>
                <option>Wedding Journal</option>
                <option>Custom Creation Package</option>
              </optgroup>
              <option>Multiple / Not Sure Yet</option>
            </select>
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="budget"
                className="block text-[11px] uppercase tracking-[0.2em] font-semibold text-inkmuted mb-2"
              >
                Approximate Budget
              </label>
              <select
                className="editorial-input cursor-pointer"
                id="budget"
                name="budget"
                value={formData.budget}
                onChange={(e) => handleFieldChange('budget', e.target.value)}
              >
                <option value="" disabled>
                  Select a range…
                </option>
                <option>Under ₹50,000</option>
                <option>₹50,000 – ₹1,00,000</option>
                <option>₹1,00,000 – ₹2,00,000</option>
                <option>₹2,00,000 – ₹5,00,000</option>
                <option>₹5,00,000+</option>
                <option>Let&apos;s Talk</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="source"
                className="block text-[11px] uppercase tracking-[0.2em] font-semibold text-inkmuted mb-2"
              >
                How did you hear about us?
              </label>
              <select
                className="editorial-input cursor-pointer"
                id="source"
                name="source"
                value={formData.source}
                onChange={(e) => handleFieldChange('source', e.target.value)}
              >
                <option value="" disabled>
                  Select…
                </option>
                <option>Instagram</option>
                <option>YouTube</option>
                <option>Google Search</option>
                <option>WedMeGood / JustDial</option>
                <option>Friend / Family Referral</option>
                <option>Attended a VIWeds Wedding</option>
                <option>Other</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="message"
              className="block text-[11px] uppercase tracking-[0.2em] font-semibold text-inkmuted mb-2"
            >
              Tell Us Your Vision
            </label>
            <textarea
              className="editorial-input resize-none"
              id="message"
              name="message"
              rows={4}
              placeholder="Share your wedding theme, venue, number of functions, and any special requirements…"
              value={formData.message}
              onChange={(e) => handleFieldChange('message', e.target.value)}
            />
          </div>

          {Object.values(errors).some(Boolean) && (
            <div
              role="alert"
              className="rounded-xl bg-garnettint border border-garnet/25 px-4 py-3 text-xs font-medium text-garnet"
            >
              Please complete all highlighted required fields before submitting.
            </div>
          )}

          {serverError && (
            <div
              role="alert"
              className="rounded-xl bg-garnettint border border-garnet/25 px-4 py-3 text-xs font-medium text-garnet"
            >
              {serverError}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            id="submitBtn"
            className="w-full inline-flex items-center justify-center gap-2.5 bg-obsidian hover:bg-charcoal disabled:opacity-70 text-porcelain px-8 py-4 rounded-full text-xs uppercase tracking-[0.2em] font-semibold transition-all duration-300 shadow-[0_14px_32px_-14px_rgba(18,18,20,0.45)] cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Sending Enquiry…</span>
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5" />
                <span>Send My Enquiry</span>
              </>
            )}
          </button>
        </form>
      ) : (
        <div id="successMsg" ref={successRef} className="py-10 text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-ivory border border-champagne/40 text-garnet flex items-center justify-center mb-5">
            <Check className="w-7 h-7" />
          </div>
          <h3 className="font-display text-3xl font-medium text-ink">Enquiry Sent!</h3>
          <p className="mt-3 text-sm sm:text-base text-inkmuted max-w-md mx-auto leading-relaxed">
            Thank you for reaching out to AUREL Studio. Our team will respond within 24 hours.
          </p>
          <a
            href={SITE_CONFIG.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-7 inline-flex items-center gap-2 bg-obsidian hover:bg-charcoal text-porcelain px-7 py-3.5 rounded-full text-xs uppercase tracking-[0.2em] font-semibold transition-all"
          >
            <i className="fa-brands fa-instagram text-sm" />
            <span>Follow AUREL</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      )}
    </Reveal>
  );
}
