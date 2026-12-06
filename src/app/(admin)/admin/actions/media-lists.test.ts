// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => {
  const model = () => ({
    findUnique: vi.fn(),
    findMany: vi.fn(),
    aggregate: vi.fn(),
    create: vi.fn(),
    update: vi.fn((args: unknown) => args),
    updateMany: vi.fn(),
    delete: vi.fn(),
  });
  const tx = {
    service: model(),
    project: model(),
    media: { create: vi.fn(), update: vi.fn(), deleteMany: vi.fn() },
  };
  return {
    tx,
    verifySession: vi.fn(),
    revalidatePath: vi.fn(),
    redirect: vi.fn((url: string) => {
      throw new Error(`REDIRECT:${url}`);
    }),
  };
});

vi.mock('@/lib/db', () => ({
  prisma: {
    service: mocks.tx.service,
    project: mocks.tx.project,
    $transaction: async (arg: unknown) =>
      typeof arg === 'function'
        ? (arg as (tx: typeof mocks.tx) => unknown)(mocks.tx)
        : arg,
  },
}));
vi.mock('@/lib/auth/dal', () => ({ verifySession: mocks.verifySession }));
vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock('next/navigation', () => ({ redirect: mocks.redirect }));

import {
  deleteProject,
  moveProject,
  saveProject,
  setProjectPublished,
} from './projects';
import {
  deleteService,
  moveService,
  saveService,
  setServicePublished,
} from './services';

const { tx } = mocks;

function form(entries: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(entries)) data.set(key, value);
  return data;
}

const service = {
  title: 'Conception',
  description: 'Un design unique.',
  ctaLabel: 'En savoir plus',
  ctaHref: '/#contact',
  imageUrl: '/globe.svg',
  imageAlt: 'Globe',
  published: 'on',
};

const project = {
  title: 'Restaurant',
  description: 'Un site pour un restaurant.',
  imageUrl: '/globe.svg',
  imageAlt: 'Globe',
  published: 'on',
};

describe('service actions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.verifySession.mockResolvedValue({ id: 'admin', email: 'a@b.fr' });
    tx.service.aggregate.mockResolvedValue({ _max: { order: 1 } });
    tx.media.create.mockResolvedValue({ id: 'media-new' });
  });

  it('refuses everything without a session', async () => {
    mocks.verifySession.mockRejectedValue(new Error('REDIRECT'));

    await expect(saveService(null, undefined, form(service))).rejects.toThrow();
    await expect(moveService('x', 'up')).rejects.toThrow();
    await expect(setServicePublished('x', true)).rejects.toThrow();
    await expect(deleteService('x')).rejects.toThrow();

    expect(tx.service.create).not.toHaveBeenCalled();
    expect(tx.service.delete).not.toHaveBeenCalled();
    expect(tx.media.create).not.toHaveBeenCalled();
  });

  it('creates a service with its image at the end of the list', async () => {
    await expect(saveService(null, undefined, form(service))).rejects.toThrow(
      'REDIRECT:/admin/content/services',
    );

    expect(tx.media.create).toHaveBeenCalledWith({
      data: { url: '/globe.svg', altText: 'Globe' },
    });
    expect(tx.service.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        title: 'Conception',
        imageMediaId: 'media-new',
        published: true,
        order: 2,
      }),
    });
  });

  it('creates a service without image or button', async () => {
    await expect(
      saveService(
        null,
        undefined,
        form({ title: 'T', description: 'D', published: 'on' }),
      ),
    ).rejects.toThrow('REDIRECT');

    expect(tx.media.create).not.toHaveBeenCalled();
    expect(tx.service.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        ctaLabel: null,
        ctaHref: null,
        imageMediaId: null,
      }),
    });
  });

  it('requires the button label and link together, and alt text with an image', async () => {
    const half = await saveService(
      null,
      undefined,
      form({ ...service, ctaHref: '', imageUrl: '/a.png', imageAlt: '' }),
    );

    expect(half?.success).toBe(false);
    expect(half?.errors).toHaveProperty('ctaHref');
    expect(half?.errors).toHaveProperty('imageAlt');
    expect(tx.service.create).not.toHaveBeenCalled();
  });

  it('rejects dangerous links and external images', async () => {
    const result = await saveService(
      null,
      undefined,
      form({
        ...service,
        ctaHref: 'javascript:alert(1)',
        imageUrl: 'https://evil.com/x.png',
      }),
    );

    expect(result?.errors).toHaveProperty('ctaHref');
    expect(result?.errors).toHaveProperty('imageUrl');
    expect(tx.service.create).not.toHaveBeenCalled();
  });

  it('updates the existing image row when editing', async () => {
    tx.service.findUnique.mockResolvedValue({ imageMediaId: 'media-1' });

    const result = await saveService('svc-1', undefined, form(service));

    expect(tx.media.update).toHaveBeenCalledWith({
      where: { id: 'media-1' },
      data: { url: '/globe.svg', altText: 'Globe' },
    });
    expect(tx.service.update).toHaveBeenCalledWith({
      where: { id: 'svc-1' },
      data: expect.objectContaining({ imageMediaId: 'media-1' }),
    });
    expect(tx.media.deleteMany).not.toHaveBeenCalled();
    expect(result?.success).toBe(true);
  });

  it('removes the image link and cleans the orphan media when the image is cleared', async () => {
    tx.service.findUnique.mockResolvedValue({ imageMediaId: 'media-1' });

    await saveService(
      'svc-1',
      undefined,
      form({ title: 'T', description: 'D', published: 'on' }),
    );

    expect(tx.service.update).toHaveBeenCalledWith({
      where: { id: 'svc-1' },
      data: expect.objectContaining({ imageMediaId: null }),
    });
    expect(tx.media.deleteMany).toHaveBeenCalledWith({
      where: expect.objectContaining({ id: 'media-1' }),
    });
  });

  it('reports a service that no longer exists', async () => {
    tx.service.findUnique.mockResolvedValue(null);

    const result = await saveService('gone', undefined, form(service));

    expect(result?.message).toContain('n’existe plus');
    expect(tx.service.update).not.toHaveBeenCalled();
  });

  it('deletes the service then its unused media', async () => {
    tx.service.findUnique.mockResolvedValue({ imageMediaId: 'media-1' });

    await deleteService('svc-1');

    expect(tx.service.delete).toHaveBeenCalledWith({ where: { id: 'svc-1' } });
    expect(tx.media.deleteMany).toHaveBeenCalledWith({
      where: expect.objectContaining({ id: 'media-1' }),
    });
  });

  it('ignores deleting an unknown service', async () => {
    tx.service.findUnique.mockResolvedValue(null);

    await deleteService('gone');

    expect(tx.service.delete).not.toHaveBeenCalled();
  });

  it('reorders and toggles publication', async () => {
    tx.service.findMany.mockResolvedValue([{ id: 'a' }, { id: 'b' }]);

    await moveService('b', 'up');
    expect(tx.service.update).toHaveBeenNthCalledWith(1, {
      where: { id: 'b' },
      data: { order: 0 },
    });

    await setServicePublished('a', false);
    expect(tx.service.updateMany).toHaveBeenCalledWith({
      where: { id: 'a' },
      data: { published: false },
    });
  });
});

