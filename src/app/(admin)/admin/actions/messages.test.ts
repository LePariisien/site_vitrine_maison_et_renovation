// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { updateMany, deleteMany, verifySession, revalidatePath, redirect } =
  vi.hoisted(() => ({
    updateMany: vi.fn(),
    deleteMany: vi.fn(),
    verifySession: vi.fn(),
    revalidatePath: vi.fn(),
    redirect: vi.fn((url: string) => {
      throw new Error(`REDIRECT:${url}`);
    }),
  }));

vi.mock('@/lib/db', () => ({
  prisma: { contactMessage: { updateMany, deleteMany } },
}));
vi.mock('@/lib/auth/dal', () => ({ verifySession }));
vi.mock('next/cache', () => ({ revalidatePath }));
vi.mock('next/navigation', () => ({ redirect }));

import { deleteMessage, setMessageRead, setMessageStatus } from './messages';

describe('message actions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    verifySession.mockResolvedValue({ id: 'admin-1', email: 'a@example.com' });
  });

  describe('without a valid session', () => {
    beforeEach(() => {
      verifySession.mockRejectedValue(new Error('REDIRECT:/admin/login'));
    });

    it('refuses every action and never touches the database', async () => {
      await expect(setMessageStatus('m1', 'HANDLED')).rejects.toThrow();
      await expect(setMessageRead('m1', true)).rejects.toThrow();
      await expect(deleteMessage('m1')).rejects.toThrow();

      expect(updateMany).not.toHaveBeenCalled();
      expect(deleteMany).not.toHaveBeenCalled();
    });
  });

  it('setMessageStatus also marks the message as read', async () => {
    await setMessageStatus('m1', 'HANDLED');

    expect(updateMany).toHaveBeenCalledWith({
      where: { id: 'm1' },
      data: { status: 'HANDLED', isRead: true },
    });
    expect(revalidatePath).toHaveBeenCalled();
  });

  it('setMessageStatus to NEW does not force the read flag', async () => {
    await setMessageStatus('m1', 'NEW');

    expect(updateMany).toHaveBeenCalledWith({
      where: { id: 'm1' },
      data: { status: 'NEW' },
    });
  });

  it('setMessageStatus ignores an unknown status', async () => {
    await setMessageStatus('m1', 'HACKED');

    expect(updateMany).not.toHaveBeenCalled();
  });

  it('setMessageRead updates the read flag', async () => {
    await setMessageRead('m1', false);

    expect(updateMany).toHaveBeenCalledWith({
      where: { id: 'm1' },
      data: { isRead: false },
    });
  });

  it('deleteMessage removes the message and goes back to the list', async () => {
    await expect(deleteMessage('m1')).rejects.toThrow(
      'REDIRECT:/admin/messages',
    );

    expect(deleteMany).toHaveBeenCalledWith({ where: { id: 'm1' } });
  });
});
