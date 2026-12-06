// @vitest-environment node
import { SignJWT } from 'jose';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { decryptSession, encryptSession } from './token';

const SECRET = 'a'.repeat(40);
const inOneHour = () => new Date(Date.now() + 60 * 60 * 1000);

describe('session token', () => {
  beforeEach(() => {
    process.env.SESSION_SECRET = SECRET;
  });

  afterEach(() => {
    delete process.env.SESSION_SECRET;
  });

  it('round-trips the session payload', async () => {
    const token = await encryptSession(
      { userId: 'user-1', role: 'ADMIN' },
      inOneHour(),
    );

    expect(await decryptSession(token)).toEqual({
      userId: 'user-1',
      role: 'ADMIN',
    });
  });

  it('returns null when there is no token', async () => {
    expect(await decryptSession(undefined)).toBeNull();
    expect(await decryptSession('')).toBeNull();
  });

  it('rejects a tampered token', async () => {
    const token = await encryptSession(
      { userId: 'user-1', role: 'ADMIN' },
      inOneHour(),
    );
    const [header, payload, signature] = token.split('.');
    const forged = `${header}.${payload}.${signature?.slice(0, -2)}xx`;

    expect(await decryptSession(forged)).toBeNull();
  });

  it('rejects a token signed with another secret', async () => {
    const foreign = await new SignJWT({ userId: 'user-1', role: 'ADMIN' })
      .setProtectedHeader({ alg: 'HS256' })
      .setExpirationTime(inOneHour())
      .sign(new TextEncoder().encode('b'.repeat(40)));

    expect(await decryptSession(foreign)).toBeNull();
  });

  it('rejects an expired token', async () => {
    const token = await encryptSession(
      { userId: 'user-1', role: 'ADMIN' },
      new Date(Date.now() - 1000),
    );

    expect(await decryptSession(token)).toBeNull();
  });

  it('rejects a token whose payload is not an admin session', async () => {
    const token = await new SignJWT({ userId: 'user-1', role: 'GUEST' })
      .setProtectedHeader({ alg: 'HS256' })
      .setExpirationTime(inOneHour())
      .sign(new TextEncoder().encode(SECRET));

    expect(await decryptSession(token)).toBeNull();
  });

  it('fails closed when SESSION_SECRET is missing or too short', async () => {
    const token = await encryptSession(
      { userId: 'user-1', role: 'ADMIN' },
      inOneHour(),
    );

    process.env.SESSION_SECRET = 'short';
    expect(await decryptSession(token)).toBeNull();
    await expect(
      encryptSession({ userId: 'user-1', role: 'ADMIN' }, inOneHour()),
    ).rejects.toThrow('SESSION_SECRET');

    delete process.env.SESSION_SECRET;
    expect(await decryptSession(token)).toBeNull();
  });
});
