import Link from 'next/link';
import { Container } from '@/components/ui/Container';
import { navigationConfig, type NavItem } from '@/config/navigation.config';
import { getSiteIdentity } from '@/lib/content';

const CONTACT_ITEM: NavItem = { label: 'Contact', href: '/#contact' };

const LEGAL_ITEMS: NavItem[] = [
  { label: 'Mentions légales', href: '/mentions-legales' },
  {
    label: 'Politique de confidentialité',
    href: '/politique-de-confidentialite',
  },
];

const linkClasses =
  'text-sand-light transition-colors duration-200 hover:text-white';

export async function Footer() {
  const identity = await getSiteIdentity();
  const year = new Date().getFullYear();

  return (
    <footer className="bg-brand text-sand-light">
      <Container className="flex flex-col gap-10 py-12">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <p className="font-serif text-2xl text-white">{identity.name}</p>

          <nav aria-label="Pied de page">
            <ul className="flex flex-col gap-3 text-sm sm:flex-row sm:flex-wrap sm:gap-6">
              {[...navigationConfig, CONTACT_ITEM].map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={linkClasses}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="flex flex-col gap-4 border-t border-brand-light pt-6 text-sm sm:flex-row sm:justify-between">
          <p>
            © {year} {identity.name}. Tous droits réservés.
          </p>
          <ul className="flex flex-col gap-3 sm:flex-row sm:gap-6">
            {LEGAL_ITEMS.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={linkClasses}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </footer>
  );
}
