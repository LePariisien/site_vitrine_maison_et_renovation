'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Section } from '@/components/ui/Section';
import type { FaqItem } from '@/content/faq';

type FAQSectionProps = {
  title: string;
  items: FaqItem[];
};

export function FAQSection({ title, items }: FAQSectionProps) {
  const [openIds, setOpenIds] = useState<Set<string>>(new Set());

  function toggle(id: string) {
    setOpenIds((current) => {
      const next = new Set(current);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  return (
    <Section>
      <div className="flex flex-col gap-6">
        <h2 className="font-serif text-3xl font-semibold text-ink sm:text-4xl">
          {title}
        </h2>

        <div className="flex flex-col">
          {items.map((item) => {
            const isOpen = openIds.has(item.id);
            const answerId = `faq-answer-${item.id}`;

            return (
              <div key={item.id} className="border-b border-sand py-4">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={answerId}
                  onClick={() => toggle(item.id)}
                  className="flex w-full items-center justify-between gap-4 text-left text-base font-medium text-ink transition-colors duration-200 hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                >
                  <span>{item.question}</span>
                  <ChevronDown
                    className={cn(
                      'h-5 w-5 shrink-0 text-brand transition-transform duration-200',
                      isOpen && 'rotate-180',
                    )}
                    aria-hidden="true"
                  />
                </button>
                <div
                  id={answerId}
                  hidden={!isOpen}
                  className="mt-3 text-ink-muted"
                >
                  {item.answer}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Section>
  );
}
