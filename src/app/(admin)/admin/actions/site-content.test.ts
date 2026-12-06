// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => {
  const tx = {
    heroContent: { findUnique: vi.fn(), upsert: vi.fn() },
    siteSettings: { findUnique: vi.fn(), upsert: vi.fn() },
    media: { update: vi.fn(), create: vi.fn() },
  };
  return {
    tx,
    ctaUpsert: vi.fn(),
    verifySession: vi.fn(),
    revalidatePath: vi.fn(),
  };
});

vi.mock('@/lib/db', () => ({
  prisma: {
    $transaction: async (callback: (tx: typeof mocks.tx) => unknown) =>
      callback(mocks.tx),
    ctaContent: { upsert: mocks.ctaUpsert },
  },
}));
vi.mock('@/lib/auth/dal', () => ({ verifySession: mocks.verifySession }));
vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidatePath }));

import { saveContactDetails, saveCta, saveHero } from './site-content';

function form(entries: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(entries)) data.set(key, value);
  return data;
}

const validHero = {
  title: 'Nouveau titre',
  subtitle: 'Nouveau sous-titre',
  primaryLabel: 'Devis',
  primaryHref: '/#contact',
  secondaryLabel: 'Services',
  secondaryHref: '/#services',
  trustIndicator: '',
  imageUrl: '/images/nouvelle.png',
  imageAlt: 'Une image',
};

const validContactDetails = {
  siteName: 'Mon Entreprise',
  logoUrl: '/images/logo-new.png',
  logoHeight: '96',
  email: 'contact@site.fr',
  phone: '',
  address: '1 rue X',
};

