import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { testimonialsContent } from '@/content/testimonials';
import { TestimonialsSection } from './TestimonialsSection';

describe('TestimonialsSection', () => {
  it('renders every testimonial from testimonials content', () => {
    render(
      <TestimonialsSection
        title="Ils nous font confiance"
        testimonials={testimonialsContent}
      />,
    );

    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Ils nous font confiance',
      }),
    ).toBeInTheDocument();

    for (const testimonial of testimonialsContent) {
      expect(screen.getByText(testimonial.authorName)).toBeInTheDocument();
    }
  });

  it('renders accessible previous/next navigation buttons', () => {
    render(
      <TestimonialsSection
        title="Ils nous font confiance"
        testimonials={testimonialsContent}
      />,
    );

    expect(
      screen.getByRole('button', { name: 'Témoignage précédent' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Témoignage suivant' }),
    ).toBeInTheDocument();
  });
});
