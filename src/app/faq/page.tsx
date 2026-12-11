import type { Metadata } from 'next';
import FaqAccordion from '@/components/FaqAccordion';
import { EditorialCTA, InnerPageHero } from '@/components/ui/EditorialPrimitives';

export const metadata: Metadata = {
  title: 'Frequently Asked Questions',
  description:
    'Answers on customizing wedding video invitations, graphic exports, download approval policies, and account security on AUREL.',
};

const FAQ_GROUPS = [
  {
    title: 'Wedding Video Customization & Rendering',
    items: [
      {
        question: 'Which details can I customize in a Wedding Invitation Video?',
        answer:
          'Every wedding template exposes an admin-configured schema supporting Bride & Groom names, ceremony date and time, venue address, hosting parents’ names, RSVP contact, invitation quote, fonts, text colors, licensed background music tracks, and couple photography where enabled.',
      },
      {
        question: 'Are changes saved to my account?',
        answer:
          'Yes. When signed in, clicking Save Project persists your customized fields cleanly into your MySQL user_projects workspace so you can revisit and edit anytime inside My Designs.',
      },
      {
        question: 'How does MP4 video export work?',
        answer:
          'After saving your customized wedding invitation, queuing an MP4 export runs a tracked render job (Preparing → Rendering → Processing → Ready) through our backend FFmpeg worker when FFmpeg is configured on the server.',
      },
    ],
  },
  {
    title: 'Downloads, Approvals & Payments',
    items: [
      {
        question: 'Why do some templates say Free Download, Approval Required, or Premium?',
        answer:
          'Platform administrators set a strict access policy per template. Free templates can be downloaded right after sign-in; Approval Required templates route your request through the Admin review queue; Premium templates unlock only after server-verified Razorpay payment or an explicit admin access grant.',
      },
      {
        question: 'Can a download permission be revoked later?',
        answer:
          'Yes. Administrators enforce permissions server-side on every file stream request and can revoke future access on a user or template basis.',
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <div className="bg-porcelain text-ink">
      <InnerPageHero
        breadcrumb="FAQ"
        eyebrow="Platform Answers · Studios, Permissions & Exports"
        title="Frequently Asked"
        accent="Questions"
        description="Everything you need to know about customizing AUREL wedding invitations, graphic canvases, cloud saving, and download authorizations."
      />

      <section className="py-14 bg-alabaster">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 space-y-10">
          {FAQ_GROUPS.map((g) => (
            <div key={g.title} className="space-y-4">
              <h2 className="font-display text-3xl text-obsidian">{g.title}</h2>
              <FaqAccordion items={g.items} />
            </div>
          ))}
        </div>
      </section>

      <EditorialCTA
        title="Still Have A"
        accent="Question?"
        description="Reach our support desk from your account dashboard or send a direct studio enquiry."
        primaryLabel="Help Center"
        primaryHref="/help"
        secondaryLabel="Contact Us"
        secondaryHref="/contact"
      />
    </div>
  );
}
