import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ctaContent } from '@/content/cta';
import { CTASection } from './CTASection';

describe('CTASection', () => {
  it('renders the title and the button from cta content', () => {
    render(<CTASection content={ctaContent} />);

    expect(
      screen.getByRole('heading', { level: 2, name: ctaContent.title }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: ctaContent.button.label }),
    ).toBeInTheDocument();
  });
});
