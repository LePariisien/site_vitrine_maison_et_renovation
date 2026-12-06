import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

const KEY_LENGTH = 64;
const SALT_LENGTH = 16;

// Hash valide mais jamais attribué : permet de faire le même travail de
// dérivation quand l'utilisateur n'existe pas (pas de fuite par temps de réponse).
const DUMMY_HASH = `scrypt$${'00'.repeat(SALT_LENGTH)}$${'00'.repeat(KEY_LENGTH)}`;

function deriveKey(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, KEY_LENGTH, (error, key) => {
      if (error) reject(error);
      else resolve(key);
    });
  });
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_LENGTH);
  const key = await deriveKey(password, salt);
  return `scrypt$${salt.toString('hex')}$${key.toString('hex')}`;
}

export async function verifyPassword(
  password: string,
  storedHash: string | null | undefined,
): Promise<boolean> {
  const [scheme, saltHex, keyHex] = (storedHash ?? DUMMY_HASH).split('$');
  if (scheme !== 'scrypt' || !saltHex || !keyHex) {
    return false;
  }

  const expected = Buffer.from(keyHex, 'hex');
  const actual = await deriveKey(password, Buffer.from(saltHex, 'hex'));

  return (
    storedHash != null &&
    expected.length === actual.length &&
    timingSafeEqual(expected, actual)
  );
}
