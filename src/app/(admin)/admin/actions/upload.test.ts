// @vitest-environment node
import path from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { verifySession, mkdir, writeFile, randomUUID } = vi.hoisted(() => ({
  verifySession: vi.fn(),
  mkdir: vi.fn(),
  writeFile: vi.fn(),
  randomUUID: vi.fn(() => 'fixed-uuid'),
}));

vi.mock('@/lib/auth/dal', () => ({ verifySession }));
vi.mock('node:fs/promises', () => ({ mkdir, writeFile }));
vi.mock('node:crypto', () => ({ randomUUID }));

import { uploadImage } from './upload';

const PNG_BYTES = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0, 0, 0, 0]);

function fileOf(bytes: Uint8Array, name = 'photo.png', type = 'image/png') {
  return new File([bytes as BlobPart], name, { type });
}

function formWithFile(file: unknown) {
  const data = new FormData();
  if (file !== undefined) data.set('file', file as never);
  return data;
}

describe('uploadImage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    verifySession.mockResolvedValue({ id: 'admin', email: 'a@b.fr' });
  });

  it('requires a session', async () => {
    verifySession.mockRejectedValue(new Error('REDIRECT'));

    await expect(
      uploadImage(formWithFile(fileOf(PNG_BYTES))),
    ).rejects.toThrow();
    expect(writeFile).not.toHaveBeenCalled();
  });

  it('rejects a missing or empty file', async () => {
    expect(await uploadImage(formWithFile(undefined))).toEqual({
      ok: false,
      error: 'Aucun fichier reçu.',
    });
    expect(await uploadImage(formWithFile(fileOf(new Uint8Array())))).toEqual({
      ok: false,
      error: 'Aucun fichier reçu.',
    });
    expect(writeFile).not.toHaveBeenCalled();
  });

  it('rejects a file that is too large', async () => {
    const big = new Uint8Array(5 * 1024 * 1024 + 1);
    big.set(PNG_BYTES);

    const result = await uploadImage(formWithFile(fileOf(big)));

    expect(result).toEqual({
      ok: false,
      error: 'Fichier trop volumineux (5 Mo maximum).',
    });
    expect(writeFile).not.toHaveBeenCalled();
  });

  it('rejects a file whose content is not a recognized image, regardless of its declared type', async () => {
    const fakePng = fileOf(
      new TextEncoder().encode('not an image'),
      'a.png',
      'image/png',
    );

    const result = await uploadImage(formWithFile(fakePng));

    expect(result.ok).toBe(false);
    expect(writeFile).not.toHaveBeenCalled();
  });

  it('writes a valid PNG under public/images with a generated name and returns its URL', async () => {
    const result = await uploadImage(formWithFile(fileOf(PNG_BYTES)));

    expect(mkdir).toHaveBeenCalledWith(
      expect.stringContaining(path.join('public', 'images')),
      { recursive: true },
    );
    expect(writeFile).toHaveBeenCalledWith(
      expect.stringContaining('fixed-uuid.png'),
      expect.any(Uint8Array),
    );
    expect(result).toEqual({ ok: true, url: '/images/fixed-uuid.png' });
  });

  it('ignores the client-provided filename and extension', async () => {
    const file = fileOf(PNG_BYTES, '../../evil.php', 'image/png');

    const result = await uploadImage(formWithFile(file));

    expect(result).toEqual({ ok: true, url: '/images/fixed-uuid.png' });
  });
});
