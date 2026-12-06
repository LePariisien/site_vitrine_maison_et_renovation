import { cn } from '@/lib/utils';
import {
  MESSAGE_STATUS_LABELS,
  type MessageStatusValue,
} from '@/lib/message-status';

const STATUS_CLASSES: Record<MessageStatusValue, string> = {
  NEW: 'bg-indigo-100 text-indigo-800',
  IN_PROGRESS: 'bg-amber-100 text-amber-800',
  HANDLED: 'bg-green-100 text-green-800',
  ARCHIVED: 'bg-gray-100 text-gray-700',
};

export function MessageStatusBadge({ status }: { status: MessageStatusValue }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        STATUS_CLASSES[status],
      )}
    >
      {MESSAGE_STATUS_LABELS[status]}
    </span>
  );
}
