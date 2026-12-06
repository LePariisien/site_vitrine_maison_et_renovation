import { Button } from '@/components/ui/Button';
import { Section } from '@/components/ui/Section';
import type { CtaContent } from '@/content/cta';

type CTASectionProps = {
  content: CtaContent;
};

export function CTASection({ content: ctaContent }: CTASectionProps) {
  return (
    <Section>
      <div className="rounded-lg bg-sand px-6 py-12 text-center sm:px-12">
        <h2 className="font-serif text-3xl font-semibold text-ink sm:text-4xl">
          {ctaContent.title}
        </h2>
        {ctaContent.subtitle && (
          <p className="mx-auto mt-4 max-w-2xl text-lg text-ink-muted">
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
