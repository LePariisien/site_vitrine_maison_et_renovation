import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { getSiteIdentity } from '@/lib/content';
import { MobileMenu } from './MobileMenu';
import { Navigation } from './Navigation';

// Hauteur fixe de la barre (h-16). Un logo plus grand déborde visuellement
// au-dessus/en dessous via une marge négative, sans agrandir la barre.
const HEADER_HEIGHT = 64;

export async function Header() {
  const identity = await getSiteIdentity();
  const overflow = Math.max(0, identity.logoHeight - HEADER_HEIGHT) / 2;

  return (
    <header className="sticky top-0 z-50 border-b border-sand bg-ivory/95 backdrop-blur">
      <Container className="flex h-16 items-center justify-between">
        <Link href="/" className="shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element -- logo modifiable en admin, dimensions arbitraires inconnues à l'avance */}
          <img
            src={identity.logoUrl}
            alt={identity.logoAlt}
            style={{
              height: identity.logoHeight,
              marginBlock: overflow > 0 ? -overflow : undefined,
            }}
            className="w-auto object-contain"
          />
        </Link>

        <Navigation />

        <div className="flex items-center gap-4">
          <Button
            variant="primary"
            href="/#contact"
            className="hidden md:inline-flex"
          >
            Contact
          </Button>
          <MobileMenu />
        </div>
      </Container>
    </header>
  );
}
