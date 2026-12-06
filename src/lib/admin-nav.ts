import { STATIC_PAGE_KEYS, STATIC_PAGE_LABELS } from '@/content/static-pages';

export type ContentSection = {
  href: string;
  title: string;
  description: string;
};

// Sections éditables : affichées dans la barre latérale et sur /admin/content.
export const CONTENT_SECTIONS: ContentSection[] = [
  {
    href: '/admin/content/hero',
    title: "Bandeau d'accueil",
    description: 'Titre, sous-titre, boutons et image de la première section.',
  },
  {
    href: '/admin/content/services',
    title: 'Services',
    description: 'Les cartes de la section « Nos services ».',
  },
  {
    href: '/admin/content/cta',
    title: 'Appel à l’action',
    description: 'Le bloc « Prêt à faire décoller votre activité ? ».',
  },
  {
    href: '/admin/content/testimonials',
    title: 'Témoignages',
    description: 'Les avis affichés dans le carrousel.',
  },
  {
    href: '/admin/content/faq',
    title: 'FAQ',
    description: 'Les questions fréquentes et leurs réponses.',
  },
  {
    href: '/admin/content/contact',
    title: 'Identité & coordonnées',
    description:
      'Nom du site, logo, email, téléphone et adresse de la section contact.',
  },
  {
    href: '/admin/content/projects',
    title: 'Réalisations',
    description: 'Les projets de la page « Réalisations ».',
  },
  ...STATIC_PAGE_KEYS.map((pageKey) => ({
    href: `/admin/content/pages/${pageKey}`,
    title: STATIC_PAGE_LABELS[pageKey],
    description: `Titre et contenu de la page « ${STATIC_PAGE_LABELS[pageKey]} ».`,
  })),
];
