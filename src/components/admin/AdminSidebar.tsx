'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogOut, Menu, X } from 'lucide-react';
import { CONTENT_SECTIONS } from '@/lib/admin-nav';
import { cn } from '@/lib/utils';

const PANEL_ID = 'admin-sidebar-panel';

type AdminSidebarProps = {
  email: string;
  logoutAction: () => Promise<void>;
};

function navLinkClasses(isActive: boolean, nested = false) {
  return cn(
    'block rounded-md py-2 text-sm font-medium transition-colors',
    nested ? 'pl-8 pr-3' : 'px-3',
    isActive
      ? 'bg-slate-800 text-white'
      : 'text-slate-400 hover:bg-slate-800/60 hover:text-white',
  );
}

export function AdminSidebar({ email, logoutAction }: AdminSidebarProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setIsOpen(false);
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const close = () => setIsOpen(false);
  const current = (isActive: boolean) => (isActive ? 'page' : undefined);

  return (
    <aside className="border-b border-slate-800 bg-slate-900 md:sticky md:top-0 md:h-screen md:w-64 md:shrink-0 md:overflow-y-auto md:border-b-0 md:border-r">
      <div className="flex h-14 items-center justify-between px-4 md:h-16">
        <Link
          href="/admin"
          onClick={close}
          className="text-base font-bold tracking-tight text-white"
        >
          Administration
        </Link>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={PANEL_ID}
          aria-label={isOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
          onClick={() => setIsOpen((open) => !open)}
          className="inline-flex items-center justify-center rounded-md p-2 text-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 md:hidden"
        >
          {isOpen ? (
            <X className="h-6 w-6" aria-hidden="true" />
          ) : (
            <Menu className="h-6 w-6" aria-hidden="true" />
          )}
        </button>
      </div>

      <div
        id={PANEL_ID}
        className={cn(
          'flex-col gap-6 px-3 pb-4 md:flex md:min-h-[calc(100vh-4rem)]',
          isOpen ? 'flex' : 'hidden',
        )}
      >
        <nav aria-label="Administration" className="flex flex-col gap-1">
          <Link
            href="/admin"
            onClick={close}
            aria-current={current(pathname === '/admin')}
            className={navLinkClasses(pathname === '/admin')}
          >
            Tableau de bord
          </Link>
          <Link
            href="/admin/messages"
            onClick={close}
            aria-current={current(pathname.startsWith('/admin/messages'))}
            className={navLinkClasses(pathname.startsWith('/admin/messages'))}
          >
            Messages
          </Link>

          <Link
            href="/admin/content"
            onClick={close}
            aria-current={current(pathname === '/admin/content')}
            className={navLinkClasses(pathname === '/admin/content')}
          >
            Contenu
          </Link>
          <ul className="flex flex-col gap-1">
            {CONTENT_SECTIONS.map((section) => {
              const isActive = pathname.startsWith(section.href);
              return (
                <li key={section.href}>
                  <Link
                    href={section.href}
                    onClick={close}
                    aria-current={current(isActive)}
                    className={navLinkClasses(isActive, true)}
                  >
                    {section.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="mt-auto flex flex-col gap-2 border-t border-slate-800 pt-4">
          <p className="truncate px-3 text-sm text-slate-400" title={email}>
            {email}
          </p>
          <form action={logoutAction}>
            <button
              type="submit"
              className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-slate-400 hover:bg-slate-800/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Déconnexion
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
}
