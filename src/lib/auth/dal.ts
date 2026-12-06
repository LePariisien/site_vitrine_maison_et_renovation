import { cache } from 'react';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { readSession } from './session';

export type AdminUser = {
  id: string;
  email: string;
};

// Contrôle "sécurisé" : le cookie doit être valide ET l'utilisateur doit
// toujours exister en base avec le rôle ADMIN.
export const getAdminUser = cache(async (): Promise<AdminUser | null> => {
  const session = await readSession();
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, email: true, role: true },
  });
  if (!user || user.role !== 'ADMIN') return null;

  return { id: user.id, email: user.email };
});

export async function verifySession(): Promise<AdminUser> {
  const user = await getAdminUser();
  if (!user) {
    redirect('/admin/login');
  }
  return user;
}
