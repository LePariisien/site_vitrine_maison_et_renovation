import Image from 'next/image';
import { Button } from '@/components/ui/Button';
import { Section } from '@/components/ui/Section';
import type { HeroContent } from '@/content/hero';

type HeroSectionProps = {
  content: HeroContent;
};

export function HeroSection({ content: heroContent }: HeroSectionProps) {
  return (
    <Section className="bg-gradient-to-br from-sand-light via-ivory to-ivory">
      <div className="grid items-center gap-10 md:grid-cols-2 md:gap-12">
        <div className="animate-fade-in-up flex flex-col gap-6">
          <h1 className="font-serif text-4xl font-semibold leading-tight text-ink sm:text-5xl lg:text-6xl">
            {heroContent.title}
          </h1>
          <p className="text-lg text-ink-muted">{heroContent.subtitle}</p>
          <div className="flex flex-wrap gap-4">
            <Button variant="primary" href={heroContent.primaryButton.href}>
              {heroContent.primaryButton.label}
            </Button>
            <Button variant="secondary" href={heroContent.secondaryButton.href}>
              {heroContent.secondaryButton.label}
            </Button>
          </div>
          {heroContent.trustIndicator && (
            <p className="text-sm text-ink-muted">
              {heroContent.trustIndicator}
            </p>
          )}
        </div>

        <div className="relative aspect-video w-full overflow-hidden rounded-lg">
          <Image
            src={heroContent.image.src}
            alt={heroContent.image.alt}
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
            priority
          />
        </div>
      </div>
    </Section>
  );
}
