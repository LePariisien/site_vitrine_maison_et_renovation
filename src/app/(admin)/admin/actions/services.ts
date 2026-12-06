'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { verifySession } from '@/lib/auth/dal';
import { prisma } from '@/lib/db';
import {
  failure,
  flag,
  optionalText,
  parseFields,
  text,
  type FieldErrors,
  type FormState,
} from '@/lib/content-admin/fields';
import { deleteMediaIfUnused, saveMedia } from '@/lib/content-admin/media';
import { moveId, type MoveDirection } from '@/lib/content-admin/order';
import { serviceFields } from '@/lib/content-admin/schemas';

const LIST_PATH = '/admin/content/services';

function refresh() {
  revalidatePath('/', 'layout');
}

export async function saveService(
  id: string | null,
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  await verifySession();

  const parsed = parseFields(serviceFields, formData);
  if (!parsed.ok) return failure(parsed.errors, parsed.values);
  const { data } = parsed;

  const ctaLabel = optionalText(data, 'ctaLabel');
  const ctaHref = optionalText(data, 'ctaHref');
  const imageUrl = optionalText(data, 'imageUrl');
  const imageAlt = optionalText(data, 'imageAlt');

  const errors: FieldErrors = {};
  if (ctaLabel && !ctaHref) {
    errors.ctaHref = 'Renseignez le lien du bouton, ou videz aussi son texte.';
  }
  if (ctaHref && !ctaLabel) {
    errors.ctaLabel = 'Renseignez le texte du bouton, ou videz aussi son lien.';
  }
  if (imageUrl && !imageAlt) {
    errors.imageAlt = 'Le texte alternatif est obligatoire avec une image.';
  }
  if (Object.keys(errors).length > 0) return failure(errors, parsed.values);

  const outcome = await prisma.$transaction(async (tx) => {
    let previousMediaId: string | null = null;
    if (id !== null) {
      const current = await tx.service.findUnique({
        where: { id },
        select: { imageMediaId: true },
      });
      if (!current) return 'missing' as const;
      previousMediaId = current.imageMediaId;
    }

    const imageMediaId =
      imageUrl && imageAlt
        ? await saveMedia(tx, previousMediaId, imageUrl, imageAlt)
        : null;

    const fields = {
      title: text(data, 'title'),
      description: text(data, 'description'),
      ctaLabel,
      ctaHref,
      imageMediaId,
      published: flag(data, 'published'),
    };

    if (id === null) {
      const last = await tx.service.aggregate({ _max: { order: true } });
      await tx.service.create({
        data: { ...fields, order: (last._max.order ?? -1) + 1 },
      });
      return 'created' as const;
    }

    await tx.service.update({ where: { id }, data: fields });
    if (!imageMediaId) await deleteMediaIfUnused(tx, previousMediaId);
    return 'updated' as const;
  });

  if (outcome === 'missing') {
    return failure({}, parsed.values, 'Cet élément n’existe plus.');
  }

  refresh();
  if (outcome === 'created') redirect(LIST_PATH);

  return {
    success: true,
    message: 'Enregistré. Les modifications sont visibles sur le site.',
    values: parsed.values,
  };
}

export async function moveService(
  id: string,
  direction: MoveDirection,
): Promise<void> {
  await verifySession();
  if (direction !== 'up' && direction !== 'down') return;

  const rows = await prisma.service.findMany({
    orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    select: { id: true },
  });
  const next = moveId(
    rows.map((row) => row.id),
    id,
    direction,
  );
  if (!next) return;

  await prisma.$transaction(
    next.map((itemId, order) =>
      prisma.service.update({ where: { id: itemId }, data: { order } }),
    ),
  );
  refresh();
}

export async function setServicePublished(
  id: string,
  published: boolean,
): Promise<void> {
  await verifySession();

  await prisma.service.updateMany({
    where: { id },
    data: { published: published === true },
  });
  refresh();
}

export async function deleteService(id: string): Promise<void> {
  await verifySession();

  await prisma.$transaction(async (tx) => {
    const current = await tx.service.findUnique({
      where: { id },
      select: { imageMediaId: true },
    });
    if (!current) return;

    await tx.service.delete({ where: { id } });
    await deleteMediaIfUnused(tx, current.imageMediaId);
  });
  refresh();
}
