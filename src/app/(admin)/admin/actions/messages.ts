'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { verifySession } from '@/lib/auth/dal';
import { prisma } from '@/lib/db';
import { isMessageStatus } from '@/lib/message-status';

function refresh() {
  revalidatePath('/admin', 'layout');
}

export async function setMessageStatus(
  id: string,
  status: string,
): Promise<void> {
  await verifySession();
  if (!id || !isMessageStatus(status)) return;

  await prisma.contactMessage.updateMany({
    where: { id },
    data: status === 'NEW' ? { status } : { status, isRead: true },
  });
  refresh();
}

export async function setMessageRead(
  id: string,
  isRead: boolean,
): Promise<void> {
  await verifySession();
  if (!id) return;

  await prisma.contactMessage.updateMany({ where: { id }, data: { isRead } });
  refresh();
}

export async function deleteMessage(id: string): Promise<void> {
  await verifySession();
  if (!id) return;

  await prisma.contactMessage.deleteMany({ where: { id } });
  refresh();
  redirect('/admin/messages');
}
