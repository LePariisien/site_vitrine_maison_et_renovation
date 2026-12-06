import { getClientIp } from '@/lib/client-ip';
import { validateContactInput } from '@/lib/contact';
import { prisma } from '@/lib/db';

const MAX_ATTEMPTS_PER_WINDOW = 5;
const WINDOW_MS = 60 * 60 * 1000;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Requête invalide.' }, { status: 400 });
  }

  const validation = validateContactInput(body);
  if (!validation.ok) {
    return Response.json({ error: validation.error }, { status: 400 });
  }

  const ipAddress = getClientIp(request.headers);

  try {
    const recentAttempts = await prisma.contactAttempt.count({
      where: {
        ipAddress,
        createdAt: { gte: new Date(Date.now() - WINDOW_MS) },
      },
    });

    if (recentAttempts >= MAX_ATTEMPTS_PER_WINDOW) {
      return Response.json(
        { error: 'Trop de messages envoyés. Réessayez plus tard.' },
        { status: 429 },
      );
    }

    await prisma.$transaction([
      prisma.contactAttempt.create({ data: { ipAddress } }),
      prisma.contactMessage.create({
        data: { ...validation.data, ipAddress },
      }),
    ]);
  } catch (error) {
    console.error('Échec enregistrement message de contact :', error);
    return Response.json(
      { error: 'Une erreur est survenue. Réessayez plus tard.' },
      { status: 500 },
    );
  }

  return Response.json({ success: true }, { status: 201 });
}
