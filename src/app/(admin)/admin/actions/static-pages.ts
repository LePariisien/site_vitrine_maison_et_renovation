'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { verifySession } from '@/lib/auth/dal';
import { prisma } from '@/lib/db';
import {
  failure,
  optionalText,
  parseFields,
  text,
  type FormState,
} from '@/lib/content-admin/fields';
import { moveId, type MoveDirection } from '@/lib/content-admin/order';
import {
  staticPageSectionFields,
  staticPageTitleFields,
} from '@/lib/content-admin/schemas';

function refresh() {
  revalidatePath('/', 'layout');
}

export async function saveStaticPageTitle(
  pageKey: string,
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  await verifySession();

  const parsed = parseFields(staticPageTitleFields, formData);
  if (!parsed.ok) return failure(parsed.errors, parsed.values);
  const { data } = parsed;

  const title = text(data, 'title');

  await prisma.staticPage.upsert({
    where: { pageKey },
    create: { pageKey, title },
    update: { title },
  });

  refresh();
  return {
    success: true,
    message: 'Enregistré. Les modifications sont visibles sur le site.',
    values: parsed.values,
  };
}

export async function saveStaticPageSection(
  pageKey: string,
  sectionId: string | null,
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  await verifySession();

  const parsed = parseFields(staticPageSectionFields, formData);
  if (!parsed.ok) return failure(parsed.errors, parsed.values);
  const { data } = parsed;

  const fields = {
    heading: optionalText(data, 'heading'),
    body: text(data, 'body'),
  };

  if (sectionId === null) {
    const page = await prisma.staticPage.upsert({
      where: { pageKey },
      create: { pageKey, title: pageKey },
      update: {},
      select: { id: true },
    });
    const last = await prisma.staticPageSection.aggregate({
      where: { pageId: page.id },
      _max: { order: true },
    });

    await prisma.staticPageSection.create({
      data: { ...fields, pageId: page.id, order: (last._max.order ?? -1) + 1 },
    });
    refresh();
    redirect(`/admin/content/pages/${pageKey}`);
  }

  const { count } = await prisma.staticPageSection.updateMany({
    where: { id: sectionId, page: { pageKey } },
    data: fields,
  });
  if (count === 0) {
    return failure({}, parsed.values, 'Ce bloc n’existe plus.');
  }

  refresh();
  return {
    success: true,
    message: 'Enregistré. Les modifications sont visibles sur le site.',
    values: parsed.values,
  };
}

export async function moveStaticPageSection(
  pageKey: string,
  sectionId: string,
  direction: MoveDirection,
): Promise<void> {
  await verifySession();
  if (direction !== 'up' && direction !== 'down') return;

  const rows = await prisma.staticPageSection.findMany({
    where: { page: { pageKey } },
    orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    select: { id: true },
  });
  const next = moveId(
    rows.map((row) => row.id),
    sectionId,
    direction,
  );
  if (!next) return;

  await prisma.$transaction(
    next.map((itemId, order) =>
      prisma.staticPageSection.update({
        where: { id: itemId },
        data: { order },
      }),
    ),
  );
  refresh();
}

export async function deleteStaticPageSection(
  pageKey: string,
  sectionId: string,
): Promise<void> {
  await verifySession();

  await prisma.staticPageSection.deleteMany({
    where: { id: sectionId, page: { pageKey } },
  });
  refresh();
}
