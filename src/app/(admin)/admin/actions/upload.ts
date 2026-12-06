'use server';

import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { verifySession } from '@/lib/auth/dal';
import {
  detectImageType,
  MAX_UPLOAD_BYTES,
} from '@/lib/content-admin/image-upload';

export type UploadImageState =
  { ok: true; url: string } | { ok: false; error: string };

const UPLOAD_DIR = path.join(process.cwd(), 'public', 'images');

export async function uploadImage(
  formData: FormData,
): Promise<UploadImageState> {
  await verifySession();

  const file = formData.get('file');
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: 'Aucun fichier reçu.' };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return { ok: false, error: 'Fichier trop volumineux (5 Mo maximum).' };
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const detected = detectImageType(bytes);
  if (!detected) {
    return {
      ok: false,
      error: 'Format non reconnu. Formats acceptés : PNG, JPEG, WebP.',
    };
  }

  const filename = `${randomUUID()}.${detected.extension}`;
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, filename), bytes);

  return { ok: true, url: `/images/${filename}` };
}
