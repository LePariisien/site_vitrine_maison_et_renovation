// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  staticPage: { upsert: vi.fn() },
  staticPageSection: {
    aggregate: vi.fn(),
    create: vi.fn(),
    updateMany: vi.fn(),
    findMany: vi.fn(),
    update: vi.fn((args: unknown) => args),
    deleteMany: vi.fn(),
  },
  transaction: vi.fn(),
  verifySession: vi.fn(),
  revalidatePath: vi.fn(),
  redirect: vi.fn((url: string) => {
    throw new Error(`REDIRECT:${url}`);
  }),
}));

vi.mock('@/lib/db', () => ({
  prisma: {
    staticPage: mocks.staticPage,
    staticPageSection: mocks.staticPageSection,
    $transaction: mocks.transaction,
  },
}));
vi.mock('@/lib/auth/dal', () => ({ verifySession: mocks.verifySession }));
vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock('next/navigation', () => ({ redirect: mocks.redirect }));

import {
  deleteStaticPageSection,
  moveStaticPageSection,
  saveStaticPageSection,
  saveStaticPageTitle,
} from './static-pages';

function form(entries: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(entries)) data.set(key, value);
  return data;
}

describe('static page actions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.verifySession.mockResolvedValue({ id: 'admin', email: 'a@b.fr' });
    mocks.transaction.mockResolvedValue([]);
  });

  describe('without a session', () => {
    it('refuses every action and writes nothing', async () => {
      mocks.verifySession.mockRejectedValue(new Error('REDIRECT'));

      await expect(
        saveStaticPageTitle('a-propos', undefined, form({ title: 'T' })),
      ).rejects.toThrow();
      await expect(
        saveStaticPageSection(
          'a-propos',
          null,
          undefined,
          form({ heading: '', body: 'B' }),
        ),
      ).rejects.toThrow();
      await expect(
        moveStaticPageSection('a-propos', 'section-1', 'up'),
      ).rejects.toThrow();
      await expect(
        deleteStaticPageSection('a-propos', 'section-1'),
      ).rejects.toThrow();

      expect(mocks.staticPage.upsert).not.toHaveBeenCalled();
      expect(mocks.staticPageSection.create).not.toHaveBeenCalled();
      expect(mocks.staticPageSection.deleteMany).not.toHaveBeenCalled();
      expect(mocks.transaction).not.toHaveBeenCalled();
    });
  });

  describe('saveStaticPageTitle', () => {
    it('upserts the page title', async () => {
      const result = await saveStaticPageTitle(
        'a-propos',
        undefined,
        form({ title: 'Notre histoire' }),
      );

      expect(mocks.staticPage.upsert).toHaveBeenCalledWith({
        where: { pageKey: 'a-propos' },
        create: { pageKey: 'a-propos', title: 'Notre histoire' },
        update: { title: 'Notre histoire' },
      });
      expect(result?.success).toBe(true);
    });

    it('rejects a missing title', async () => {
      const result = await saveStaticPageTitle(
        'a-propos',
        undefined,
        form({ title: '' }),
      );

      expect(result?.errors).toHaveProperty('title');
      expect(mocks.staticPage.upsert).not.toHaveBeenCalled();
    });
  });

  describe('saveStaticPageSection', () => {
    it('creates a section at the end of the list and redirects to the page editor', async () => {
      mocks.staticPage.upsert.mockResolvedValue({ id: 'page-1' });
      mocks.staticPageSection.aggregate.mockResolvedValue({
        _max: { order: 1 },
      });

      await expect(
        saveStaticPageSection(
          'a-propos',
          null,
          undefined,
          form({ heading: 'Titre', body: 'Texte' }),
        ),
      ).rejects.toThrow('REDIRECT:/admin/content/pages/a-propos');

      expect(mocks.staticPageSection.create).toHaveBeenCalledWith({
        data: {
          heading: 'Titre',
          body: 'Texte',
          pageId: 'page-1',
          order: 2,
        },
      });
    });

    it('allows an empty heading', async () => {
      mocks.staticPage.upsert.mockResolvedValue({ id: 'page-1' });
      mocks.staticPageSection.aggregate.mockResolvedValue({
        _max: { order: null },
      });

      await expect(
        saveStaticPageSection(
          'a-propos',
          null,
          undefined,
          form({ heading: '', body: 'Texte' }),
        ),
      ).rejects.toThrow('REDIRECT');

      expect(mocks.staticPageSection.create).toHaveBeenCalledWith({
        data: { heading: null, body: 'Texte', pageId: 'page-1', order: 0 },
      });
    });

    it('rejects a missing body', async () => {
      const result = await saveStaticPageSection(
        'a-propos',
        null,
        undefined,
        form({ heading: 'Titre', body: '' }),
      );

      expect(result?.errors).toHaveProperty('body');
      expect(mocks.staticPageSection.create).not.toHaveBeenCalled();
    });

    it('updates an existing section scoped to the page', async () => {
      mocks.staticPageSection.updateMany.mockResolvedValue({ count: 1 });

      const result = await saveStaticPageSection(
        'a-propos',
        'section-1',
        undefined,
        form({ heading: 'Titre', body: 'Texte modifié' }),
      );

      expect(mocks.staticPageSection.updateMany).toHaveBeenCalledWith({
        where: { id: 'section-1', page: { pageKey: 'a-propos' } },
        data: { heading: 'Titre', body: 'Texte modifié' },
      });
      expect(result?.success).toBe(true);
    });

    it('reports a section that no longer exists', async () => {
      mocks.staticPageSection.updateMany.mockResolvedValue({ count: 0 });

      const result = await saveStaticPageSection(
        'a-propos',
        'gone',
        undefined,
        form({ heading: '', body: 'Texte' }),
      );

      expect(result?.success).toBe(false);
      expect(result?.message).toContain('n’existe plus');
    });
  });

  describe('moveStaticPageSection', () => {
    it('reorders sections scoped to the page', async () => {
      mocks.staticPageSection.findMany.mockResolvedValue([
        { id: 'a' },
        { id: 'b' },
        { id: 'c' },
      ]);

      await moveStaticPageSection('a-propos', 'c', 'up');

      expect(mocks.staticPageSection.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { page: { pageKey: 'a-propos' } } }),
      );
      expect(mocks.staticPageSection.update).toHaveBeenNthCalledWith(1, {
        where: { id: 'a' },
        data: { order: 0 },
      });
      expect(mocks.staticPageSection.update).toHaveBeenNthCalledWith(2, {
        where: { id: 'c' },
        data: { order: 1 },
      });
      expect(mocks.transaction).toHaveBeenCalledTimes(1);
    });

    it('does nothing at the edges', async () => {
      mocks.staticPageSection.findMany.mockResolvedValue([
        { id: 'a' },
        { id: 'b' },
      ]);

      await moveStaticPageSection('a-propos', 'a', 'up');

      expect(mocks.transaction).not.toHaveBeenCalled();
    });
  });

  describe('deleteStaticPageSection', () => {
    it('deletes a section scoped to the page', async () => {
      await deleteStaticPageSection('a-propos', 'section-1');

      expect(mocks.staticPageSection.deleteMany).toHaveBeenCalledWith({
        where: { id: 'section-1', page: { pageKey: 'a-propos' } },
      });
    });
  });
});
