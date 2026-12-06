// @vitest-environment node
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

const { findUnique, createSession, deleteSession, redirect, headerValues } =
  vi.hoisted(() => ({
    findUnique: vi.fn(),
    createSession: vi.fn(),
    deleteSession: vi.fn(),
    redirect: vi.fn((url: string) => {
      throw new Error(`REDIRECT:${url}`);
    }),
    headerValues: { ip: '10.0.0.1' },
  }));

vi.mock('next/headers', () => ({
  headers: async () => new Headers({ 'x-forwarded-for': headerValues.ip }),
}));
vi.mock('next/navigation', () => ({ redirect }));
vi.mock('@/lib/db', () => ({ prisma: { user: { findUnique } } }));
vi.mock('@/lib/auth/session', () => ({ createSession, deleteSession }));

import { hashPassword } from '@/lib/auth/password';
import { clearFailures } from '@/lib/auth/rate-limit';
import { login, logout } from './auth';

function form(email: string, password: string) {
  const data = new FormData();
  data.set('email', email);
  data.set('password', password);
  return data;
}

let adminHash: string;

describe('login action', () => {
  beforeAll(async () => {
    adminHash = await hashPassword('correct-password-123');
  });

  beforeEach(() => {
    vi.clearAllMocks();
    headerValues.ip = `10.0.0.${Math.floor(Math.random() * 200) + 1}`;
    clearFailures(headerValues.ip);
    findUnique.mockResolvedValue({
      id: 'user-1',
      email: 'admin@example.com',
      role: 'ADMIN',
      passwordHash: adminHash,
    });
  });

  it('creates a session and redirects to /admin on valid credentials', async () => {
    await expect(
      login(undefined, form(' Admin@Example.com ', 'correct-password-123')),
    ).rejects.toThrow('REDIRECT:/admin');

    expect(findUnique).toHaveBeenCalledWith({
      where: { email: 'admin@example.com' },
    });
    expect(createSession).toHaveBeenCalledWith('user-1');
  });

  it('returns a generic error on a wrong password', async () => {
    const result = await login(undefined, form('admin@example.com', 'nope'));

    expect(result).toEqual({ error: 'Identifiants invalides.' });
    expect(createSession).not.toHaveBeenCalled();
  });

  it('returns the same generic error for an unknown email', async () => {
    findUnique.mockResolvedValue(null);

    const result = await login(
      undefined,
      form('ghost@example.com', 'correct-password-123'),
    );

    expect(result).toEqual({ error: 'Identifiants invalides.' });
    expect(createSession).not.toHaveBeenCalled();
  });

  it('rejects empty and oversized input without querying the database', async () => {
    expect(await login(undefined, form('', ''))).toEqual({
      error: 'Identifiants invalides.',
    });
    expect(
      await login(undefined, form('admin@example.com', 'x'.repeat(1001))),
    ).toEqual({ error: 'Identifiants invalides.' });
    expect(findUnique).not.toHaveBeenCalled();
  });

  it('blocks the IP after 5 failures, even with the right password', async () => {
    for (let i = 0; i < 5; i++) {
      await login(undefined, form('admin@example.com', 'wrong'));
    }
    findUnique.mockClear();

    const result = await login(
      undefined,
      form('admin@example.com', 'correct-password-123'),
    );

    expect(result?.error).toContain('Trop de tentatives');
    expect(findUnique).not.toHaveBeenCalled();
    expect(createSession).not.toHaveBeenCalled();
  });
});

describe('logout action', () => {
  it('deletes the session and redirects to the login page', async () => {
    await expect(logout()).rejects.toThrow('REDIRECT:/admin/login');
    expect(deleteSession).toHaveBeenCalledTimes(1);
  });
});
