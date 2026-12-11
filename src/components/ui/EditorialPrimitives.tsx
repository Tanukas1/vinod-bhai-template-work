'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronRight, Star } from 'lucide-react';
import type { ReactNode } from 'react';
import { CORE_TESTIMONIALS, SITE_CONFIG, type TestimonialItem } from '@/data/siteData';
import { LUXURY_EASE, Reveal, StaggerContainer, StaggerItem } from './MotionPrimitives';

export function Breadcrumbs({
  items,
}: {
  items: { label: string; href?: string }[];
}) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6">
      <ol className="inline-flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-inksubtle font-medium">
        <li>
          <Link href="/" className="hover:text-garnet transition-colors">
            Home
          </Link>
        </li>
        {items.map((item) => (
          <li key={item.label} className="inline-flex items-center gap-2">
            <ChevronRight className="w-3 h-3 text-champagne" aria-hidden="true" />
            {item.href ? (
              <Link href={item.href} className="hover:text-garnet transition-colors">
                {item.label}
              </Link>
            ) : (
              <span className="text-garnet font-semibold">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  accent,
  description,
  action,
  align = 'center',
  className = '',
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  description?: string;
  action?: ReactNode;
  align?: 'center' | 'left';
  className?: string;
}) {
  const isCenter = align === 'center' && !action;

  return (
    <Reveal
      className={`${
        action
          ? 'flex flex-col md:flex-row md:items-end justify-between gap-6'
          : isCenter
          ? 'text-center mx-auto max-w-2xl'
          : 'text-left max-w-2xl'
      } ${className}`}
    >
      <div className={action ? 'max-w-2xl text-left' : ''}>
        <div
          className={`inline-flex items-center gap-3 mb-4 ${
            isCenter ? 'justify-center' : 'justify-start'
          }`}
        >
          <span className="w-8 h-px bg-champagne" aria-hidden="true" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-champagnedeep">
            {eyebrow}
          </span>
          {isCenter && <span className="w-8 h-px bg-champagne" aria-hidden="true" />}
        </div>

        <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.85rem] font-medium text-ink leading-[1.15] tracking-[-0.015em]">
          {title}{' '}
          {accent && <em className="italic font-normal text-garnet">{accent}</em>}
        </h2>

        {description && (
          <p
            className={`mt-4 text-inkmuted text-[15px] sm:text-base leading-relaxed font-normal ${
              isCenter ? 'mx-auto max-w-xl' : 'max-w-xl'
            }`}
          >
            {description}
          </p>
        )}
      </div>

      {action && <div className="shrink-0">{action}</div>}
    </Reveal>
  );
}

export function InnerPageHero({
  breadcrumb,
  eyebrow,
  title,
  accent,
  description,
  metaLabel,
  metaValue,
  actions,
}: {
  breadcrumb: string;
  eyebrow: string;
  title: string;
  accent: string;
  description: string;
  metaLabel?: string;
  metaValue?: string;
  actions?: React.ReactNode;
}) {
  return (
    <section className="relative bg-alabaster pt-32 pb-16 sm:pt-36 sm:pb-20 border-b border-champagne/20 overflow-hidden">
      {/* Subtle light ambient wash */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 88% 18%, rgba(215, 189, 138, 0.16) 0%, transparent 45%), radial-gradient(circle at 12% 85%, rgba(110, 15, 28, 0.04) 0%, transparent 45%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: LUXURY_EASE }}
        >
          <Breadcrumbs items={[{ label: breadcrumb }]} />
        </motion.div>

        <div className="grid lg:grid-cols-12 gap-10 items-end">
          <div className="lg:col-span-8">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.06, ease: LUXURY_EASE }}
              className="inline-flex items-center gap-3 mb-4"
            >
              <span className="w-8 h-px bg-champagne" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.3em] text-champagnedeep">
                {eyebrow}
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.12, ease: LUXURY_EASE }}
              className="font-display text-4xl sm:text-5xl lg:text-6xl font-medium text-obsidian leading-[1.05] tracking-[-0.02em]"
            >
              {title}{' '}
              <em className="italic font-normal text-brassdeep block sm:inline">{accent}</em>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.18, ease: LUXURY_EASE }}
              className="mt-5 text-inkmuted text-base sm:text-lg leading-relaxed max-w-2xl"
            >
              {description}
            </motion.p>

            {actions && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.24, ease: LUXURY_EASE }}
                className="mt-8 flex flex-wrap gap-4"
              >
                {actions}
              </motion.div>
            )}
          </div>

          {metaLabel && metaValue && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.22, ease: LUXURY_EASE }}
              className="lg:col-span-4 lg:text-right"
            >
              <div className="inline-block bg-pure border border-champagne/30 rounded-xl px-6 py-4 shadow-[0_12px_32px_-16px_rgba(34,29,27,0.1)] text-left lg:text-right">
                <div className="text-[10px] uppercase tracking-[0.26em] text-champagnedeep font-semibold">
                  {metaLabel}
                </div>
                <div className="font-display text-2xl text-ink mt-1 italic">{metaValue}</div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}

