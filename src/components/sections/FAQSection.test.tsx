import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { faqContent } from '@/content/faq';
import { FAQSection } from './FAQSection';

describe('FAQSection', () => {
  it('expands a question on click (aria-expanded becomes true)', () => {
    render(<FAQSection title="Questions fréquentes" items={faqContent} />);

    const [firstQuestion] = faqContent;
    if (!firstQuestion) {
      throw new Error('faqContent must contain at least one item');
    }

    const trigger = screen.getByRole('button', {
      name: firstQuestion.question,
    });

    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(trigger);

    expect(trigger).toHaveAttribute('aria-expanded', 'true');
  });
});
