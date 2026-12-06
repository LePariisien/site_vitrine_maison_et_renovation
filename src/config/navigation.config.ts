export type NavItem = {
  label: string;
  href: string;
};

// Un lien n'est ajouté ici que lorsque sa page existe, pour ne jamais
// afficher de lien cassé. À venir : Prestations (page dédiée, lot 2),
// Zones d'intervention (lot 8). Contact est le bouton du Header.
export const navigationConfig: NavItem[] = [
  { label: 'Accueil', href: '/' },
  { label: 'Prestations', href: '/#services' },
  { label: 'Réalisations', href: '/realisations' },
  { label: 'À propos', href: '/a-propos' },
];
