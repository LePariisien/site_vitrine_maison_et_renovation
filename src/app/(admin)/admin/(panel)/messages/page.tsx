import Link from 'next/link';
import { MessageStatusBadge } from '@/components/admin/MessageStatusBadge';
import { RefreshButton } from '@/components/admin/RefreshButton';
import { listMessages } from '@/lib/admin-messages';
import {
  isMessageStatus,
  MESSAGE_STATUS_LABELS,
  MESSAGE_STATUSES,
} from '@/lib/message-status';
import { cn } from '@/lib/utils';

const dateFormatter = new Intl.DateTimeFormat('fr-FR', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Europe/Paris',
});

type MessagesPageProps = {
  searchParams: Promise<{ status?: string; page?: string }>;
};

function buildHref(status: string | undefined, page: number) {
  const params = new URLSearchParams();
  if (status) params.set('status', status);
  if (page > 1) params.set('page', String(page));
  const query = params.toString();
  return query ? `/admin/messages?${query}` : '/admin/messages';
}

export default async function AdminMessagesPage({
  searchParams,
}: MessagesPageProps) {
  const { status: rawStatus, page: rawPage } = await searchParams;
  const status = isMessageStatus(rawStatus) ? rawStatus : undefined;
  const requestedPage = Number.parseInt(rawPage ?? '1', 10);

  const { items, total, page, pageCount } = await listMessages({
    status,
    page: Number.isNaN(requestedPage) ? 1 : requestedPage,
  });

  const filters = [
    { label: 'Tous', value: undefined },
    ...MESSAGE_STATUSES.map((value) => ({
      label: MESSAGE_STATUS_LABELS[value],
      value,
    })),
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
          Messages
        </h1>
        <RefreshButton />
      </div>

      <nav aria-label="Filtrer par statut" className="flex flex-wrap gap-2">
        {filters.map((filter) => (
          <Link
            key={filter.label}
            href={buildHref(filter.value, 1)}
            aria-current={filter.value === status ? 'page' : undefined}
            className={cn(
              'rounded-full border px-3 py-1 text-sm font-medium',
              filter.value === status
                ? 'border-indigo-600 bg-indigo-600 text-white'
                : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-100',
            )}
          >
            {filter.label}
          </Link>
        ))}
      </nav>

      {items.length === 0 ? (
        <p className="rounded-lg border border-gray-200 bg-white p-6 text-gray-500">
          Aucun message.
        </p>
      ) : (
        <ul className="divide-y divide-gray-200 rounded-lg border border-gray-200 bg-white shadow-sm">
          {items.map((item) => (
            <li key={item.id}>
              <Link
                href={`/admin/messages/${item.id}`}
                className="flex flex-col gap-1 p-4 hover:bg-gray-50"
              >
                <div className="flex flex-wrap items-center gap-3">
                  {!item.isRead && (
                    <span
                      role="img"
                      aria-label="Non lu"
                      className="h-2 w-2 rounded-full bg-indigo-600"
                    />
                  )}
                  <span
                    className={cn(
                      'text-gray-900',
                      !item.isRead && 'font-semibold',
                    )}
                  >
                    {item.name}
                  </span>
                  <span className="text-sm text-gray-500">{item.email}</span>
                  <MessageStatusBadge status={item.status} />
                  <time
                    dateTime={item.createdAt.toISOString()}
                    className="ml-auto text-sm text-gray-500"
                  >
                    {dateFormatter.format(item.createdAt)}
                  </time>
                </div>
                <p className="text-sm text-gray-600">{item.preview}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <div className="flex items-center justify-between text-sm text-gray-600">
        <span>
          {total} message{total > 1 ? 's' : ''} — page {page} / {pageCount}
        </span>
        <div className="flex gap-4">
          {page > 1 && (
            <Link
              href={buildHref(status, page - 1)}
              className="font-medium text-indigo-600 hover:underline"
            >
              Précédent
            </Link>
          )}
          {page < pageCount && (
            <Link
              href={buildHref(status, page + 1)}
              className="font-medium text-indigo-600 hover:underline"
            >
              Suivant
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
