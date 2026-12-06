'use server';

import { revalidatePath } from 'next/cache';
import { verifySession } from '@/lib/auth/dal';
import { prisma } from '@/lib/db';
import {
  failure,
  integer,
  optionalText,
  parseFields,
  text,
  type FormState,
} from '@/lib/content-admin/fields';
import { saveMedia } from '@/lib/content-admin/media';
import {
  contactDetailsFields,
  ctaFields,
  heroFields,
} from '@/lib/content-admin/schemas';

const SAVED_MESSAGE =
  'Enregistré. Les modifications sont visibles sur le site.';

function refresh() {
  revalidatePath('/', 'layout');
}

export async function saveHero(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  await verifySession();

  const parsed = parseFields(heroFields, formData);
  if (!parsed.ok) return failure(parsed.errors, parsed.values);
  const { data } = parsed;

  await prisma.$transaction(async (tx) => {
    const existing = await tx.heroContent.findUnique({
      where: { id: 'singleton' },
      select: { imageMediaId: true },
    });
    const imageMediaId = await saveMedia(
      tx,
      existing?.imageMediaId,
      text(data, 'imageUrl'),
      text(data, 'imageAlt'),
    );

    const fields = {
      title: text(data, 'title'),
      subtitle: text(data, 'subtitle'),
      primaryLabel: text(data, 'primaryLabel'),
      primaryHref: text(data, 'primaryHref'),
      secondaryLabel: text(data, 'secondaryLabel'),
      secondaryHref: text(data, 'secondaryHref'),
      trustIndicator: optionalText(data, 'trustIndicator'),
      imageMediaId,
    };

    await tx.heroContent.upsert({
      where: { id: 'singleton' },
      create: { id: 'singleton', ...fields },
      update: fields,
    });
  });

  refresh();
  return { success: true, message: SAVED_MESSAGE, values: parsed.values };
}

export async function saveCta(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  await verifySession();

  const parsed = parseFields(ctaFields, formData);
  if (!parsed.ok) return failure(parsed.errors, parsed.values);
  const { data } = parsed;

  const fields = {
    title: text(data, 'title'),
    subtitle: optionalText(data, 'subtitle'),
    buttonLabel: text(data, 'buttonLabel'),
    buttonHref: text(data, 'buttonHref'),
  };

  await prisma.ctaContent.upsert({
    where: { id: 'singleton' },
    create: { id: 'singleton', ...fields },
    update: fields,
  });

  refresh();
  return { success: true, message: SAVED_MESSAGE, values: parsed.values };
}

export async function saveContactDetails(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  await verifySession();

  const parsed = parseFields(contactDetailsFields, formData);
  if (!parsed.ok) return failure(parsed.errors, parsed.values);
  const { data } = parsed;

  const siteName = text(data, 'siteName');

  await prisma.$transaction(async (tx) => {
    const existing = await tx.siteSettings.findUnique({
      where: { id: 'singleton' },
      select: { logoMediaId: true },
    });
    const logoMediaId = await saveMedia(
      tx,
      existing?.logoMediaId,
      text(data, 'logoUrl'),
      `Logo de ${siteName}`,
    );

    const fields = {
      name: siteName,
      logoMediaId,
      logoHeight: integer(data, 'logoHeight'),
      email: text(data, 'email'),
      phone: optionalText(data, 'phone'),
      address: optionalText(data, 'address'),
    };

    await tx.siteSettings.upsert({
      where: { id: 'singleton' },
      create: { id: 'singleton', ...fields },
      update: fields,
    });
  });

  refresh();
  return { success: true, message: SAVED_MESSAGE, values: parsed.values };
}
