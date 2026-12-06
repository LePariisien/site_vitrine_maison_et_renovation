import { jwtVerify, SignJWT } from 'jose';

export const SESSION_COOKIE = 'session';
export const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;

export type SessionPayload = {
  userId: string;
  role: 'ADMIN';
};

function getKey(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      'SESSION_SECRET doit être défini (32 caractères minimum, ex. openssl rand -base64 32).',
    );
  }
  return new TextEncoder().encode(secret);
}

export async function encryptSession(
  payload: SessionPayload,
  expiresAt: Date,
): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .sign(getKey());
}

// Échoue toujours "fermé" : jeton absent, altéré, expiré ou secret manquant
// donnent null (donc pas de session).
export async function decryptSession(
  token: string | undefined,
): Promise<SessionPayload | null> {
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getKey(), {
      algorithms: ['HS256'],
    });

    if (typeof payload.userId !== 'string' || payload.role !== 'ADMIN') {
      return null;
    }
    return { userId: payload.userId, role: 'ADMIN' };
  } catch {
    return null;
  }
}
