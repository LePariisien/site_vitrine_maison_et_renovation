import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Footer } from './Footer';

describe('Footer', () => {
  it('renders the copyright with the current year and the expected links', () => {
    render(<Footer />);

    const year = new Date().getFullYear();
    expect(
      screen.getByText(`© ${year} Template Vitrine. Tous droits réservés.`),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Mentions légales' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Politique de confidentialité' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Contact' })).toBeInTheDocument();
  });
});
