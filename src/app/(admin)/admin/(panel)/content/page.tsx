import Link from 'next/link';
import { CONTENT_SECTIONS } from '@/lib/admin-nav';

export default function AdminContentIndexPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight text-gray-900">
        Contenu du site
      </h1>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CONTENT_SECTIONS.map((section) => (
          <li key={section.href}>
            <Link
              href={section.href}
              className="flex h-full flex-col gap-1 rounded-lg border border-gray-200 bg-white p-5 shadow-sm hover:border-indigo-300 hover:shadow"
            >
              <span className="font-semibold text-gray-900">
                {section.title}
              </span>
              <span className="text-sm text-gray-600">
                {section.description}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
