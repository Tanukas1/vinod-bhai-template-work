import Link from 'next/link';
import { InnerPageHero } from '@/components/ui/EditorialPrimitives';

export interface PolicySection {
  heading: string;
  body: string[];
}

export default function EditorialPolicyLayout({
  breadcrumb,
  eyebrow,
  title,
  accent,
  description,
  sections,
}: {
  breadcrumb: string;
  eyebrow: string;
  title: string;
  accent: string;
  description: string;
  sections: PolicySection[];
}) {
  return (
    <div className="bg-porcelain text-ink">
      <InnerPageHero
        breadcrumb={breadcrumb}
        eyebrow={eyebrow}
        title={title}
        accent={accent}
        description={description}
      />

      <section className="py-14 bg-alabaster">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 space-y-8">
          {sections.map((sec, idx) => (
            <div key={sec.heading} className="bg-porcelain border border-sand rounded-2xl p-6 sm:p-8 space-y-3">
              <div className="text-[10px] font-mono uppercase tracking-[0.22em] text-brassdeep font-semibold">
                Section {String(idx + 1).padStart(2, '0')}
              </div>
              <h2 className="font-display text-2xl sm:text-3xl text-obsidian">{sec.heading}</h2>
              {sec.body.map((p, i) => (
                <p key={i} className="text-sm text-inkmuted leading-relaxed">
                  {p}
                </p>
              ))}
            </div>
          ))}

          <div className="pt-4 flex flex-wrap gap-3">
            <Link
              href="/contact"
              className="bg-obsidian text-porcelain px-6 py-3 rounded-full text-xs uppercase tracking-[0.18em] font-semibold"
            >
              Contact Support Team
            </Link>
            <Link
              href="/help"
              className="bg-alabaster border border-sand text-obsidian px-6 py-3 rounded-full text-xs uppercase tracking-[0.18em] font-semibold"
            >
              Return to Help Center
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
