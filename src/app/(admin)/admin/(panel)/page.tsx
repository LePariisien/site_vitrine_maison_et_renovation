import Link from 'next/link';
import { MessageStatusBadge } from '@/components/admin/MessageStatusBadge';
import { getMessageCounts, getRecentMessages } from '@/lib/admin-messages';
import { getContentOverview } from '@/lib/content-admin/queries';

const dateFormatter = new Intl.DateTimeFormat('fr-FR', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Europe/Paris',
});

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-1 text-3xl font-bold text-gray-900">{value}</p>
    </div>
  );
}

function ContentCard({
  href,
  label,
  total,
  published,
}: {
  href: string;
  label: string;
  total: number;
  published: number;
}) {
  const draft = total - published;

  return (
    <Link
      href={href}
      className="flex flex-col gap-1 rounded-lg border border-gray-200 bg-white p-5 shadow-sm hover:border-indigo-300 hover:shadow"
    >
      <span className="font-semibold text-gray-900">{label}</span>
      <span className="text-sm text-gray-600">
        {total} au total — {published} publié{published > 1 ? 's' : ''}
        {draft > 0 && `, ${draft} en brouillon${draft > 1 ? 's' : ''}`}
      </span>
    </Link>
  );
}

export default async function AdminDashboardPage() {
  const [messageCounts, recentMessages, content] = await Promise.all([
    getMessageCounts(),
    getRecentMessages(5),
    getContentOverview(),
  ]);

  return (
    <div className="flex flex-col gap-10">
      <h1 className="text-2xl font-bold tracking-tight text-gray-900">
        Tableau de bord
      </h1>

      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Messages</h2>
          <Link
            href="/admin/messages"
            className="text-sm font-medium text-indigo-600 hover:underline"
          >
            Voir les messages
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Stat label="Messages non lus" value={messageCounts.unread} />
          <Stat label="Nouveaux messages" value={messageCounts.new} />
          <Stat label="Messages au total" value={messageCounts.total} />
        </div>

        {recentMessages.length > 0 && (
          <ul className="divide-y divide-gray-200 rounded-lg border border-gray-200 bg-white shadow-sm">
            {recentMessages.map((message) => (
              <li key={message.id}>
                <Link
                  href={`/admin/messages/${message.id}`}
                  className="flex flex-col gap-1 p-4 hover:bg-gray-50"
                >
                  <div className="flex flex-wrap items-center gap-3">
                    {!message.isRead && (
                      <span
                        role="img"
                        aria-label="Non lu"
                        className="h-2 w-2 rounded-full bg-indigo-600"
                      />
                    )}
                    <span
                      className={
                        message.isRead
                          ? 'text-gray-900'
                          : 'font-semibold text-gray-900'
                      }
                    >
                      {message.name}
                    </span>
                    <span className="text-sm text-gray-500">
                      {message.email}
                    </span>
                    <MessageStatusBadge status={message.status} />
                    <time
                      dateTime={message.createdAt.toISOString()}
                      className="ml-auto text-sm text-gray-500"
                    >
                      {dateFormatter.format(message.createdAt)}
                    </time>
                  </div>
                  <p className="text-sm text-gray-600">{message.preview}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Contenu</h2>
          <Link
            href="/admin/content"
            className="text-sm font-medium text-indigo-600 hover:underline"
          >
            Voir le contenu
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <ContentCard
            href="/admin/content/services"
            label="Services"
            total={content.services.total}
            published={content.services.published}
          />
          <ContentCard
            href="/admin/content/projects"
            label="Réalisations"
            total={content.projects.total}
            published={content.projects.published}
          />
          <ContentCard
            href="/admin/content/testimonials"
            label="Témoignages"
            total={content.testimonials.total}
            published={content.testimonials.published}
          />
          <ContentCard
            href="/admin/content/faq"
            label="FAQ"
            total={content.faq.total}
            published={content.faq.published}
          />
        </div>
      </section>
    </div>
  );
}
