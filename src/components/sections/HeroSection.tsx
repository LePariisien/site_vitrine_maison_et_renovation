import Image from 'next/image';
import { Button } from '@/components/ui/Button';
import { Section } from '@/components/ui/Section';
import type { HeroContent } from '@/content/hero';

type HeroSectionProps = {
  content: HeroContent;
};

export function HeroSection({ content: heroContent }: HeroSectionProps) {
  return (
    <Section className="bg-gradient-to-br from-blue-50 via-white to-white">
      <div className="grid items-center gap-10 md:grid-cols-2 md:gap-12">
        <div className="flex flex-col gap-6">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl lg:text-5xl">
            {heroContent.title}
          </h1>
          <p className="text-lg text-gray-600">{heroContent.subtitle}</p>
          <div className="flex flex-wrap gap-4">
            <Button variant="primary" href={heroContent.primaryButton.href}>
              {heroContent.primaryButton.label}
            </Button>
            <Button variant="secondary" href={heroContent.secondaryButton.href}>
              {heroContent.secondaryButton.label}
            </Button>
          </div>
          {heroContent.trustIndicator && (
            <p className="text-sm text-gray-500">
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
