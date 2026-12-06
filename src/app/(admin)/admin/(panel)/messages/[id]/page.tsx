import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DeleteMessageButton } from '@/components/admin/DeleteMessageButton';
import { MessageStatusBadge } from '@/components/admin/MessageStatusBadge';
import { RefreshButton } from '@/components/admin/RefreshButton';
import { getMessage } from '@/lib/admin-messages';
import { MESSAGE_STATUS_LABELS, MESSAGE_STATUSES } from '@/lib/message-status';
import { setMessageRead, setMessageStatus } from '../../../actions/messages';

const dateFormatter = new Intl.DateTimeFormat('fr-FR', {
  dateStyle: 'full',
  timeStyle: 'short',
  timeZone: 'Europe/Paris',
});

const secondaryButtonClasses =
  'rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600';

type MessageDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminMessageDetailPage({
  params,
}: MessageDetailPageProps) {
  const { id } = await params;
  const message = await getMessage(id);
  if (!message) notFound();

  const replyHref = `mailto:${message.email}?subject=${encodeURIComponent(
    'Re: votre message',
  )}`;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <Link
          href="/admin/messages"
          className="text-sm font-medium text-indigo-600 hover:underline"
        >
          ← Retour aux messages
        </Link>
        <RefreshButton />
      </div>

      <div className="flex flex-col gap-4 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-xl font-bold text-gray-900">{message.name}</h1>
          <MessageStatusBadge status={message.status} />
          {!message.isRead && (
            <span className="text-sm font-medium text-indigo-600">Non lu</span>
          )}
        </div>

        <dl className="grid gap-1 text-sm text-gray-600">
          <div className="flex gap-2">
            <dt className="font-medium">Email :</dt>
            <dd>
              <a href={replyHref} className="text-indigo-600 hover:underline">
                {message.email}
              </a>
            </dd>
          </div>
          <div className="flex gap-2">
            <dt className="font-medium">Reçu le :</dt>
            <dd>
              <time dateTime={message.createdAt.toISOString()}>
                {dateFormatter.format(message.createdAt)}
              </time>
            </dd>
          </div>
          {message.ipAddress && (
            <div className="flex gap-2">
              <dt className="font-medium">Adresse IP :</dt>
              <dd>{message.ipAddress}</dd>
            </div>
          )}
        </dl>

        <p className="whitespace-pre-wrap rounded-md bg-gray-50 p-4 text-gray-900">
          {message.message}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <a href={replyHref} className={secondaryButtonClasses}>
          Répondre par email
        </a>

        <form action={setMessageRead.bind(null, message.id, !message.isRead)}>
          <button type="submit" className={secondaryButtonClasses}>
            {message.isRead ? 'Marquer comme non lu' : 'Marquer comme lu'}
          </button>
        </form>

        {MESSAGE_STATUSES.filter((status) => status !== message.status).map(
          (status) => (
            <form
              key={status}
              action={setMessageStatus.bind(null, message.id, status)}
            >
              <button type="submit" className={secondaryButtonClasses}>
                Passer en « {MESSAGE_STATUS_LABELS[status]} »
              </button>
            </form>
          ),
        )}

        <div className="ml-auto">
          <DeleteMessageButton id={message.id} />
        </div>
      </div>
    </div>
  );
}
