export type NavItem = {
  label: string;
  href: string;
};

export const navigationConfig: NavItem[] = [
  { label: 'Accueil', href: '/' },
  { label: 'À propos', href: '/a-propos' },
  { label: 'Services', href: '/#services' },
  { label: 'Réalisations', href: '/realisations' },
];
