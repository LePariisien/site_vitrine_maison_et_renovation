'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { navigationConfig, type NavItem } from '@/config/navigation.config';
import { cn } from '@/lib/utils';

const MENU_PANEL_ID = 'mobile-menu-panel';

// Sur desktop, "Contact" est le bouton principal du Header (masqué sur mobile).
const CONTACT_ITEM: NavItem = { label: 'Contact', href: '/#contact' };

export function MobileMenu() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  return (
    <div className="relative md:hidden">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={MENU_PANEL_ID}
        aria-label={isOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
        onClick={() => setIsOpen((open) => !open)}
        className="inline-flex items-center justify-center rounded-md p-2 text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
      >
        {isOpen ? (
          <X className="h-6 w-6" aria-hidden="true" />
        ) : (
          <Menu className="h-6 w-6" aria-hidden="true" />
        )}
      </button>

      <div
        id={MENU_PANEL_ID}
        className={cn(
          'absolute right-0 top-full z-50 mt-2 w-56 rounded-md border border-sand bg-ivory py-2 shadow-md',
          isOpen ? 'block' : 'hidden',
        )}
      >
        {[...navigationConfig, CONTACT_ITEM].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setIsOpen(false)}
            className="block px-4 py-2 text-sm font-medium text-ink hover:bg-sand-light hover:text-brand"
          >
            {item.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
