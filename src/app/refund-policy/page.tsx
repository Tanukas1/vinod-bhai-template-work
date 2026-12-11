import type { Metadata } from 'next';
import EditorialPolicyLayout from '@/components/EditorialPolicyLayout';

export const metadata: Metadata = {
  title: 'Refund Policy',
  description: 'Transparent cancellation and refund standards for paid templates and custom orders on AUREL.',
};

export default function RefundPolicyPage() {
  return (
    <EditorialPolicyLayout
      breadcrumb="Refund Policy"
      eyebrow="Commerce & Billing"
      title="Refund"
      accent="Policy"
      description="Fair, transparent refund rules for verified digital purchases and payment gateway transactions."
      sections={[
        {
          heading: 'Digital Downloads & Rendered Invitations',
          body: [
            'Because digital invitation templates and bespoke exports are delivered electronically upon server verification, completed downloads of digital files are generally non-refundable unless a technical defect prevents access or rendering.',
          ],
        },
        {
          heading: 'Duplicate Charges & Gateway Failures',
          body: [
            'If a verified payment fails to grant template access or results in a duplicate charge, our Razorpay webhook reconciliation or support team will issue a full refund to the original payment method within 5–7 business days.',
          ],
        },
      ]}
    />
  );
}
