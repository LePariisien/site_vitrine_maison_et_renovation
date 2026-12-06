'use client';

import { useCallback, useEffect, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Section } from '@/components/ui/Section';
import type { Testimonial } from '@/content/testimonials';

type TestimonialsSectionProps = {
  title: string;
  testimonials: Testimonial[];
};

function TestimonialRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5" aria-hidden="true">
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          className={cn(
            'h-4 w-4',
            index < rating ? 'fill-brand text-brand' : 'fill-sand text-sand',
          )}
        />
      ))}
    </div>
  );
}

const navButtonClasses =
  'inline-flex items-center justify-center rounded-full border border-brand p-2 text-brand transition-colors duration-200 hover:bg-brand hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-brand';

export function TestimonialsSection({
  title,
  testimonials,
}: TestimonialsSectionProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: false,
    align: 'start',
  });
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const onSelect = useCallback(() => {
    if (!emblaApi) {
      return;
    }
    setCanScrollPrev(emblaApi.canScrollPrev());
    setCanScrollNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) {
      return;
    }

    // Synchronise l'état initial avec l'API embla (source externe) avant
    // de s'abonner à ses événements de sélection.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    onSelect();
    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onSelect);

    return () => {
      emblaApi.off('select', onSelect);
      emblaApi.off('reInit', onSelect);
    };
  }, [emblaApi, onSelect]);

  return (
    <Section>
      <div className="flex flex-col gap-8">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-3xl font-semibold text-ink sm:text-4xl">
            {title}
          </h2>
          <div className="flex gap-2">
            <button
              type="button"
              aria-label="Témoignage précédent"
              disabled={!canScrollPrev}
              onClick={() => emblaApi?.scrollPrev()}
              className={navButtonClasses}
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Témoignage suivant"
              disabled={!canScrollNext}
              onClick={() => emblaApi?.scrollNext()}
              className={navButtonClasses}
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="overflow-hidden" ref={emblaRef}>
          <div className="-ml-6 flex">
            {testimonials.map((testimonial) => (
              <div
                key={testimonial.id}
                className="min-w-0 flex-[0_0_100%] pl-6 sm:flex-[0_0_50%] lg:flex-[0_0_33.3333%]"
              >
                <div className="flex h-full flex-col gap-4 rounded-lg border border-sand bg-white p-6 shadow-sm">
                  {testimonial.rating !== undefined && (
                    <TestimonialRating rating={testimonial.rating} />
                  )}
                  <p className="font-serif text-lg italic text-ink">
                    “{testimonial.quote}”
                  </p>
                  <div className="mt-auto">
                    <p className="font-semibold text-ink">
                      {testimonial.authorName}
                    </p>
                    {testimonial.authorRole && (
                      <p className="text-sm text-ink-muted">
                        {testimonial.authorRole}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}
