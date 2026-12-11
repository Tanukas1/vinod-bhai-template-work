'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Check, Minus, Send, SlidersHorizontal } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  ALA_CARTE_ITEMS,
  CUSTOM_PACKAGES,
  PACKAGES_FAQS,
  VIDEO_PACKAGES,
  type PackagePlan,
  type TestimonialItem,
} from '@/data/siteData';
import FaqAccordion from './FaqAccordion';
import {
  LUXURY_EASE,
  Reveal,
  StaggerContainer,
  StaggerItem,
} from '@/components/ui/MotionPrimitives';
import { SectionHeader, TestimonialsGrid } from '@/components/ui/EditorialPrimitives';

const PACKAGE_TESTIMONIALS: TestimonialItem[] = [
  {
    quote:
      'We chose the Gold Package and honestly it was the best decision. The same-day edit at our reception had everyone in tears. Money absolutely well spent.',
    name: 'Aanya & Veer Khanna',
    meta: 'Gold Package · Jaipur 2024',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=120&q=80',
  },
  {
    quote:
      'The Platinum package included our 3D invitation and it blew everyone away before the wedding even started. The film itself? Pure cinema.',
    name: 'Riya & Ishaan Mehta',
    meta: 'Platinum Package · Udaipur 2025',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&q=80',
  },
  {
    quote:
      'Built our own package — pre-wedding shoot, 3D invite and the caricature. Each piece was perfection. AUREL truly delivers on every promise.',
    name: 'Sara & Karan Bajaj',
    meta: 'Build Your Own · Lucknow 2025',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=120&q=80',
  },
];

const COMPARISON_ROWS: {
  feature: string;
  silver: string | boolean;
  gold: string | boolean;
  platinum: string | boolean;
}[] = [
  { feature: 'Cinematographers', silver: '1 + Asst', gold: '2 + 2 Asst', platinum: '4+ Crew' },
  { feature: 'Coverage Duration', silver: '10 hrs', gold: 'All Functions', platinum: 'Multi-Day' },
  { feature: 'Film Length', silver: '8–12 min', gold: '15–20 min', platinum: '30+ min' },
  { feature: 'Drone Coverage', silver: false, gold: true, platinum: true },
  { feature: 'Same-Day Edit', silver: false, gold: true, platinum: true },
  { feature: 'Pre-Wedding Shoot', silver: false, gold: false, platinum: true },
  { feature: 'Instagram Reels', silver: '1 Reel', gold: '3 Reels', platinum: '6 Reels' },
  { feature: '3D Invitation', silver: false, gold: false, platinum: true },
  { feature: 'Delivery Format', silver: 'Online', gold: 'Online + USB', platinum: 'Luxury Box' },
  { feature: 'Revisions', silver: '2 Rounds', gold: '3 Rounds', platinum: 'Unlimited' },
];

