import type { Metadata } from 'next';
import { Mail, MapPin, Phone } from 'lucide-react';
import ContactClient from '@/components/ContactClient';
import FaqAccordion from '@/components/FaqAccordion';
import { PLATFORM_CONFIG } from '@/data/platformData';
import { CONTACT_FAQS } from '@/data/siteData';
import { ImageCurtain, Reveal } from '@/components/ui/MotionPrimitives';
import {
  AtelierMarquee,
  EditorialCTA,
  InnerPageHero,
  SectionHeader,
} from '@/components/ui/EditorialPrimitives';

export const metadata: Metadata = {
  title: 'Contact AUREL — Custom Templates & Creative Enquiries',
  description:
    'Contact the AUREL Creative Studio team for bespoke brand systems, custom template requests, and studio collaborations.',
  alternates: {
    canonical: '/contact',
  },
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ items?: string }>;
}) {
  const params = await searchParams;
  const initialItems = typeof params.items === 'string' ? params.items : undefined;

  return (
    <div className="bg-porcelain text-ink">
      <InnerPageHero
        breadcrumb="Contact"
        eyebrow="Atelier Concierge · 24-Hour Response"
        title="Start A"
        accent="Conversation"
        description="Need a bespoke template collection, custom motion package, or agency collaboration? Write to our studio team directly."
        metaLabel="Studio Hours"
        metaValue="Mon – Sat · 10 AM – 7 PM"
      />

      <AtelierMarquee
        items={[
          'Custom Template Requests',
          'Brand Identity Systems',
          'Motion Production',
          'Agency Partnerships',
          'Support & Concierge',
        ]}
      />

      <section className="py-16 sm:py-24 bg-stone border-b border-sand">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <SectionHeader
            eyebrow="Direct Brief"
            title="Write To Our"
            accent="Creative Team"
            description="Every enquiry is reviewed personally by our studio directors with a response within 24 hours."
            className="mb-14"
          />

          <div className="grid lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7">
              <ContactClient initialItems={initialItems} />
            </div>

            <div className="lg:col-span-5 space-y-6">
              <ImageCurtain className="aspect-[16/10] rounded-2xl overflow-hidden border border-sand bg-alabaster">
                <img
                  src="/images/generated/hero-atelier.jpg"
                  alt="AUREL Creative Studio"
                  className="w-full h-full object-cover"
                />
              </ImageCurtain>

              <Reveal className="bg-alabaster border border-sand rounded-2xl p-6 divide-y divide-sand">
                <a
                  href={`mailto:${PLATFORM_CONFIG.email}`}
                  className="flex items-center gap-4 pb-4 group"
                >
                  <div className="w-10 h-10 rounded-full bg-porcelain border border-sand flex items-center justify-center text-brassdeep group-hover:bg-obsidian group-hover:text-porcelain transition-colors">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.22em] text-inksubtle font-semibold">
                      Email
                    </div>
                    <div className="text-sm font-semibold text-ink">{PLATFORM_CONFIG.email}</div>
                  </div>
                </a>

                <a href={PLATFORM_CONFIG.phoneHref} className="flex items-center gap-4 py-4 group">
                  <div className="w-10 h-10 rounded-full bg-porcelain border border-sand flex items-center justify-center text-brassdeep group-hover:bg-obsidian group-hover:text-porcelain transition-colors">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.22em] text-inksubtle font-semibold">
                      Phone / Concierge
                    </div>
                    <div className="text-sm font-semibold text-ink">
                      {PLATFORM_CONFIG.phoneDisplay}
                    </div>
                  </div>
                </a>

                <div className="flex items-center gap-4 pt-4">
                  <div className="w-10 h-10 rounded-full bg-porcelain border border-sand flex items-center justify-center text-brassdeep">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.22em] text-inksubtle font-semibold">
                      Atelier
                    </div>
                    <div className="text-sm font-semibold text-ink">
                      {PLATFORM_CONFIG.locationFull}
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-alabaster">
        <div className="max-w-3xl mx-auto px-5 sm:px-8">
          <SectionHeader eyebrow="FAQ" title="Quick" accent="Answers" className="mb-12" />
          <FaqAccordion items={CONTACT_FAQS} />
        </div>
      </section>

      <EditorialCTA
        title="Start Creating"
        accent="Today"
        description="Explore all 22 graphic and video template categories and customize your first project free in the AUREL studio."
        primaryLabel="Open Live Studio"
        primaryHref="/editor"
        secondaryLabel="Browse Templates"
        secondaryHref="/templates"
      />
    </div>
  );
}
