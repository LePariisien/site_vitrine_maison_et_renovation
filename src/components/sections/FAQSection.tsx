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
        <h2 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
          {title}
        </h2>

        <div className="flex flex-col">
          {items.map((item) => {
            const isOpen = openIds.has(item.id);
            const answerId = `faq-answer-${item.id}`;

            return (
              <div key={item.id} className="border-b border-gray-200 py-4">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={answerId}
                  onClick={() => toggle(item.id)}
                  className="flex w-full items-center justify-between gap-4 text-left text-base font-medium text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                >
                  <span>{item.question}</span>
                  <ChevronDown
                    className={cn(
                      'h-5 w-5 shrink-0 text-gray-500 transition-transform',
                      isOpen && 'rotate-180',
                    )}
                    aria-hidden="true"
                  />
                </button>
                <div
                  id={answerId}
                  hidden={!isOpen}
                  className="mt-3 text-gray-600"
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
