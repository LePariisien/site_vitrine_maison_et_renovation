export type CtaContent = {
  title: string;
  subtitle?: string;
  button: { label: string; href: string };
};

export const ctaContent: CtaContent = {
  title: 'Prêt à faire décoller votre activité ?',
  subtitle:
    'Discutons de votre projet et donnons vie à votre site vitrine, sans engagement.',
  button: { label: 'Demander un devis gratuit', href: '/contact' },
};