describe('site content actions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.verifySession.mockResolvedValue({ id: 'admin', email: 'a@b.fr' });
  });

  describe('without a session', () => {
    it('refuses everything and writes nothing', async () => {
      mocks.verifySession.mockRejectedValue(new Error('REDIRECT'));

      await expect(saveHero(undefined, form(validHero))).rejects.toThrow();
      await expect(saveCta(undefined, form({}))).rejects.toThrow();
      await expect(
        saveContactDetails(undefined, form(validContactDetails)),
      ).rejects.toThrow();

      expect(mocks.tx.heroContent.upsert).not.toHaveBeenCalled();
      expect(mocks.ctaUpsert).not.toHaveBeenCalled();
      expect(mocks.tx.siteSettings.upsert).not.toHaveBeenCalled();
    });
  });

  describe('saveHero', () => {
    it('updates the existing image row and upserts the hero', async () => {
      mocks.tx.heroContent.findUnique.mockResolvedValue({
        imageMediaId: 'media-1',
      });

      const result = await saveHero(undefined, form(validHero));

      expect(mocks.tx.media.update).toHaveBeenCalledWith({
        where: { id: 'media-1' },
        data: { url: '/images/nouvelle.png', altText: 'Une image' },
      });
      expect(mocks.tx.heroContent.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'singleton' },
          update: expect.objectContaining({
            title: 'Nouveau titre',
            trustIndicator: null,
            imageMediaId: 'media-1',
          }),
        }),
      );
      expect(mocks.revalidatePath).toHaveBeenCalled();
      expect(result?.success).toBe(true);
    });

    it('creates the image row when there is no hero yet', async () => {
      mocks.tx.heroContent.findUnique.mockResolvedValue(null);
      mocks.tx.media.create.mockResolvedValue({ id: 'media-new' });

      await saveHero(undefined, form(validHero));

      expect(mocks.tx.media.create).toHaveBeenCalled();
      expect(mocks.tx.heroContent.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          create: expect.objectContaining({
            id: 'singleton',
            imageMediaId: 'media-new',
          }),
        }),
      );
    });

    it('rejects invalid input without touching the database', async () => {
      const result = await saveHero(
        undefined,
        form({
          ...validHero,
          primaryHref: 'javascript:alert(1)',
          imageUrl: '//evil.com/x.png',
        }),
      );

      expect(result?.success).toBe(false);
      expect(result?.errors).toHaveProperty('primaryHref');
      expect(result?.errors).toHaveProperty('imageUrl');
      expect(result?.values?.title).toBe('Nouveau titre');
      expect(mocks.tx.heroContent.upsert).not.toHaveBeenCalled();
    });
  });

  describe('saveCta', () => {
    it('upserts the CTA with an optional subtitle', async () => {
      const result = await saveCta(
        undefined,
        form({
          title: 'Titre',
          subtitle: '',
          buttonLabel: 'Go',
          buttonHref: '/x',
        }),
      );

      expect(mocks.ctaUpsert).toHaveBeenCalledWith(
        expect.objectContaining({
          update: {
            title: 'Titre',
            subtitle: null,
            buttonLabel: 'Go',
            buttonHref: '/x',
          },
        }),
      );
      expect(result?.success).toBe(true);
    });

    it('rejects a missing title', async () => {
      const result = await saveCta(
        undefined,
        form({ title: '', buttonLabel: 'Go', buttonHref: '/x' }),
      );

      expect(result?.errors).toHaveProperty('title');
      expect(mocks.ctaUpsert).not.toHaveBeenCalled();
    });
  });

  describe('saveContactDetails', () => {
    it('updates the existing logo row and upserts name, logo and coordinates', async () => {
      mocks.tx.siteSettings.findUnique.mockResolvedValue({
        logoMediaId: 'logo-media-1',
      });

      const result = await saveContactDetails(
        undefined,
        form(validContactDetails),
      );

      expect(mocks.tx.media.update).toHaveBeenCalledWith({
        where: { id: 'logo-media-1' },
        data: {
          url: '/images/logo-new.png',
          altText: 'Logo de Mon Entreprise',
        },
      });
      expect(mocks.tx.siteSettings.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          update: {
            name: 'Mon Entreprise',
            logoMediaId: 'logo-media-1',
            logoHeight: 96,
            email: 'contact@site.fr',
            phone: null,
            address: '1 rue X',
          },
        }),
      );
      expect(result?.success).toBe(true);
    });

    it('creates the logo row when there are no settings yet', async () => {
      mocks.tx.siteSettings.findUnique.mockResolvedValue(null);
      mocks.tx.media.create.mockResolvedValue({ id: 'logo-media-new' });

      await saveContactDetails(undefined, form(validContactDetails));

      expect(mocks.tx.media.create).toHaveBeenCalledWith({
        data: {
          url: '/images/logo-new.png',
          altText: 'Logo de Mon Entreprise',
        },
      });
      expect(mocks.tx.siteSettings.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          create: expect.objectContaining({
            id: 'singleton',
            logoMediaId: 'logo-media-new',
            logoHeight: 96,
          }),
        }),
      );
    });

    it('rejects an invalid email without touching the database', async () => {
      const result = await saveContactDetails(
        undefined,
        form({ ...validContactDetails, email: 'nope' }),
      );

      expect(result?.errors).toHaveProperty('email');
      expect(mocks.tx.siteSettings.upsert).not.toHaveBeenCalled();
    });

    it('rejects a missing site name or logo', async () => {
      const result = await saveContactDetails(
        undefined,
        form({ ...validContactDetails, siteName: '', logoUrl: '' }),
      );

      expect(result?.errors).toHaveProperty('siteName');
      expect(result?.errors).toHaveProperty('logoUrl');
      expect(mocks.tx.siteSettings.upsert).not.toHaveBeenCalled();
    });

    it('rejects an external logo path', async () => {
      const result = await saveContactDetails(
        undefined,
        form({ ...validContactDetails, logoUrl: 'https://evil.com/logo.png' }),
      );

      expect(result?.errors).toHaveProperty('logoUrl');
      expect(mocks.tx.siteSettings.upsert).not.toHaveBeenCalled();
    });

    it('rejects a logo height out of the allowed range', async () => {
      const result = await saveContactDetails(
        undefined,
        form({ ...validContactDetails, logoHeight: '300' }),
      );

      expect(result?.errors).toHaveProperty('logoHeight');
      expect(mocks.tx.siteSettings.upsert).not.toHaveBeenCalled();
    });
  });
});
