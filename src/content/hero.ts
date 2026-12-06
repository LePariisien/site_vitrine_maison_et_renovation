export type HeroContent = {
  title: string;
  subtitle: string;
  primaryButton: { label: string; href: string };
  secondaryButton: { label: string; href: string };
  trustIndicator?: string;
  image: { src: string; alt: string };
};

export const heroContent: HeroContent = {
  title: 'Un site professionnel qui reflète votre savoir-faire',
  subtitle:
    'Nous concevons des sites vitrines sur mesure, pensés pour convertir vos visiteurs en clients.',
  primaryButton: { label: 'Demander un devis', href: '/contact' },
  secondaryButton: { label: 'Découvrir nos services', href: '#services' },
  trustIndicator: '★ 4.9/5 sur Google — +120 clients accompagnés',
  image: {
    src: '/images/image_ex.png',
    alt: 'Professionnel travaillant sur le site vitrine de son entreprise',
  },
};