describe('project actions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.verifySession.mockResolvedValue({ id: 'admin', email: 'a@b.fr' });
    tx.project.aggregate.mockResolvedValue({ _max: { order: null } });
    tx.media.create.mockResolvedValue({ id: 'media-new' });
  });

  it('refuses everything without a session', async () => {
    mocks.verifySession.mockRejectedValue(new Error('REDIRECT'));

    await expect(saveProject(null, undefined, form(project))).rejects.toThrow();
    await expect(moveProject('x', 'up')).rejects.toThrow();
    await expect(setProjectPublished('x', true)).rejects.toThrow();
    await expect(deleteProject('x')).rejects.toThrow();

    expect(tx.project.create).not.toHaveBeenCalled();
    expect(tx.project.delete).not.toHaveBeenCalled();
  });

  it('creates a project with its required image', async () => {
    await expect(saveProject(null, undefined, form(project))).rejects.toThrow(
      'REDIRECT:/admin/content/projects',
    );

    expect(tx.media.create).toHaveBeenCalled();
    expect(tx.project.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ imageMediaId: 'media-new', order: 0 }),
    });
  });

  it('requires an image and its alt text', async () => {
    const result = await saveProject(
      null,
      undefined,
      form({ title: 'T', description: 'D' }),
    );

    expect(result?.errors).toHaveProperty('imageUrl');
    expect(result?.errors).toHaveProperty('imageAlt');
    expect(tx.project.create).not.toHaveBeenCalled();
  });

  it('updates the image of an existing project', async () => {
    tx.project.findUnique.mockResolvedValue({ imageMediaId: 'media-1' });

    const result = await saveProject('prj-1', undefined, form(project));

    expect(tx.media.update).toHaveBeenCalledWith({
      where: { id: 'media-1' },
      data: { url: '/globe.svg', altText: 'Globe' },
    });
    expect(tx.project.update).toHaveBeenCalledWith({
      where: { id: 'prj-1' },
      data: expect.objectContaining({ imageMediaId: 'media-1' }),
    });
    expect(result?.success).toBe(true);
  });

  it('deletes the project before its media (Restrict relation)', async () => {
    tx.project.findUnique.mockResolvedValue({ imageMediaId: 'media-1' });
    const order: string[] = [];
    tx.project.delete.mockImplementation(() => order.push('project'));
    tx.media.deleteMany.mockImplementation(() => order.push('media'));

    await deleteProject('prj-1');

    expect(order).toEqual(['project', 'media']);
  });
});
