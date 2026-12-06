import Link from 'next/link';
import type { MoveDirection } from '@/lib/content-admin/order';
import { cn } from '@/lib/utils';
import { ConfirmActionButton } from './ConfirmActionButton';

export type ContentListItem = {
  id: string;
  title: string;
  subtitle?: string;
  published?: boolean;
};

export type ContentListActions = {
  move: (id: string, direction: MoveDirection) => Promise<void>;
  setPublished?: (id: string, published: boolean) => Promise<void>;
  remove: (id: string) => Promise<void>;
};

type ContentListProps = {
  items: ContentListItem[];
  basePath: string;
  actions: ContentListActions;
  newLabel: string;
  emptyLabel: string;
  itemLabel: string;
};

const smallButtonClasses =
  'rounded-md border border-gray-300 bg-white px-2.5 py-1 text-sm font-medium text-gray-700 hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:cursor-not-allowed disabled:opacity-40';

export function ContentList({
  items,
  basePath,
  actions,
  newLabel,
  emptyLabel,
  itemLabel,
}: ContentListProps) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link
          href={`${basePath}/new`}
          className="inline-flex rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          {newLabel}
        </Link>
      </div>

      {items.length === 0 ? (
        <p className="rounded-lg border border-gray-200 bg-white p-6 text-gray-500">
          {emptyLabel}
        </p>
      ) : (
        <ul className="divide-y divide-gray-200 rounded-lg border border-gray-200 bg-white shadow-sm">
          {items.map((item, index) => (
            <li key={item.id} className="flex flex-wrap items-center gap-4 p-4">
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href={`${basePath}/${item.id}`}
                    className="font-semibold text-gray-900 hover:text-indigo-600"
                  >
                    {item.title}
                  </Link>
                  {item.published !== undefined && (
                    <span
                      className={cn(
                        'rounded-full px-2.5 py-0.5 text-xs font-medium',
                        item.published
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-700',
                      )}
                    >
                      {item.published ? 'Publié' : 'Brouillon'}
                    </span>
                  )}
                </div>
                {item.subtitle && (
                  <p className="text-sm text-gray-600">{item.subtitle}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <form action={actions.move.bind(null, item.id, 'up')}>
                  <button
                    type="submit"
                    disabled={index === 0}
                    aria-label={`Monter ${itemLabel} « ${item.title} »`}
                    className={smallButtonClasses}
                  >
                    ↑
                  </button>
                </form>
                <form action={actions.move.bind(null, item.id, 'down')}>
                  <button
                    type="submit"
                    disabled={index === items.length - 1}
                    aria-label={`Descendre ${itemLabel} « ${item.title} »`}
                    className={smallButtonClasses}
                  >
                    ↓
                  </button>
                </form>
                {actions.setPublished && (
                  <form
                    action={actions.setPublished.bind(
                      null,
                      item.id,
                      !item.published,
                    )}
                  >
                    <button type="submit" className={smallButtonClasses}>
                      {item.published ? 'Dépublier' : 'Publier'}
                    </button>
                  </form>
                )}
                <Link
                  href={`${basePath}/${item.id}`}
                  className={smallButtonClasses}
                >
                  Modifier
                </Link>
                <ConfirmActionButton
                  action={actions.remove.bind(null, item.id)}
                  label="Supprimer"
                  confirmMessage={`Supprimer définitivement ${itemLabel} « ${item.title} » ?`}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
