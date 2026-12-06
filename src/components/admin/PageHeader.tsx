import Link from 'next/link';

type PageHeaderProps = {
  title: string;
  backHref?: string;
  backLabel?: string;
  description?: string;
};

export function PageHeader({
  title,
  backHref = '/admin/content',
  backLabel = '← Contenu',
  description,
}: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-2">
      <Link
        href={backHref}
        className="text-sm font-medium text-indigo-600 hover:underline"
      >
        {backLabel}
      </Link>
      <h1 className="text-2xl font-bold tracking-tight text-gray-900">
        {title}
      </h1>
      {description && <p className="text-gray-600">{description}</p>}
    </div>
  );
}
