'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { verifySession } from '@/lib/auth/dal';
import { prisma } from '@/lib/db';
import {
  failure,
  flag,
  parseFields,
  text,
  type FormState,
} from '@/lib/content-admin/fields';
import { deleteMediaIfUnused, saveMedia } from '@/lib/content-admin/media';
import { moveId, type MoveDirection } from '@/lib/content-admin/order';
import { projectFields } from '@/lib/content-admin/schemas';

const LIST_PATH = '/admin/content/projects';

function refresh() {
  revalidatePath('/', 'layout');
}

export async function saveProject(
  id: string | null,
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  await verifySession();

  const parsed = parseFields(projectFields, formData);
  if (!parsed.ok) return failure(parsed.errors, parsed.values);
  const { data } = parsed;

  const outcome = await prisma.$transaction(async (tx) => {
    let previousMediaId: string | null = null;
    if (id !== null) {
      const current = await tx.project.findUnique({
        where: { id },
        select: { imageMediaId: true },
      });
      if (!current) return 'missing' as const;
      previousMediaId = current.imageMediaId;
    }

    const imageMediaId = await saveMedia(
      tx,
      previousMediaId,
      text(data, 'imageUrl'),
      text(data, 'imageAlt'),
    );

    const fields = {
      title: text(data, 'title'),
      description: text(data, 'description'),
      imageMediaId,
      published: flag(data, 'published'),
    };

    if (id === null) {
      const last = await tx.project.aggregate({ _max: { order: true } });
      await tx.project.create({
        data: { ...fields, order: (last._max.order ?? -1) + 1 },
      });
      return 'created' as const;
    }

    await tx.project.update({ where: { id }, data: fields });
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

export async function moveProject(
  id: string,
  direction: MoveDirection,
): Promise<void> {
  await verifySession();
  if (direction !== 'up' && direction !== 'down') return;

  const rows = await prisma.project.findMany({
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
      prisma.project.update({ where: { id: itemId }, data: { order } }),
    ),
  );
  refresh();
}

export async function setProjectPublished(
  id: string,
  published: boolean,
): Promise<void> {
  await verifySession();

  await prisma.project.updateMany({
    where: { id },
    data: { published: published === true },
  });
  refresh();
}

export async function deleteProject(id: string): Promise<void> {
  await verifySession();

  await prisma.$transaction(async (tx) => {
    const current = await tx.project.findUnique({
      where: { id },
      select: { imageMediaId: true },
    });
    if (!current) return;

    await tx.project.delete({ where: { id } });
    await deleteMediaIfUnused(tx, current.imageMediaId);
  });
  refresh();
}
