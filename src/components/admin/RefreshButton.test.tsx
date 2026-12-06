import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

const { refresh } = vi.hoisted(() => ({ refresh: vi.fn() }));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh }),
}));

import { RefreshButton } from './RefreshButton';

describe('RefreshButton', () => {
  it('refreshes the current route on click', () => {
    render(<RefreshButton />);

    fireEvent.click(screen.getByRole('button', { name: 'Actualiser' }));

    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it('accepts a custom label', () => {
    render(<RefreshButton label="Rafraîchir" />);

    expect(
      screen.getByRole('button', { name: 'Rafraîchir' }),
    ).toBeInTheDocument();
  });
});
