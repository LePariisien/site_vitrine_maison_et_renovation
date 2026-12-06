import { Section } from '@/components/ui/Section';
import { getStaticPage } from '@/lib/content';

export const dynamic = 'force-dynamic';

export default async function AProposPage() {
  const page = await getStaticPage('a-propos');

  return (
    <Section>
      <div className="flex flex-col gap-6">
        <h1 className="font-serif text-4xl font-semibold text-ink sm:text-5xl">
          {page.title}
        </h1>
        {page.sections.map((section, index) => (
          <div key={index} className="flex max-w-2xl flex-col gap-2">
            {section.heading && (
              <h2 className="font-serif text-2xl font-semibold text-ink">
                {section.heading}
              </h2>
            )}
            <p className="text-lg text-ink-muted">{section.body}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}