export function AtelierMarquee({ items }: { items: string[] }) {
  const repeated = [...items, ...items];
  return (
    <div className="overflow-hidden bg-ivory border-y border-champagne/25 py-4 select-none">
      <div className="editorial-marquee items-center">
        {repeated.map((label, idx) => (
          <span
            key={`${label}-${idx}`}
            className="inline-flex items-center gap-8 px-4 font-display italic text-lg sm:text-xl text-inkmuted"
          >
            <span>{label}</span>
            <span className="text-champagne text-xs not-italic" aria-hidden="true">
              ◆
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

export function TestimonialsGrid({
  items = CORE_TESTIMONIALS,
  eyebrow = 'Love Notes',
  title = 'Words From Our',
  accent = 'Couples',
  description = 'Reflections from the families and couples who trusted us with their most cherished celebrations.',
  bgClass = 'bg-ivory',
}: {
  items?: TestimonialItem[];
  eyebrow?: string;
  title?: string;
  accent?: string;
  description?: string;
  bgClass?: string;
}) {
  return (
    <section className={`py-20 sm:py-28 ${bgClass} border-t border-champagne/20`}>
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <SectionHeader
          eyebrow={eyebrow}
          title={title}
          accent={accent}
          description={description}
          className="mb-14"
        />

        <StaggerContainer className="grid md:grid-cols-3 gap-6 lg:gap-8">
          {items.map((item) => (
            <StaggerItem key={item.name}>
              <article className="h-full bg-pure border border-champagne/25 rounded-2xl p-8 flex flex-col justify-between shadow-[0_18px_45px_-26px_rgba(34,29,27,0.12)] hover:-translate-y-1 hover:border-champagne/55 transition-all duration-300">
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex gap-1 text-champagne" aria-label="5 out of 5 stars">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-champagne text-champagne" />
                      ))}
                    </div>
                    <span className="font-display text-4xl leading-none text-champagne/40 select-none">
                      &ldquo;
                    </span>
                  </div>

                  <p className="font-display italic text-lg text-ink leading-relaxed mb-8">
                    {item.quote}
                  </p>
                </div>

                <div className="flex items-center gap-3.5 pt-5 border-t border-champagne/20">
                  <img
                    src={item.avatar}
                    alt={item.name}
                    className="w-11 h-11 rounded-full object-cover border border-champagne/40"
                    loading="lazy"
                  />
                  <div>
                    <h3 className="font-display text-base font-semibold text-ink">
                      {item.name}
                    </h3>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-champagnedeep font-medium">
                      {item.meta}
                    </p>
                  </div>
                </div>
              </article>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}

export function EditorialCTA({
  eyebrow = 'Begin Your Chapter',
  title,
  accent,
  description,
  primaryLabel = 'Start A Conversation',
  primaryHref = '/contact',
  secondaryLabel = 'View Packages',
  secondaryHref = '/packages',
  whatsappPrimary = false,
}: {
  eyebrow?: string;
  title: string;
  accent: string;
  description: string;
  primaryLabel?: string;
  primaryHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  whatsappPrimary?: boolean;
}) {
  return (
    <section className="py-20 sm:py-24 bg-alabaster border-t border-champagne/20">
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        <Reveal className="relative bg-pure border border-champagne/35 rounded-3xl px-6 py-12 sm:px-14 sm:py-16 text-center shadow-[0_24px_64px_-32px_rgba(34,29,27,0.12)] overflow-hidden">
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 50% 0%, rgba(215, 189, 138, 0.14) 0%, transparent 60%)',
            }}
          />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-3 mb-4">
              <span className="w-8 h-px bg-champagne" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-champagnedeep">
                {eyebrow}
              </span>
              <span className="w-8 h-px bg-champagne" />
            </div>

            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-medium text-obsidian leading-tight">
              {title} <em className="italic font-normal text-brassdeep">{accent}</em>
            </h2>

            <p className="mt-4 text-inkmuted text-[15px] sm:text-base max-w-xl mx-auto leading-relaxed">
              {description}
            </p>

            <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4">
              {whatsappPrimary ? (
                <a
                  href={SITE_CONFIG.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-obsidian hover:bg-charcoal text-porcelain px-8 py-3.5 rounded-full text-xs uppercase tracking-[0.2em] font-semibold transition-all duration-300 shadow-[0_14px_30px_-14px_rgba(18,18,20,0.45)] hover:-translate-y-0.5"
                >
                  <i className="fa-brands fa-whatsapp text-sm" />
                  <span>{primaryLabel}</span>
                </a>
              ) : (
                <Link
                  href={primaryHref}
                  className="group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-obsidian hover:bg-charcoal text-porcelain px-8 py-3.5 rounded-full text-xs uppercase tracking-[0.2em] font-semibold transition-all duration-300 shadow-[0_14px_30px_-14px_rgba(18,18,20,0.45)] hover:-translate-y-0.5"
                >
                  <span>{primaryLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              )}

              <Link
                href={secondaryHref}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-transparent border border-sand text-obsidian hover:border-obsidian px-8 py-3.5 rounded-full text-xs uppercase tracking-[0.2em] font-semibold transition-all duration-300 hover:-translate-y-0.5"
              >
                <span>{secondaryLabel}</span>
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
