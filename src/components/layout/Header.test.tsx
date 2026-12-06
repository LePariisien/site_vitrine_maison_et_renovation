import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
}));
vi.mock('@/lib/content', () => ({
  getSiteIdentity: vi.fn().mockResolvedValue({
    name: 'Maison & Rénovation',
    logoUrl: '/images/logo.png',
    logoAlt: 'Logo de Maison & Rénovation',
    logoHeight: 96,
  }),
}));

import { Header } from './Header';

function getHeaderBar() {
  return document.querySelector('header > div');
}

describe('Header', () => {
  it('renders the logo, the navigation and the contact CTA', async () => {
    render(await Header());

    expect(screen.getByRole('navigation')).toBeInTheDocument();
    expect(
      screen.getAllByRole('link', { name: 'Contact' }).length,
    ).toBeGreaterThan(0);
  });

  it('keeps the bar at a fixed height and lets a taller logo overflow via negative margin', async () => {
    render(await Header());

    expect(getHeaderBar()).toHaveClass('h-16');
    const logo = screen.getByRole('img', {
      name: 'Logo de Maison & Rénovation',
    });
    expect(logo).toHaveStyle({ height: '96px', marginBlock: '-16px' });
  });

  it('does not apply a negative margin when the logo is at or below the bar height', async () => {
    const { getSiteIdentity } = await import('@/lib/content');
    vi.mocked(getSiteIdentity).mockResolvedValueOnce({
      name: 'Maison & Rénovation',
      logoUrl: '/images/logo.png',
      logoAlt: 'Logo de Maison & Rénovation',
      logoHeight: 64,
    });

    render(await Header());

    expect(getHeaderBar()).toHaveClass('h-16');
    const logo = screen.getByRole('img', {
      name: 'Logo de Maison & Rénovation',
    });
    expect(logo).toHaveStyle({ height: '64px' });
    expect(logo.style.marginBlock).toBe('');
  });
});
