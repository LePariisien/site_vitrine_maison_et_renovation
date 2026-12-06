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
import { moveId, type MoveDirection } from '@/lib/content-admin/order';
import { faqFields } from '@/lib/content-admin/schemas';

const LIST_PATH = '/admin/content/faq';

function refresh() {
  revalidatePath('/', 'layout');
}

export async function saveFaq(
  id: string | null,
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  await verifySession();

  const parsed = parseFields(faqFields, formData);
  if (!parsed.ok) return failure(parsed.errors, parsed.values);
  const { data } = parsed;

  const fields = {
    question: text(data, 'question'),
    answer: text(data, 'answer'),
    published: flag(data, 'published'),
  };

  if (id === null) {
    const last = await prisma.faqItem.aggregate({ _max: { order: true } });
    await prisma.faqItem.create({
      data: { ...fields, order: (last._max.order ?? -1) + 1 },
    });
    refresh();
    redirect(LIST_PATH);
  }

  const { count } = await prisma.faqItem.updateMany({
    where: { id },
    data: fields,
  });
  if (count === 0) {
    return failure({}, parsed.values, 'Cet élément n’existe plus.');
  }

  refresh();
  return {
    success: true,
    message: 'Enregistré. Les modifications sont visibles sur le site.',
    values: parsed.values,
  };
}

export async function moveFaq(
  id: string,
  direction: MoveDirection,
): Promise<void> {
  await verifySession();
  if (direction !== 'up' && direction !== 'down') return;

  const rows = await prisma.faqItem.findMany({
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
      prisma.faqItem.update({ where: { id: itemId }, data: { order } }),
    ),
  );
  refresh();
}

export async function setFaqPublished(
  id: string,
  published: boolean,
): Promise<void> {
  await verifySession();

  await prisma.faqItem.updateMany({
    where: { id },
    data: { published: published === true },
  });
  refresh();
}

export async function deleteFaq(id: string): Promise<void> {
  await verifySession();

  await prisma.faqItem.deleteMany({ where: { id } });
  refresh();
}
