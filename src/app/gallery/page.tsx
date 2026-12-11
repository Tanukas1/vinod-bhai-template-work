import type { Metadata } from 'next';
import GalleryClient from '@/components/GalleryClient';
import {
  AtelierMarquee,
  EditorialCTA,
  InnerPageHero,
} from '@/components/ui/EditorialPrimitives';

export const metadata: Metadata = {
  title: 'Curated Graphic Gallery — Luxury Editorial Plates & Invitations',
  description:
    'Browse admin-published graphic artwork, haute-couture wedding stationery plates, editorial campaign posters, and architectural prints inside the dynamic AUREL Gallery.',
  alternates: {
    canonical: '/gallery',
  },
};

export default function GalleryPage() {
  return (
    <div className="bg-porcelain text-ink">
      <InnerPageHero
        breadcrumb="Gallery"
        eyebrow="Dynamic Admin Archive · Editorial Prints & Stationery"
        title="The Creative"
        accent="Gallery"
        description="Original graphics, bespoke wedding stationery layouts, exhibition posters, and social campaign plates published directly from our studio CMS."
        metaLabel="Archive Status"
        metaValue="Live Database Showcase"
      />

      <AtelierMarquee
        items={[
          'Couture Stationery',
          'Instagram Campaigns',
          'Exhibition Posters',
          'Wedding Invitations',
          'Brand Identity',
          'Editorial Lookbooks',
        ]}
      />

      <GalleryClient />

      <EditorialCTA
        title="Customize Any"
        accent="Collection"
        description="Step into our live studio or customize a ceremony video invitation tailored to your brand or celebration."
        primaryLabel="Explore Graphics"
        primaryHref="/graphics"
        secondaryLabel="Wedding Videos"
        secondaryHref="/wedding-invitations"
      />
    </div>
  );
}
