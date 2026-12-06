import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { servicesContent } from '@/content/services';
import { ServicesSection } from './ServicesSection';

describe('ServicesSection', () => {
  it('renders the section title and one card per service', () => {
    render(<ServicesSection title="Nos services" services={servicesContent} />);

    expect(
      screen.getByRole('heading', { level: 2, name: 'Nos services' }),
    ).toBeInTheDocument();

    const cardTitles = screen.getAllByRole('heading', { level: 3 });
    expect(cardTitles).toHaveLength(servicesContent.length);
  });
});
