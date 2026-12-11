import type { Metadata } from 'next';
import EditorialPolicyLayout from '@/components/EditorialPolicyLayout';

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description: 'Platform terms governing use of AUREL creative templates, studios, and downloadable exports.',
};

export default function TermsPage() {
  return (
    <EditorialPolicyLayout
      breadcrumb="Terms"
      eyebrow="Platform Agreement"
      title="Terms &"
      accent="Conditions"
      description="Clear guidelines governing acceptable use of AUREL templates, live customizers, and licensed outputs."
      sections={[
        {
          heading: 'Permitted Usage',
          body: [
            'Templates published on AUREL may be customized for personal celebrations (weddings, engagements, anniversaries) or legitimate client/brand campaigns as indicated by each template license tier.',
            'Redistribution, resale, or repackaging of raw editable source assets (`storage/private_templates/`) as competing templates is strictly prohibited.',
          ],
        },
        {
          heading: 'Account Integrity & Access Control',
          body: [
            'You are responsible for safeguarding your account credentials and enabling 2FA where desired. Automated scraping or bypassing download authorization endpoints is prohibited and monitored.',
          ],
        },
      ]}
    />
  );
}
