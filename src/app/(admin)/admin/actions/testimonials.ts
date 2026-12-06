'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { verifySession } from '@/lib/auth/dal';
import { prisma } from '@/lib/db';
import {
  failure,
  flag,
  optionalInteger,
  optionalText,
  parseFields,
  text,
  type FormState,
} from '@/lib/content-admin/fields';
import { moveId, type MoveDirection } from '@/lib/content-admin/order';
import { testimonialFields } from '@/lib/content-admin/schemas';

const LIST_PATH = '/admin/content/testimonials';

function refresh() {
  revalidatePath('/', 'layout');
}

export async function saveTestimonial(
  id: string | null,
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  await verifySession();

  const parsed = parseFields(testimonialFields, formData);
  if (!parsed.ok) return failure(parsed.errors, parsed.values);
  const { data } = parsed;

  const fields = {
    quote: text(data, 'quote'),
    authorName: text(data, 'authorName'),
    authorRole: optionalText(data, 'authorRole'),
    rating: optionalInteger(data, 'rating'),
    published: flag(data, 'published'),
  };

  if (id === null) {
    const last = await prisma.testimonial.aggregate({ _max: { order: true } });
    await prisma.testimonial.create({
      data: { ...fields, order: (last._max.order ?? -1) + 1 },
    });
    refresh();
    redirect(LIST_PATH);
  }

  const { count } = await prisma.testimonial.updateMany({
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

export async function moveTestimonial(
  id: string,
  direction: MoveDirection,
): Promise<void> {
  await verifySession();
  if (direction !== 'up' && direction !== 'down') return;

  const rows = await prisma.testimonial.findMany({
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
      prisma.testimonial.update({ where: { id: itemId }, data: { order } }),
    ),
  );
  refresh();
}

export async function setTestimonialPublished(
  id: string,
  published: boolean,
): Promise<void> {
  await verifySession();

  await prisma.testimonial.updateMany({
    where: { id },
    data: { published: published === true },
  });
  refresh();
}

export async function deleteTestimonial(id: string): Promise<void> {
  await verifySession();

  await prisma.testimonial.deleteMany({ where: { id } });
  refresh();
}