function PackageCardsGrid({ plans }: { plans: PackagePlan[] }) {
  return (
    <motion.div
      key={plans[0]?.name}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: LUXURY_EASE }}
      className="grid md:grid-cols-3 gap-6 lg:gap-8 items-stretch"
    >
      {plans.map((plan) => {
        const isFeatured = Boolean(plan.featured);
        return (
          <div
            key={plan.name}
            className={`relative rounded-2xl p-8 sm:p-9 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 ${
              isFeatured
                ? 'bg-pure border-2 border-champagne shadow-[0_26px_64px_-28px_rgba(110,15,28,0.2)]'
                : 'bg-pure border border-champagne/30 shadow-[0_16px_42px_-28px_rgba(34,29,27,0.1)]'
            }`}
          >
            {isFeatured && plan.badgeText && (
              <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-garnet text-alabaster text-[10px] font-semibold uppercase tracking-[0.22em] px-4 py-1.5 rounded-full whitespace-nowrap shadow-sm">
                {plan.badgeText.replace(/✦/g, '').trim()}
              </span>
            )}

            <div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-[0.24em] font-semibold text-champagnedeep">
                  {plan.tagline}
                </span>
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-sm ${
                    isFeatured
                      ? 'bg-garnettint text-garnet'
                      : 'bg-ivory text-champagnedeep border border-champagne/30'
                  }`}
                >
                  <i className={plan.icon} />
                </div>
              </div>

              <h3 className="font-display text-3xl font-medium text-ink mt-3">{plan.name}</h3>

              <div className="mt-4 pb-6 border-b border-champagne/25 flex items-baseline gap-1.5">
                <span className="font-display text-xl text-champagnedeep">₹</span>
                <span className="font-display text-4xl font-semibold text-garnet">
                  {plan.price}
                </span>
                <span className="text-xs uppercase tracking-[0.16em] text-inksubtle ml-1">
                  {plan.suffix}
                </span>
              </div>

              <ul className="mt-6 mb-8 space-y-3">
                {plan.features.map((feat) => (
                  <li
                    key={feat.text}
                    className={`flex items-start gap-3 text-sm ${
                      feat.included ? 'text-ink' : 'text-inksubtle/65 line-through'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full shrink-0 flex items-center justify-center mt-0.5 ${
                        feat.included
                          ? 'bg-ivory text-champagnedeep border border-champagne/35'
                          : 'bg-alabaster text-inksubtle/50'
                      }`}
                    >
                      {feat.included ? (
                        <Check className="w-3 h-3" />
                      ) : (
                        <Minus className="w-3 h-3" />
                      )}
                    </span>
                    <span>{feat.text}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href={`/contact?items=${encodeURIComponent(`${plan.name} Package`)}`}
              className={`w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full text-xs uppercase tracking-[0.2em] font-semibold transition-all duration-300 ${
                isFeatured || plan.ctaVariant === 'solid'
                  ? 'bg-garnet hover:bg-garnetdeep text-alabaster shadow-[0_12px_28px_-14px_rgba(110,15,28,0.45)]'
                  : 'bg-pure border border-champagne text-ink hover:border-garnet hover:text-garnet'
              }`}
            >
              <span>{plan.ctaText}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        );
      })}
    </motion.div>
  );
}

export default function PackagesClient() {
  const [panel, setPanel] = useState<'video' | 'custom'>('video');
  const [selectedServices, setSelectedServices] = useState<string[]>([]);

  const toggleService = (name: string) => {
    setSelectedServices((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const estimatedTotal = useMemo(() => {
    return ALA_CARTE_ITEMS.filter((i) => selectedServices.includes(i.name)).reduce((sum, item) => {
      const numeric = Number(item.price.replace(/,/g, ''));
      return sum + (Number.isFinite(numeric) ? numeric : 0);
    }, 0);
  }, [selectedServices]);

  return (
    <>
      {/* TOGGLE + PACKAGES */}
      <section className="py-20 sm:py-28 bg-alabaster">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <SectionHeader
            eyebrow="Curated Suites"
            title="Choose Your"
            accent="Collection"
            description="Switch between our cinema coverage tiers and custom wedding invitation suites."
            className="mb-10"
          />

          <div className="flex justify-center mb-12">
            <div className="inline-flex bg-pure border border-champagne/30 rounded-full p-1.5 shadow-sm">
              {[
                { key: 'video' as const, label: 'Videography' },
                { key: 'custom' as const, label: 'Custom Creation' },
              ].map((tab) => {
                const isActive = panel === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setPanel(tab.key)}
                    className={`relative px-6 sm:px-8 py-2.5 rounded-full text-xs uppercase tracking-[0.18em] font-semibold transition-colors cursor-pointer ${
                      isActive ? 'text-alabaster' : 'text-inkmuted hover:text-ink'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="packages-panel-tab"
                        transition={{ duration: 0.35, ease: LUXURY_EASE }}
                        className="absolute inset-0 rounded-full bg-garnet"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {panel === 'video' ? (
            <PackageCardsGrid plans={VIDEO_PACKAGES} />
          ) : (
            <PackageCardsGrid plans={CUSTOM_PACKAGES} />
          )}

          <p className="text-center text-inksubtle text-sm mt-10 italic">
            All prices are indicative starting points and vary by city, number of functions, and
            customisation.
          </p>
        </div>
      </section>

      {/* COMPARISON TABLE */}
      <section className="py-20 sm:py-24 bg-ivory border-y border-champagne/20">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <SectionHeader
            eyebrow="Side-By-Side"
            title="Compare Videography"
            accent="Plans"
            className="mb-12"
          />

          <Reveal className="overflow-x-auto bg-pure border border-champagne/30 rounded-2xl shadow-[0_18px_48px_-28px_rgba(34,29,27,0.12)]">
            <table className="w-full min-w-[600px] text-left border-collapse">
              <thead>
                <tr className="border-b border-champagne/30 bg-alabaster">
                  <th className="py-5 px-6 text-[11px] uppercase tracking-[0.24em] font-semibold text-inksubtle">
                    Inclusion
                  </th>
                  <th className="py-5 px-6 font-display text-xl font-medium text-ink text-center">
                    Silver
                  </th>
                  <th className="py-5 px-6 font-display text-xl font-semibold text-garnet text-center bg-garnettint/60">
                    Gold ✦
                  </th>
                  <th className="py-5 px-6 font-display text-xl font-medium text-ink text-center">
                    Platinum
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-champagne/20 text-sm">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.feature} className="hover:bg-alabaster/60 transition-colors">
                    <td className="py-4 px-6 font-medium text-ink">{row.feature}</td>
                    {(['silver', 'gold', 'platinum'] as const).map((tier) => {
                      const val = row[tier];
                      const isGold = tier === 'gold';
                      return (
                        <td
                          key={tier}
                          className={`py-4 px-6 text-center ${
                            isGold ? 'bg-garnettint/40 font-medium text-ink' : 'text-inkmuted'
                          }`}
                        >
                          {typeof val === 'boolean' ? (
                            val ? (
                              <span className="inline-flex w-6 h-6 rounded-full bg-ivory border border-champagne/40 text-garnet items-center justify-center">
                                <Check className="w-3.5 h-3.5" />
                              </span>
                            ) : (
                              <span className="inline-flex w-6 h-6 rounded-full text-inksubtle/45 items-center justify-center">
                                <Minus className="w-3.5 h-3.5" />
                              </span>
                            )
                          ) : (
                            val
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </Reveal>
        </div>
      </section>

      {/* BUILD YOUR OWN (À LA CARTE CALCULATOR) */}
      <section className="py-20 sm:py-28 bg-pure">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <SectionHeader
            eyebrow="Bespoke Configurator"
            title="Build Your"
            accent="Own Suite"
            description="Select individual films, aerial coverage, and custom creations below to assemble a tailored enquiry."
            className="mb-14"
          />

          <StaggerContainer className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {ALA_CARTE_ITEMS.map((item) => {
              const isSelected = selectedServices.includes(item.name);
              return (
                <StaggerItem key={item.name}>
                  <button
                    type="button"
                    onClick={() => toggleService(item.name)}
                    aria-pressed={isSelected}
                    className={`relative w-full text-left rounded-2xl p-5 sm:p-6 border transition-all duration-250 cursor-pointer ${
                      isSelected
                        ? 'bg-garnettint border-garnet shadow-[0_14px_34px_-20px_rgba(110,15,28,0.28)]'
                        : 'bg-alabaster border-champagne/30 hover:border-champagne hover:bg-pure'
                    }`}
                  >
                    <span
                      className={`absolute top-4 right-4 w-6 h-6 rounded-full flex items-center justify-center text-xs transition-colors ${
                        isSelected
                          ? 'bg-garnet text-alabaster'
                          : 'bg-pure border border-champagne/40 text-transparent'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </span>

                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center text-sm mb-4 transition-colors ${
                        isSelected
                          ? 'bg-garnet text-alabaster'
                          : 'bg-pure border border-champagne/35 text-champagnedeep'
                      }`}
                    >
                      <i className={item.icon} />
                    </div>

                    <div className="font-display text-lg font-medium text-ink leading-snug pr-6">
                      {item.name}
                    </div>
                    <div className="text-xs font-medium text-champagnedeep mt-1.5">
                      from ₹{item.price}
                    </div>
                  </button>
                </StaggerItem>
              );
            })}
          </StaggerContainer>

          {/* Light-Theme Quote Bar */}
          <Reveal className="mt-10 bg-ivory border border-champagne/40 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-[0_18px_46px_-28px_rgba(34,29,27,0.14)]">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-full bg-pure border border-champagne/40 text-garnet flex items-center justify-center shrink-0">
                <SlidersHorizontal className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-[0.24em] text-champagnedeep font-semibold">
                  Your Selection ({selectedServices.length})
                  {estimatedTotal > 0 && (
                    <span className="ml-2 text-garnet">
                      · Est. from ₹{estimatedTotal.toLocaleString('en-IN')}
                    </span>
                  )}
                </div>
                <div className="font-display italic text-lg text-ink mt-1">
                  {selectedServices.length === 0
                    ? 'Select your preferred services above to request a combined quote'
                    : selectedServices.join(' · ')}
                </div>
              </div>
            </div>

            <Link
              href={
                selectedServices.length > 0
                  ? `/contact?items=${encodeURIComponent(selectedServices.join(', '))}`
                  : '/contact'
              }
              aria-disabled={selectedServices.length === 0}
              className={`shrink-0 inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full text-xs uppercase tracking-[0.2em] font-semibold transition-all duration-300 ${
                selectedServices.length === 0
                  ? 'bg-sand text-inksubtle pointer-events-none opacity-60'
                  : 'bg-garnet hover:bg-garnetdeep text-alabaster shadow-[0_12px_28px_-14px_rgba(110,15,28,0.45)]'
              }`}
            >
              <Send className="w-3.5 h-3.5" />
              <span>Request Custom Quote</span>
            </Link>
          </Reveal>
        </div>
      </section>

      <TestimonialsGrid
        items={PACKAGE_TESTIMONIALS}
        eyebrow="Client Experiences"
        title="Couples"
        accent="Love Us"
        description="Real celebrations filmed across India using our curated and custom packages."
        bgClass="bg-ivory"
      />

      {/* FAQ */}
      <section className="py-20 sm:py-28 bg-alabaster">
        <div className="max-w-3xl mx-auto px-5 sm:px-8">
          <SectionHeader
            eyebrow="Questions?"
            title="Frequently"
            accent="Asked"
            className="mb-12"
          />
          <FaqAccordion items={PACKAGES_FAQS} />
        </div>
      </section>
    </>
  );
}
