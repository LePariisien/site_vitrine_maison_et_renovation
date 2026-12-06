// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => {
  const model = () => ({
    aggregate: vi.fn(),
    create: vi.fn(),
    updateMany: vi.fn(),
    findMany: vi.fn(),
    update: vi.fn((args: unknown) => args),
    deleteMany: vi.fn(),
  });
  return {
    faqItem: model(),
    testimonial: model(),
    transaction: vi.fn(),
    verifySession: vi.fn(),
    revalidatePath: vi.fn(),
    redirect: vi.fn((url: string) => {
      throw new Error(`REDIRECT:${url}`);
    }),
  };
});

vi.mock('@/lib/db', () => ({
  prisma: {
    faqItem: mocks.faqItem,
    testimonial: mocks.testimonial,
    $transaction: mocks.transaction,
  },
}));
vi.mock('@/lib/auth/dal', () => ({ verifySession: mocks.verifySession }));
vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock('next/navigation', () => ({ redirect: mocks.redirect }));

import { deleteFaq, moveFaq, saveFaq, setFaqPublished } from './faq';
import {
  deleteTestimonial,
  moveTestimonial,
  saveTestimonial,
  setTestimonialPublished,
} from './testimonials';

function form(entries: Record<string, string | undefined>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(entries)) {
    if (value !== undefined) data.set(key, value);
  }
  return data;
}

const cases = [
  {
    name: 'faq',
    model: mocks.faqItem,
    save: saveFaq,
    move: moveFaq,
    setPublished: setFaqPublished,
    remove: deleteFaq,
    listPath: '/admin/content/faq',
    valid: { question: 'Q ?', answer: 'R.', published: 'on' },
    expectedFields: { question: 'Q ?', answer: 'R.', published: true },
    invalid: { question: '', answer: 'R.' },
  },
  {
    name: 'testimonials',
    model: mocks.testimonial,
    save: saveTestimonial,
    move: moveTestimonial,
    setPublished: setTestimonialPublished,
    remove: deleteTestimonial,
    listPath: '/admin/content/testimonials',
    valid: { quote: 'Super', authorName: 'Jane', authorRole: '', rating: '4' },
    expectedFields: {
      quote: 'Super',
      authorName: 'Jane',
      authorRole: null,
      rating: 4,
      published: false,
    },
    invalid: { quote: 'Super', authorName: 'Jane', rating: '9' },
  },
];

describe.each(cases)('$name actions', (c) => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.verifySession.mockResolvedValue({ id: 'admin', email: 'a@b.fr' });
    mocks.transaction.mockResolvedValue([]);
    c.model.aggregate.mockResolvedValue({ _max: { order: 2 } });
  });

  it('refuses every action without a session', async () => {
    mocks.verifySession.mockRejectedValue(new Error('REDIRECT'));

    await expect(c.save(null, undefined, form(c.valid))).rejects.toThrow();
    await expect(c.move('x', 'up')).rejects.toThrow();
    await expect(c.setPublished('x', true)).rejects.toThrow();
    await expect(c.remove('x')).rejects.toThrow();

    expect(c.model.create).not.toHaveBeenCalled();
    expect(c.model.updateMany).not.toHaveBeenCalled();
    expect(c.model.deleteMany).not.toHaveBeenCalled();
    expect(mocks.transaction).not.toHaveBeenCalled();
  });

  it('creates an item at the end of the list and goes back to the list', async () => {
    await expect(c.save(null, undefined, form(c.valid))).rejects.toThrow(
      `REDIRECT:${c.listPath}`,
    );

    expect(c.model.create).toHaveBeenCalledWith({
      data: { ...c.expectedFields, order: 3 },
    });
  });

  it('starts the order at 0 for the first item', async () => {
    c.model.aggregate.mockResolvedValue({ _max: { order: null } });

    await expect(c.save(null, undefined, form(c.valid))).rejects.toThrow();

    expect(c.model.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ order: 0 }),
    });
  });

  it('updates an existing item', async () => {
    c.model.updateMany.mockResolvedValue({ count: 1 });

    const result = await c.save('item-1', undefined, form(c.valid));

    expect(c.model.updateMany).toHaveBeenCalledWith({
      where: { id: 'item-1' },
      data: c.expectedFields,
    });
    expect(result?.success).toBe(true);
  });

  it('reports an item that no longer exists', async () => {
    c.model.updateMany.mockResolvedValue({ count: 0 });

    const result = await c.save('gone', undefined, form(c.valid));

    expect(result?.success).toBe(false);
    expect(result?.message).toContain('n’existe plus');
  });

  it('rejects invalid input without writing', async () => {
    const result = await c.save(null, undefined, form(c.invalid));

    expect(result?.success).toBe(false);
    expect(Object.keys(result?.errors ?? {}).length).toBeGreaterThan(0);
    expect(c.model.create).not.toHaveBeenCalled();
  });

  it('reorders by renumbering the whole list', async () => {
    c.model.findMany.mockResolvedValue([{ id: 'a' }, { id: 'b' }, { id: 'c' }]);

    await c.move('c', 'up');

    expect(c.model.update).toHaveBeenNthCalledWith(1, {
      where: { id: 'a' },
      data: { order: 0 },
    });
    expect(c.model.update).toHaveBeenNthCalledWith(2, {
      where: { id: 'c' },
      data: { order: 1 },
    });
    expect(c.model.update).toHaveBeenNthCalledWith(3, {
      where: { id: 'b' },
      data: { order: 2 },
    });
    expect(mocks.transaction).toHaveBeenCalledTimes(1);
  });

  it('does nothing when moving past the edges or with a bad direction', async () => {
    c.model.findMany.mockResolvedValue([{ id: 'a' }, { id: 'b' }]);

    await c.move('a', 'up');
    await c.move('b', 'down');
    await c.move('a', 'sideways' as 'up');

    expect(mocks.transaction).not.toHaveBeenCalled();
  });

  it('toggles publication and deletes', async () => {
    await c.setPublished('item-1', false);
    expect(c.model.updateMany).toHaveBeenCalledWith({
      where: { id: 'item-1' },
      data: { published: false },
    });

    await c.remove('item-1');
    expect(c.model.deleteMany).toHaveBeenCalledWith({
      where: { id: 'item-1' },
    });
  });
});
