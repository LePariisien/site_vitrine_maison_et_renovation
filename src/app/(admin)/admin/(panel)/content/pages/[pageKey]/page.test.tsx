import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

const { getStaticPageTitleFormValues, listStaticPageSections } = vi.hoisted(
  () => ({
    getStaticPageTitleFormValues: vi.fn(),
    listStaticPageSections: vi.fn(),
  }),
);

vi.mock('@/lib/content-admin/queries', () => ({
  getStaticPageTitleFormValues,
  listStaticPageSections,
}));

import AdminStaticPagePage from './page';

describe('AdminStaticPagePage', () => {
  it('renders 404 for an unknown page key', async () => {
    await expect(
      AdminStaticPagePage({
        params: Promise.resolve({ pageKey: 'not-a-real-page' }),
      }),
    ).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
  });

  it('renders the title form and the section list for a known page key', async () => {
    getStaticPageTitleFormValues.mockResolvedValue({ title: 'À propos' });
    listStaticPageSections.mockResolvedValue([
      { id: 's1', title: 'Notre mission', subtitle: 'Un extrait' },
    ]);

    render(
      await AdminStaticPagePage({
        params: Promise.resolve({ pageKey: 'a-propos' }),
      }),
    );

    expect(getStaticPageTitleFormValues).toHaveBeenCalledWith('a-propos');
    expect(screen.getByDisplayValue('À propos')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Notre mission' })).toHaveAttribute(
      'href',
      '/admin/content/pages/a-propos/sections/s1',
    );
    expect(
      screen.getByRole('link', { name: 'Ajouter un bloc' }),
    ).toHaveAttribute('href', '/admin/content/pages/a-propos/sections/new');
  });
});
