'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyPassword } from '@/lib/auth/password';
import {
  clearFailures,
  isRateLimited,
  recordFailure,
} from '@/lib/auth/rate-limit';
import { createSession, deleteSession } from '@/lib/auth/session';
import { getClientIp } from '@/lib/client-ip';
import { prisma } from '@/lib/db';

export type LoginState = { error: string } | undefined;

const MAX_EMAIL_LENGTH = 254;
// Borne la taille avant scrypt pour éviter de brûler du CPU sur des entrées géantes.
const MAX_PASSWORD_LENGTH = 1000;

export async function login(
  _previousState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const ip = getClientIp(await headers());

  if (isRateLimited(ip)) {
    return { error: 'Trop de tentatives. Réessayez dans quelques minutes.' };
  }

  const email = String(formData.get('email') ?? '')
    .trim()
    .toLowerCase();
  const password = String(formData.get('password') ?? '');

  const inputIsPlausible =
    email.length > 0 &&
    email.length <= MAX_EMAIL_LENGTH &&
    password.length > 0 &&
    password.length <= MAX_PASSWORD_LENGTH;

  const user = inputIsPlausible
    ? await prisma.user.findUnique({ where: { email } })
    : null;

  // Toujours dérivé, même sans utilisateur, pour un temps de réponse constant.
  const passwordIsValid = await verifyPassword(
    inputIsPlausible ? password : '',
    user?.passwordHash,
  );

  if (!user || user.role !== 'ADMIN' || !passwordIsValid) {
    recordFailure(ip);
    return { error: 'Identifiants invalides.' };
  }

  clearFailures(ip);
  await createSession(user.id);
  redirect('/admin');
}

export async function logout(): Promise<void> {
  await deleteSession();
  redirect('/admin/login');
}
