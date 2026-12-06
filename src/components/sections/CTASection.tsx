import { Button } from '@/components/ui/Button';
import { Section } from '@/components/ui/Section';
import type { CtaContent } from '@/content/cta';

type CTASectionProps = {
  content: CtaContent;
};

export function CTASection({ content: ctaContent }: CTASectionProps) {
  return (
    <Section>
      <div className="rounded-lg border-2 border-gray-200 bg-white px-6 py-12 text-center sm:px-12">
        <h2 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
          {ctaContent.title}
        </h2>
        {ctaContent.subtitle && (
          <p className="mx-auto mt-4 max-w-2xl text-lg text-gray-600">
            {ctaContent.subtitle}
          </p>
        )}
        <div className="mt-8">
          <Button variant="primary" href={ctaContent.button.href}>
            {ctaContent.button.label}
          </Button>
        </div>
      </div>
    </Section>
  );
}
