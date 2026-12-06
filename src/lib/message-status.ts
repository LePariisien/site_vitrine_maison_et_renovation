export const MESSAGE_STATUSES = [
  'NEW',
  'IN_PROGRESS',
  'HANDLED',
  'ARCHIVED',
] as const;

export type MessageStatusValue = (typeof MESSAGE_STATUSES)[number];

export const MESSAGE_STATUS_LABELS: Record<MessageStatusValue, string> = {
  NEW: 'Nouveau',
  IN_PROGRESS: 'En cours',
  HANDLED: 'Traité',
  ARCHIVED: 'Archivé',
};

export function isMessageStatus(value: unknown): value is MessageStatusValue {
  return (
    typeof value === 'string' &&
    (MESSAGE_STATUSES as readonly string[]).includes(value)
  );
}
