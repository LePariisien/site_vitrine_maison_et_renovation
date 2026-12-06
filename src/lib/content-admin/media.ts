import type { Prisma } from '@prisma/client';

type Tx = Prisma.TransactionClient;

// Met à jour la ligne Media existante (chaque contenu a la sienne) ou en crée une.
export async function saveMedia(
  tx: Tx,
  existingId: string | null | undefined,
  url: string,
  altText: string,
): Promise<string> {
  if (existingId) {
    await tx.media.update({
      where: { id: existingId },
      data: { url, altText },
    });
    return existingId;
  }

  const created = await tx.media.create({ data: { url, altText } });
  return created.id;
}

// Supprime le Media seulement si plus rien ne le référence.
export async function deleteMediaIfUnused(
  tx: Tx,
  id: string | null | undefined,
): Promise<void> {
  if (!id) return;

  await tx.media.deleteMany({
    where: {
      id,
      services: { none: {} },
      projects: { none: {} },
      heroContent: { is: null },
      siteLogo: { is: null },
      siteFavicon: { is: null },
      ogImagePages: { none: {} },
    },
  });
}
