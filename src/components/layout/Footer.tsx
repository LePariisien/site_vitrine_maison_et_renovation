import Link from 'next/link';
import { Container } from '@/components/ui/Container';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-gray-200 bg-white">
      <Container className="flex flex-col items-center gap-4 py-8 text-sm text-gray-600 sm:flex-row sm:justify-between">
        <p>© {year} Template Vitrine. Tous droits réservés.</p>
        <nav className="flex gap-4">
          <Link href="/mentions-legales" className="hover:text-blue-600">
            Mentions légales
          </Link>
          <Link
            href="/politique-de-confidentialite"
            className="hover:text-blue-600"
          >
            Politique de confidentialité
          </Link>
          <Link href="/#contact" className="hover:text-blue-600">
            Contact
          </Link>
        </nav>
      </Container>
    </footer>
  );
}
