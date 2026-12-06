import { verifySession } from '@/lib/auth/dal';
import { prisma } from '@/lib/db';
import type { MessageStatusValue } from '@/lib/message-status';

export const MESSAGES_PER_PAGE = 20;
const PREVIEW_LENGTH = 120;

export type MessageListItem = {
  id: string;
  name: string;
  email: string;
  preview: string;
  status: MessageStatusValue;
  isRead: boolean;
  createdAt: Date;
};

export type MessageDetail = {
  id: string;
  name: string;
  email: string;
  message: string;
  status: MessageStatusValue;
  isRead: boolean;
  ipAddress: string | null;
  createdAt: Date;
};

export type MessageCounts = {
  total: number;
  unread: number;
  new: number;
};

export type MessagePage = {
  items: MessageListItem[];
  total: number;
  page: number;
  pageCount: number;
};

function toPreview(message: string): string {
  const flat = message.replace(/\s+/g, ' ').trim();
  return flat.length > PREVIEW_LENGTH
    ? `${flat.slice(0, PREVIEW_LENGTH)}…`
    : flat;
}

export async function getMessageCounts(): Promise<MessageCounts> {
  await verifySession();

  const [total, unread, newCount] = await Promise.all([
    prisma.contactMessage.count(),
    prisma.contactMessage.count({ where: { isRead: false } }),
    prisma.contactMessage.count({ where: { status: 'NEW' } }),
  ]);

  return { total, unread, new: newCount };
}

export async function listMessages(options: {
  status?: MessageStatusValue;
  page: number;
}): Promise<MessagePage> {
  await verifySession();

  const where = options.status ? { status: options.status } : {};
  const total = await prisma.contactMessage.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / MESSAGES_PER_PAGE));
  const page = Math.min(Math.max(1, options.page), pageCount);

  const rows = await prisma.contactMessage.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    skip: (page - 1) * MESSAGES_PER_PAGE,
    take: MESSAGES_PER_PAGE,
    select: {
      id: true,
      name: true,
      email: true,
      message: true,
      status: true,
      isRead: true,
      createdAt: true,
    },
  });

  return {
    items: rows.map(({ message, ...row }) => ({
      ...row,
      preview: toPreview(message),
    })),
    total,
    page,
    pageCount,
  };
}

export async function getMessage(id: string): Promise<MessageDetail | null> {
  await verifySession();

  return prisma.contactMessage.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      message: true,
      status: true,
      isRead: true,
      ipAddress: true,
      createdAt: true,
    },
  });
}

export async function getRecentMessages(limit = 5): Promise<MessageListItem[]> {
  await verifySession();

  const rows = await prisma.contactMessage.findMany({
    orderBy: { createdAt: 'desc' },
    take: limit,
    select: {
      id: true,
      name: true,
      email: true,
      message: true,
      status: true,
      isRead: true,
      createdAt: true,
    },
  });

  return rows.map(({ message, ...row }) => ({
    ...row,
    preview: toPreview(message),
  }));
}
