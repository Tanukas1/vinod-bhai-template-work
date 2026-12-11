import type { Metadata } from 'next';
import EditorialPolicyLayout from '@/components/EditorialPolicyLayout';

export const metadata: Metadata = {
  title: 'Copyright Policy',
  description: 'Intellectual property protection for original AUREL designs, motion compositions, and customer uploads.',
};

export default function CopyrightPolicyPage() {
  return (
    <EditorialPolicyLayout
      breadcrumb="Copyright Policy"
      eyebrow="Intellectual Property"
      title="Copyright"
      accent="Policy"
      description="How AUREL protects original editorial designs, typography systems, and third-party rights."
      sections={[
        {
          heading: 'Original Assets & Attribution',
          body: [
            'All graphic layouts, wedding scene templates, brand marks, and studio compositions published in our catalog are original works or properly licensed assets curated by AUREL.',
            'No external creator videos or copyrighted third-party artworks are copied or redistributed without explicit authorization.',
          ],
        },
        {
          heading: 'Customer Uploads',
          body: [
            'Photographs or branding uploaded by customers into their private customization workspace remain the sole property of the uploading customer.',
          ],
        },
      ]}
    />
  );
}
