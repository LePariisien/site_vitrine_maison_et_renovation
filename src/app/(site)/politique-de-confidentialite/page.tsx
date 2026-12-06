import { Section } from '@/components/ui/Section';
import { getStaticPage } from '@/lib/content';

export const dynamic = 'force-dynamic';

export default async function PolitiqueDeConfidentialitePage() {
  const page = await getStaticPage('politique-de-confidentialite');

  return (
    <Section>
      <div className="flex flex-col gap-10">
        <div className="flex flex-col gap-4">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            {page.title}
          </h1>
          <div className="rounded-md border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
            Cette page est une trame à compléter avant la mise en ligne du site
            — ce n’est pas un contenu juridique définitif.
          </div>
        </div>

        <div className="flex flex-col gap-8">
          {page.sections.map((section, index) => (
            <section key={index} className="flex flex-col gap-2">
              {section.heading && (
                <h2 className="text-xl font-semibold text-gray-900">
                  {section.heading}
                </h2>
              )}
              <p className="text-gray-600">{section.body}</p>
            </section>
          ))}
        </div>
      </div>
    </Section>
  );
}
