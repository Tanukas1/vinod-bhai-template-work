import type { Metadata } from 'next';
import EditorialPolicyLayout from '@/components/EditorialPolicyLayout';

export const metadata: Metadata = {
  title: 'Download Policy',
  description: 'How Free, Approval-Required, Premium, and Admin-Revoked download modes are enforced on AUREL.',
};

export default function DownloadPolicyPage() {
  return (
    <EditorialPolicyLayout
      breadcrumb="Download Policy"
      eyebrow="Access & Export Rules"
      title="Download"
      accent="Policy"
      description="Every file download and MP4 render export passes strict server-side authorization checks."
      sections={[
        {
          heading: 'Four Server-Enforced Access Modes',
          body: [
            '1. Free Download: Active registered customers can download supported formats directly once enabled by the administrator.',
            '2. Admin Approval Required: Customers submit a download request note; access opens only after an authorized administrator approves the request.',
            '3. Paid / Premium: Requires verified server-side payment confirmation (e.g. Razorpay signature + webhook reconciliation) or an explicit administrator grant.',
            '4. Disabled / Revoked: Previews may remain visible when enabled, while export and file streaming routes remain locked.',
          ],
        },
        {
          heading: 'Format & Quota Limits',
          body: [
            'Administrators configure allowed export formats (PNG, JPG, PDF, MP4), watermarks, and per-user download caps on every template.',
          ],
        },
      ]}
    />
  );
}
