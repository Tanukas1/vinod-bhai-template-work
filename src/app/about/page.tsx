import type { Metadata } from 'next';
import Link from 'next/link';
import { Award, Film, Layers, Palette, Sparkles, Trophy } from 'lucide-react';
import {
  AnimatedCounter,
  ImageCurtain,
  Reveal,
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
  title: 'About AUREL — Creative Technology & Template Atelier',
  description:
    'Learn about AUREL — an international luxury creative design platform uniting editorial graphic templates, motion templates, and live browser customization.',
  alternates: {
    canonical: '/about',
  },
};

const PILLARS = [
  {
    icon: Palette,
    title: 'Editorial Art Direction',
    desc: 'Every template begins with typographic balance, grid geometry, and custom-art-directed visuals — never generic filler.',
  },
  {
    icon: Layers,
    title: 'Live Browser Studio',
    desc: 'Edit headlines, colors, imagery, and video scenes directly in your browser with instant PNG, JPG, and PDF export.',
  },
  {
    icon: Film,
    title: 'Motion & Cinema Craft',
    desc: 'From 9:16 Reels to 16:9 product launches, our motion templates bring deliberate cinema pacing to every brand.',
  },
  {
    icon: Sparkles,
    title: 'Free Creative Access',
    desc: 'All demo templates are open and free to customize and download right now so creators can ship without friction.',
  },
];

const AWARDS = [
  { icon: Trophy, title: 'Digital Craft Honor', meta: 'Creative SaaS Showcase · 2026' },
  { icon: Film, title: 'Best Motion System', meta: 'Design & Film Guild · 2025' },
  { icon: Award, title: 'Editorial UI Distinction', meta: 'International Design Index · 2026' },
];

export default function AboutPage() {
  return (
    <div className="bg-porcelain text-ink">
      <InnerPageHero
        breadcrumb="About"
        eyebrow="AUREL Creative Studio · International Design Platform"
        title="Crafted For"
        accent="Modern Creators"
        description="Born from our bespoke film and design studio heritage, AUREL puts agency-grade graphic and video templates into an effortless browser studio."
        metaLabel="Platform Access"
        metaValue="22 Creative Categories"
      />

      <AtelierMarquee
        items={[
          'Art Direction',
          'Graphic Templates',
          'Video Templates',
          'Live Studio Editor',
          'Instant Export',
          'Custom Collections',
        ]}
      />

      {/* STORY */}
      <section className="py-20 sm:py-28 bg-alabaster">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-5">
              <ImageCurtain className="aspect-[4/5] rounded-3xl overflow-hidden border border-sand bg-stone shadow-[0_28px_64px_-32px_rgba(18,18,20,0.22)]">
                <img
                  src="/images/generated/tpl-fashion-lookbook.jpg"
                  alt="AUREL Studio art direction"
                  className="w-full h-full object-cover"
                />
              </ImageCurtain>
            </div>

            <div className="lg:col-span-7">
              <SectionHeader
                align="left"
                eyebrow="Our Philosophy"
                title="Where Editorial Craft Meets"
                accent="Software"
              />

              <Reveal delay={0.08} className="mt-6 space-y-4 text-inkmuted text-[15px] sm:text-base leading-relaxed max-w-xl">
                <p>
                  Most online template tools feel cluttered and loud. AUREL was designed to feel like
                  stepping into a sunlit design atelier — calm, typographically disciplined, and
                  engineered for serious visual output.
                </p>
                <p>
                  Whether you are launching a fragrance campaign, preparing an architectural keynote,
                  sending a wedding invitation, or cutting a 9:16 brand reel, every template is
                  modular, responsive, and ready to export cleanly.
                </p>
              </Reveal>

              <div className="mt-10 pt-8 border-t border-sand grid grid-cols-3 gap-6 max-w-md">
                <div>
                  <div className="font-display text-3xl font-semibold text-obsidian">
                    <AnimatedCounter value={14} suffix="+" />
                  </div>
                  <div className="text-[10px] uppercase tracking-[0.2em] text-inksubtle font-semibold mt-1">
                    Graphic Categories
                  </div>
                </div>
                <div>
                  <div className="font-display text-3xl font-semibold text-obsidian">
                    <AnimatedCounter value={8} suffix="+" />
                  </div>
                  <div className="text-[10px] uppercase tracking-[0.2em] text-inksubtle font-semibold mt-1">
                    Video Categories
                  </div>
                </div>
                <div>
                  <div className="font-display text-3xl font-semibold text-brassdeep">FREE</div>
                  <div className="text-[10px] uppercase tracking-[0.2em] text-inksubtle font-semibold mt-1">
                    Demo Exports
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PILLARS */}
      <section className="py-20 sm:py-28 bg-stone border-y border-sand">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <SectionHeader
            eyebrow="Platform Pillars"
            title="Built For"
            accent="Visual Excellence"
            className="mb-14"
          />

          <StaggerContainer className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PILLARS.map((p, idx) => {
              const Icon = p.icon;
              return (
                <StaggerItem key={p.title}>
                  <div className="h-full bg-alabaster border border-sand rounded-2xl p-7">
                    <div className="flex items-center justify-between mb-6">
                      <div className="w-11 h-11 rounded-full bg-porcelain border border-sand flex items-center justify-center text-obsidian">
                        <Icon className="w-5 h-5 text-brassdeep" />
                      </div>
                      <span className="font-display italic text-2xl text-brass">0{idx + 1}</span>
                    </div>
                    <h3 className="font-display text-2xl font-medium text-ink mb-2">{p.title}</h3>
                    <p className="text-sm text-inkmuted leading-relaxed">{p.desc}</p>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </div>
      </section>

      {/* AWARDS */}
      <section className="py-20 bg-alabaster">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <SectionHeader
            eyebrow="Recognition"
            title="Honours &"
            accent="Distinctions"
            className="mb-12"
          />
          <div className="grid sm:grid-cols-3 gap-6">
            {AWARDS.map((a) => {
              const Icon = a.icon;
              return (
                <div
                  key={a.title}
                  className="bg-porcelain border border-sand rounded-2xl p-8 text-center"
                >
                  <div className="w-12 h-12 mx-auto rounded-full bg-brasstint border border-brass/30 text-brassdeep flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-2xl text-ink">{a.title}</h3>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-inksubtle mt-2">
                    {a.meta}
                  </p>
                </div>
              );
            })}
          </div>
          <div className="text-center mt-10">
            <Link
              href="/templates"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] font-semibold text-obsidian hover:text-brassdeep"
            >
              <span>Explore The Marketplace →</span>
            </Link>
          </div>
        </div>
      </section>

      <EditorialCTA
        title="Ready To"
        accent="Create?"
        description="Jump straight into our graphic or video template libraries and export your customized design in minutes."
        primaryLabel="Explore Templates"
        primaryHref="/templates"
        secondaryLabel="Open Live Studio"
        secondaryHref="/editor"
      />
    </div>
  );
}
