'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { navigationConfig } from '@/config/navigation.config';
import { cn } from '@/lib/utils';

export function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="hidden md:flex md:items-center md:gap-6">
      {navigationConfig.map((item) => {
        // Un href contenant une ancre (ex: "/#services") pointe vers une
        // section de la page courante, pas vers une route distincte : il
        // ne doit jamais être marqué comme actif.
        const isActive = !item.href.includes('#') && pathname === item.href;

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              'text-sm font-medium transition-colors duration-200 hover:text-brand',
              isActive
                ? 'text-brand underline decoration-sand-dark decoration-2 underline-offset-8'
                : 'text-ink-muted',
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
