// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { findUnique, findUniqueStaticPage } = vi.hoisted(() => ({
  findUnique: vi.fn(),
  findUniqueStaticPage: vi.fn(),
}));

vi.mock('@/lib/db', () => ({
  prisma: {
    siteSettings: { findUnique },
    staticPage: { findUnique: findUniqueStaticPage },
  },
}));

import { staticPagesContent } from '@/content/static-pages';
import { getSiteIdentity, getStaticPage } from './content';

describe('getSiteIdentity', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns the configured name, logo and logo height', async () => {
    findUnique.mockResolvedValue({
      name: 'Mon Entreprise',
      logo: { url: '/images/logo.png', altText: 'Logo de Mon Entreprise' },
      logoHeight: 96,
    });

    expect(await getSiteIdentity()).toEqual({
      name: 'Mon Entreprise',
      logoUrl: '/images/logo.png',
      logoAlt: 'Logo de Mon Entreprise',
      logoHeight: 96,
    });
  });

  it('falls back to site.config.ts and a default height when SiteSettings has no row yet', async () => {
    findUnique.mockResolvedValue(null);

    const identity = await getSiteIdentity();

    expect(identity.name).toBe('Maison & Rénovation');
    expect(identity.logoUrl).toBe('/images/logo.png');
    expect(identity.logoHeight).toBe(64);
  });

  it('falls back to a generic alt text when none was stored', async () => {
    findUnique.mockResolvedValue({
      name: 'Mon Entreprise',
      logo: { url: '/images/logo.png', altText: null },
    });

    expect((await getSiteIdentity()).logoAlt).toBe('Logo de Mon Entreprise');
  });
});

describe('getStaticPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns the title and ordered sections from the database', async () => {
    findUniqueStaticPage.mockResolvedValue({
      title: 'Titre perso',
      sections: [
        { heading: 'Un', body: 'Premier bloc' },
        { heading: null, body: 'Second bloc' },
      ],
    });

    expect(await getStaticPage('a-propos')).toEqual({
      title: 'Titre perso',
      sections: [
        { heading: 'Un', body: 'Premier bloc' },
        { heading: null, body: 'Second bloc' },
      ],
    });
  });

  it('falls back to the default content when the page has no row yet', async () => {
    findUniqueStaticPage.mockResolvedValue(null);

    expect(await getStaticPage('mentions-legales')).toEqual(
      staticPagesContent['mentions-legales'],
    );
  });
});
