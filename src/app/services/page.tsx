import type { Metadata } from 'next';
import { Clapperboard, MessageSquare, PenTool, Sparkles } from 'lucide-react';
import ServicesTabsClient from '@/components/ServicesTabsClient';
import {
  ImageCurtain,
  StaggerContainer,
  StaggerItem,
} from '@/components/ui/MotionPrimitives';
import {
  AtelierMarquee,
  EditorialCTA,
  InnerPageHero,
  SectionHeader,
} from '@/components/ui/EditorialPrimitives';

export const metadata: Metadata = {
  title: 'Our Services — Cinema, Invitations & Custom Creations',
  description:
    'Explore AUREL bespoke cinema, 3D invitations, custom stationery, drone coverage, same-day edits, and creative design services.',
  alternates: {
    canonical: '/services',
  },
};

const PROCESS_STEPS = [
  {
    num: '01',
    icon: MessageSquare,
    title: 'Discovery',
    desc: 'We meet over chai or a video consultation to understand your rituals, aesthetic references, and family priorities.',
  },
  {
    num: '02',
    icon: PenTool,
    title: 'Planning',
    desc: 'Location scouts, lighting notes, music curation, and a custom shot & stationery roadmap tailored to your calendar.',
  },
  {
    num: '03',
    icon: Clapperboard,
    title: 'Filming',
    desc: 'We arrive seamlessly alongside your family — observant, calm, and ready for every unplanned tear or burst of joy.',
  },
  {
    num: '04',
    icon: Sparkles,
    title: 'Delivery',
    desc: 'Same-day reception edits, 48-hour social reels, and your full feature wedding film delivered in an heirloom presentation.',
  },
];

