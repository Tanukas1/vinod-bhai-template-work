import type { Metadata } from 'next';
import PackagesClient from '@/components/PackagesClient';
import {
  AtelierMarquee,
  EditorialCTA,
  InnerPageHero,
} from '@/components/ui/EditorialPrimitives';

export const metadata: Metadata = {
  title: 'Our Packages — Videography & Custom Creation Plans',
  description:
    'Transparent luxury wedding videography packages (Silver, Gold, Platinum) and custom creation suites, plus a bespoke Build Your Own calculator.',
  alternates: {
    canonical: '/packages',
  },
};

export default function PackagesPage() {
  return (
    <div className="bg-alabaster text-ink">
      <InnerPageHero
        breadcrumb="Packages"
        eyebrow="Transparent · Bespoke · No Hidden Costs"
        title="Crafted For"
        accent="Every Love Story"
        description="Select a curated collection or compose your own suite — every plan is tailored transparently around your wedding calendar and cities."
        metaLabel="Starting Plans"
        metaValue="Cinema & Custom Suites"
      />

      <AtelierMarquee
        items={[
          'Wedding Films',
          '3D Invitations',
          'Drone Coverage',
          'Same-Day Edit',
          'Pre-Wedding',
          'Candid Photos',
          'Custom Stationery',
          '4K Reels',
        ]}
      />

      <PackagesClient />

      <EditorialCTA
        title="Let’s Begin"
        accent="Together"
        description="Not sure which collection fits your celebration? Share your dates and we will prepare a clear, bespoke proposal within 24 hours."
        primaryLabel="Start A Conversation"
        primaryHref="/contact"
        secondaryLabel="View Our Work"
        secondaryHref="/gallery"
      />
    </div>
  );
}
