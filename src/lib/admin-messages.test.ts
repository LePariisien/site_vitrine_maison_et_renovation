// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { count, findMany, findUnique, verifySession } = vi.hoisted(() => ({
  count: vi.fn(),
  findMany: vi.fn(),
  findUnique: vi.fn(),
  verifySession: vi.fn(),
}));

vi.mock('@/lib/db', () => ({
  prisma: { contactMessage: { count, findMany, findUnique } },
}));
vi.mock('@/lib/auth/dal', () => ({ verifySession }));

import {
  getMessage,
  getMessageCounts,
  listMessages,
  MESSAGES_PER_PAGE,
} from './admin-messages';

describe('admin messages data layer', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    verifySession.mockResolvedValue({ id: 'admin-1', email: 'a@example.com' });
  });

  it('requires a session for every query', async () => {
    verifySession.mockRejectedValue(new Error('REDIRECT:/admin/login'));

    await expect(getMessageCounts()).rejects.toThrow();
    await expect(listMessages({ page: 1 })).rejects.toThrow();
    await expect(getMessage('m1')).rejects.toThrow();

    expect(count).not.toHaveBeenCalled();
    expect(findMany).not.toHaveBeenCalled();
    expect(findUnique).not.toHaveBeenCalled();
  });

  it('getMessageCounts returns total, unread and new counts', async () => {
    count
      .mockResolvedValueOnce(10)
      .mockResolvedValueOnce(4)
      .mockResolvedValueOnce(3);

    expect(await getMessageCounts()).toEqual({ total: 10, unread: 4, new: 3 });
  });

  it('listMessages filters by status, paginates and builds previews', async () => {
    count.mockResolvedValue(45);
    findMany.mockResolvedValue([
      {
        id: 'm1',
        name: 'Jane',
        email: 'jane@example.com',
        message: `${'mot '.repeat(60)}`,
        status: 'NEW',
        isRead: false,
        createdAt: new Date('2026-01-01T10:00:00Z'),
      },
    ]);

    const result = await listMessages({ status: 'NEW', page: 2 });

    expect(count).toHaveBeenCalledWith({ where: { status: 'NEW' } });
    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { status: 'NEW' },
        orderBy: { createdAt: 'desc' },
        skip: MESSAGES_PER_PAGE,
        take: MESSAGES_PER_PAGE,
      }),
    );
    expect(result.total).toBe(45);
    expect(result.pageCount).toBe(3);
    expect(result.page).toBe(2);
    expect(result.items[0]?.preview.endsWith('…')).toBe(true);
    expect(result.items[0]).not.toHaveProperty('message');
  });

  it('listMessages clamps an out-of-range page', async () => {
    count.mockResolvedValue(5);
    findMany.mockResolvedValue([]);

    const result = await listMessages({ page: 99 });

    expect(result.page).toBe(1);
    expect(findMany).toHaveBeenCalledWith(expect.objectContaining({ skip: 0 }));
  });

  it('getMessage returns the row or null', async () => {
    findUnique.mockResolvedValue({ id: 'm1' });
    expect(await getMessage('m1')).toEqual({ id: 'm1' });

    findUnique.mockResolvedValue(null);
    expect(await getMessage('nope')).toBeNull();
  });
});
