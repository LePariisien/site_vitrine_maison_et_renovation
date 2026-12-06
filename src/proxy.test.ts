// @vitest-environment node
import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { encryptSession, SESSION_COOKIE } from '@/lib/auth/token';
import { config, proxy } from './proxy';

function request(path: string, token?: string) {
  return new NextRequest(`http://localhost:3000${path}`, {
    headers: token ? { cookie: `${SESSION_COOKIE}=${token}` } : {},
  });
}

describe('proxy', () => {
  beforeEach(() => {
    process.env.SESSION_SECRET = 'a'.repeat(40);
  });

  afterEach(() => {
    delete process.env.SESSION_SECRET;
  });

  it('only runs on /admin routes', () => {
    expect(config.matcher).toEqual(['/admin/:path*']);
  });

  it('redirects to the login page when there is no session', async () => {
    const response = await proxy(request('/admin/messages'));

    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe(
      'http://localhost:3000/admin/login',
    );
  });

  it('redirects when the session cookie is forged', async () => {
    const response = await proxy(request('/admin', 'forged.token.value'));

    expect(response.headers.get('location')).toBe(
      'http://localhost:3000/admin/login',
    );
  });

  it('lets a valid session through', async () => {
    const token = await encryptSession(
      { userId: 'user-1', role: 'ADMIN' },
      new Date(Date.now() + 60 * 60 * 1000),
    );

    const response = await proxy(request('/admin/messages', token));

    expect(response.headers.get('location')).toBeNull();
    expect(response.headers.get('x-middleware-next')).toBe('1');
  });

  it('always lets the login page through', async () => {
    const response = await proxy(request('/admin/login'));

    expect(response.headers.get('location')).toBeNull();
  });
});