export default function ServicesPage() {
  return (
    <div className="bg-alabaster text-ink">
      <InnerPageHero
        breadcrumb="Services"
        eyebrow="48 Services · One Roof"
        title="Cinema & Custom"
        accent="Creations"
        description="From the first save-the-date to the final whispered vow — every film, invitation, and bespoke keepsake crafted under one roof."
        metaLabel="Atelier Scope"
        metaValue="Video · Invites · Print"
      />

      <AtelierMarquee
        items={[
          'Cinematic Wedding Films',
          '3D Invitations',
          'Pre-Wedding Shoots',
          'Custom Stationery',
          'Drone Coverage',
          'Same-Day Edits',
          'Digital E-Invites',
          'WhatsApp Invites',
        ]}
      />

      {/* SIGNATURE OFFERINGS EDITORIAL BENTO */}
      <section className="py-20 sm:py-28 bg-pure">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <SectionHeader
            eyebrow="Signature Offerings"
            title="The Heart Of"
            accent="What We Do"
            className="mb-14"
          />

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <ImageCurtain className="group relative aspect-[4/5] lg:row-span-2 lg:aspect-auto rounded-2xl overflow-hidden border border-champagne/30 bg-ivory">
              <img
                src="https://images.unsplash.com/photo-1519741497674-611481863552?w=900&q=85"
                alt="Cinematic Wedding Films"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/20 to-transparent" />
              <div className="absolute bottom-0 inset-x-0 p-7 text-alabaster">
                <span className="text-[10px] uppercase tracking-[0.26em] text-champagnelight font-semibold">
                  Cinematic
                </span>
                <h3 className="font-display text-2xl sm:text-3xl font-medium mt-1">
                  Wedding Films
                </h3>
                <p className="text-sm text-alabaster/80 mt-2 leading-relaxed max-w-sm">
                  Feature-grade storytelling that turns your wedding celebration into a film worthy
                  of the silver screen.
                </p>
              </div>
            </ImageCurtain>

            <ImageCurtain
              delay={0.08}
              className="group relative aspect-[4/3] rounded-2xl overflow-hidden border border-champagne/30 bg-ivory"
            >
              <img
                src="https://images.unsplash.com/photo-1606800052052-a08af7148866?w=700&q=85"
                alt="Pre-Wedding Shoots"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/15 to-transparent" />
              <div className="absolute bottom-0 inset-x-0 p-6 text-alabaster">
                <h3 className="font-display text-2xl font-medium">Pre-Wedding Shoots</h3>
                <p className="text-sm text-alabaster/80 mt-1">
                  Your love story, captured before the festivities begin.
                </p>
              </div>
            </ImageCurtain>

            <ImageCurtain
              delay={0.14}
              className="group relative aspect-[4/3] rounded-2xl overflow-hidden border border-champagne/30 bg-ivory"
            >
              <img
                src="https://images.unsplash.com/photo-1631194758628-71ec7c35137e?w=700&q=85"
                alt="Drone & Aerial Coverage"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/15 to-transparent" />
              <div className="absolute bottom-0 inset-x-0 p-6 text-alabaster">
                <h3 className="font-display text-2xl font-medium">Drone &amp; Aerial</h3>
                <p className="text-sm text-alabaster/80 mt-1">
                  Sweeping aerial views of heritage venues and baraat processions.
                </p>
              </div>
            </ImageCurtain>

            <ImageCurtain
              delay={0.18}
              className="group relative aspect-[16/9] md:col-span-2 rounded-2xl overflow-hidden border border-champagne/30 bg-ivory"
            >
              <img
                src="https://images.unsplash.com/photo-1607344645866-009c320b63e0?w=1100&q=85"
                alt="3D Invitations & Custom Creations"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/20 to-transparent" />
              <div className="absolute bottom-0 inset-x-0 p-7 text-alabaster">
                <span className="text-[10px] uppercase tracking-[0.26em] text-champagnelight font-semibold">
                  Bespoke Stationery
                </span>
                <h3 className="font-display text-2xl sm:text-3xl font-medium mt-1">
                  3D Invitations &amp; Custom Creations
                </h3>
                <p className="text-sm text-alabaster/80 mt-2 max-w-lg leading-relaxed">
                  Handcrafted acrylic &amp; velvet stationery, animated 3D invites, moving
                  caricatures, and bespoke couple monograms designed from scratch.
                </p>
              </div>
            </ImageCurtain>
          </div>
        </div>
      </section>

      {/* COMPLETE SERVICES DIRECTORY */}
      <section id="services" className="py-20 sm:py-28 bg-ivory border-y border-champagne/20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <SectionHeader
            eyebrow="Complete Directory"
            title="Everything"
            accent="We Offer"
            description="Browse our full suite across cinema, digital & printed invitations, and custom wedding creations."
            className="mb-12"
          />

          <ServicesTabsClient />
        </div>
      </section>

      {/* HOW WE WORK */}
      <section className="py-20 sm:py-28 bg-pure">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <SectionHeader
            eyebrow="How We Work"
            title="From First Hello To"
            accent="Final Film"
            className="mb-14"
          />

          <StaggerContainer className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PROCESS_STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <StaggerItem key={step.num}>
                  <div className="h-full bg-alabaster border border-champagne/25 rounded-2xl p-7 hover:-translate-y-1 hover:border-champagne/60 transition-all duration-300">
                    <div className="flex items-center justify-between mb-6">
                      <div className="w-11 h-11 rounded-full bg-pure border border-champagne/35 text-garnet flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="font-display italic text-2xl text-champagne">
                        {step.num}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-medium text-ink mb-2.5">
                      {step.title}
                    </h3>
                    <p className="text-sm text-inkmuted leading-relaxed">{step.desc}</p>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </div>
      </section>

      <EditorialCTA
        title="Found What"
        accent="You Love?"
        description="Tell us which films, invitations, or custom pieces speak to your celebration — we will craft a bespoke proposal within 24 hours."
        primaryLabel="Get A Custom Quote"
        primaryHref="/contact"
        secondaryLabel="View Packages"
        secondaryHref="/packages"
      />
    </div>
  );
}
