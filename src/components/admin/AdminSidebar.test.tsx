import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CONTENT_SECTIONS } from '@/lib/admin-nav';

const pathname = vi.hoisted(() => ({ value: '/admin' }));

vi.mock('next/navigation', () => ({ usePathname: () => pathname.value }));

import { AdminSidebar } from './AdminSidebar';

function renderSidebar() {
  render(<AdminSidebar email="admin@example.com" logoutAction={vi.fn()} />);
}

describe('AdminSidebar', () => {
  beforeEach(() => {
    pathname.value = '/admin';
  });

  it('lists the main links and every content section', () => {
    renderSidebar();

    expect(
      screen.getByRole('link', { name: 'Tableau de bord' }),
    ).toHaveAttribute('href', '/admin');
    expect(screen.getByRole('link', { name: 'Messages' })).toHaveAttribute(
      'href',
      '/admin/messages',
    );
    expect(screen.getByRole('link', { name: 'Contenu' })).toHaveAttribute(
      'href',
      '/admin/content',
    );
    for (const section of CONTENT_SECTIONS) {
      expect(screen.getByRole('link', { name: section.title })).toHaveAttribute(
        'href',
        section.href,
      );
    }
  });

  it('shows the admin email and a logout button', () => {
    renderSidebar();

    expect(screen.getByText('admin@example.com')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Déconnexion' }),
    ).toBeInTheDocument();
  });

  it('marks only the dashboard as current on /admin', () => {
    renderSidebar();

    expect(
      screen.getByRole('link', { name: 'Tableau de bord' }),
    ).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Messages' })).not.toHaveAttribute(
      'aria-current',
    );
    expect(screen.getByRole('link', { name: 'Services' })).not.toHaveAttribute(
      'aria-current',
    );
  });

  it('marks a content section as current on its sub-pages, not the Contenu parent', () => {
    pathname.value = '/admin/content/services/abc123';
    renderSidebar();

    expect(screen.getByRole('link', { name: 'Services' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('link', { name: 'Contenu' })).not.toHaveAttribute(
      'aria-current',
    );
    expect(
      screen.getByRole('link', { name: 'Tableau de bord' }),
    ).not.toHaveAttribute('aria-current');
  });

  it('marks Messages as current on a message detail page', () => {
    pathname.value = '/admin/messages/xyz';
    renderSidebar();

    expect(screen.getByRole('link', { name: 'Messages' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('marks Contenu as current on the content index', () => {
    pathname.value = '/admin/content';
    renderSidebar();

    expect(screen.getByRole('link', { name: 'Contenu' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('toggles the mobile menu and closes it with Escape', () => {
    renderSidebar();

    const toggle = screen.getByRole('button', { name: 'Ouvrir le menu' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(toggle);
    expect(
      screen.getByRole('button', { name: 'Fermer le menu' }),
    ).toHaveAttribute('aria-expanded', 'true');

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(
      screen.getByRole('button', { name: 'Ouvrir le menu' }),
    ).toHaveAttribute('aria-expanded', 'false');
  });

  it('closes the mobile menu after following a link', () => {
    renderSidebar();

    fireEvent.click(screen.getByRole('button', { name: 'Ouvrir le menu' }));
    fireEvent.click(screen.getByRole('link', { name: 'FAQ' }));

    expect(
      screen.getByRole('button', { name: 'Ouvrir le menu' }),
    ).toHaveAttribute('aria-expanded', 'false');
  });
});
