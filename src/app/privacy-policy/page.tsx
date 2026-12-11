import type { Metadata } from 'next';
import EditorialPolicyLayout from '@/components/EditorialPolicyLayout';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How AUREL collects, protects, and stores customer account, project, and invitation customization data.',
};

export default function PrivacyPolicyPage() {
  return (
    <EditorialPolicyLayout
      breadcrumb="Privacy Policy"
      eyebrow="Data Governance & Security"
      title="Privacy"
      accent="Policy"
      description="We treat your celebration details, family names, uploaded portraits, and session metadata with strict confidentiality."
      sections={[
        {
          heading: 'Information We Collect',
          body: [
            'When you register on AUREL, we store your full name, email address, hashed password (scrypt with unique per-user salt), and optional TOTP two-factor configuration in our MySQL database.',
            'Customization payloads such as couple names, ceremony dates, venues, and uploaded photographs are stored privately in `user_projects` and scoped strictly to your authenticated user ID.',
          ],
        },
        {
          heading: 'Authentication, Cookies & Security Logs',
          body: [
            'Customer sessions use HTTP-only, SameSite-Lax cookies backed by SHA-256 hashed session records inside MySQL `sessions`. Administrative sessions use a strictly separated cookie and route scope.',
            'Sign-in timestamps and IP metadata are logged in `login_activity` solely for security auditing and suspicious access prevention.',
          ],
        },
        {
          heading: 'Data Deletion & Contact',
          body: [
            'You may delete saved projects at any time from My Designs or contact our studio support team to request permanent account removal.',
          ],
        },
      ]}
    />
  );
}
