export type Service = {
  id: string;
  title: string;
  description: string;
  ctaLabel?: string;
  ctaHref?: string;
  image?: { src: string; alt: string };
};

export const servicesContent: Service[] = [
  {
    id: 'conception',
    title: 'Conception sur mesure',
    description:
      'Un design unique, pensé pour refléter votre activité et convaincre vos visiteurs.',
    ctaLabel: 'En savoir plus',
    ctaHref: '/services#conception',
    image: { src: '/globe.svg', alt: 'Illustration conception sur mesure' },
  },
  {
    id: 'referencement',
    title: 'Référencement naturel',
    description:
      'Un site optimisé pour être facilement trouvé sur les moteurs de recherche.',
    ctaLabel: 'En savoir plus',
    ctaHref: '/services#referencement',
    image: { src: '/globe.svg', alt: 'Illustration référencement naturel' },
  },
  {
    id: 'maintenance',
    title: 'Maintenance & support',
    description:
      'Un accompagnement continu pour garder votre site à jour, sécurisé et performant.',
    ctaLabel: 'En savoir plus',
    ctaHref: '/services#maintenance',
    image: { src: '/globe.svg', alt: 'Illustration maintenance et support' },
  },
];
