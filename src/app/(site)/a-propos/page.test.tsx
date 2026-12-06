import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

const { getStaticPage } = vi.hoisted(() => ({ getStaticPage: vi.fn() }));

vi.mock('@/lib/content', () => ({ getStaticPage }));

import AProposPage from './page';

describe('AProposPage', () => {
  it('renders the title and each section, with headings only when present', async () => {
    getStaticPage.mockResolvedValue({
      title: 'Qui sommes-nous',
      sections: [
        { heading: null, body: 'Premier paragraphe.' },
        { heading: 'Notre mission', body: 'Deuxième paragraphe.' },
      ],
    });

    render(await AProposPage());

    expect(getStaticPage).toHaveBeenCalledWith('a-propos');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Qui sommes-nous' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Notre mission' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Premier paragraphe.')).toBeInTheDocument();
    expect(screen.getByText('Deuxième paragraphe.')).toBeInTheDocument();
  });
});
