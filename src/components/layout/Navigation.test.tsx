import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { navigationConfig } from '@/config/navigation.config';
import { Navigation } from './Navigation';

vi.mock('next/navigation', () => ({
  usePathname: () => '/a-propos',
}));

describe('Navigation', () => {
  it('renders every link from navigationConfig', () => {
    render(<Navigation />);

    for (const item of navigationConfig) {
      expect(
        screen.getByRole('link', { name: item.label }),
      ).toBeInTheDocument();
    }
  });

  it('marks the link matching the current pathname as active', () => {
    render(<Navigation />);

    const activeLink = screen.getByRole('link', { name: 'À propos' });
    expect(activeLink).toHaveAttribute('aria-current', 'page');

    const inactiveLink = screen.getByRole('link', { name: 'Réalisations' });
    expect(inactiveLink).not.toHaveAttribute('aria-current');
  });

  it('never marks anchor links (containing "#") as active, regardless of pathname', () => {
    render(<Navigation />);

    expect(
      screen.getByRole('link', { name: 'Prestations' }),
    ).not.toHaveAttribute('aria-current');
  });

  it('only links to pages that already exist (no broken links)', () => {
    render(<Navigation />);

    const hrefs = screen
      .getAllByRole('link')
      .map((link) => link.getAttribute('href'));
    expect(hrefs).toEqual(['/', '/#services', '/realisations', '/a-propos']);
  });

  it('does not render a "Contact" link (covered by the Header CTA button)', () => {
    render(<Navigation />);

    expect(
      screen.queryByRole('link', { name: 'Contact' }),
    ).not.toBeInTheDocument();
  });
});
