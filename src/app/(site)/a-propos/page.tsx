import { Section } from '@/components/ui/Section';
import { getStaticPage } from '@/lib/content';

export const dynamic = 'force-dynamic';

export default async function AProposPage() {
  const page = await getStaticPage('a-propos');

  return (
    <Section>
      <div className="flex flex-col gap-6">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
          {page.title}
        </h1>
        {page.sections.map((section, index) => (
          <div key={index} className="flex max-w-2xl flex-col gap-2">
            {section.heading && (
              <h2 className="text-xl font-semibold text-gray-900">
                {section.heading}
              </h2>
            )}
            <p className="text-lg text-gray-600">{section.body}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}
