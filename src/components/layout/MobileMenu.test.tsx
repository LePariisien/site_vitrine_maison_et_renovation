import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MobileMenu } from './MobileMenu';

describe('MobileMenu', () => {
  it('is closed by default', () => {
    render(<MobileMenu />);
    const toggle = screen.getByRole('button', { name: 'Ouvrir le menu' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  it('opens on click and shows the navigation links', () => {
    render(<MobileMenu />);

    const toggle = screen.getByRole('button', { name: 'Ouvrir le menu' });
    fireEvent.click(toggle);

    expect(
      screen.getByRole('button', { name: 'Fermer le menu' }),
    ).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('link', { name: 'Contact' })).toBeVisible();
  });

  it('closes again on a second click', () => {
    render(<MobileMenu />);

    const toggle = screen.getByRole('button', { name: 'Ouvrir le menu' });
    fireEvent.click(toggle);
    fireEvent.click(screen.getByRole('button', { name: 'Fermer le menu' }));

    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });
});
