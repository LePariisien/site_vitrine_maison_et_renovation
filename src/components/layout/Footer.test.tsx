import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { navigationConfig } from '@/config/navigation.config';

vi.mock('@/lib/content', () => ({
  getSiteIdentity: vi.fn().mockResolvedValue({
    name: 'Maison & Rénovation',
    logoUrl: '/images/logo.png',
    logoAlt: 'Logo de Maison & Rénovation',
    logoHeight: 64,
  }),
}));

import { Footer } from './Footer';

describe('Footer', () => {
  it('renders the copyright with the current year and the site name from the database', async () => {
    render(await Footer());

    const year = new Date().getFullYear();
    expect(
      screen.getByText(`© ${year} Maison & Rénovation. Tous droits réservés.`),
    ).toBeInTheDocument();
  });

  it('renders every navigation link plus Contact', async () => {
    render(await Footer());

    const nav = screen.getByRole('navigation', { name: 'Pied de page' });
    for (const item of navigationConfig) {
      expect(
        within(nav).getByRole('link', { name: item.label }),
      ).toHaveAttribute('href', item.href);
    }
    expect(within(nav).getByRole('link', { name: 'Contact' })).toHaveAttribute(
      'href',
      '/#contact',
    );
  });

  it('renders the legal links', async () => {
    render(await Footer());

    expect(
      screen.getByRole('link', { name: 'Mentions légales' }),
    ).toHaveAttribute('href', '/mentions-legales');
    expect(
      screen.getByRole('link', { name: 'Politique de confidentialité' }),
    ).toHaveAttribute('href', '/politique-de-confidentialite');
  });
});
