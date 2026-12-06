export type Project = {
  id: string;
  title: string;
  description: string;
  image: { src: string; alt: string };
};

export const projectsContent: Project[] = [
  {
    id: 'restaurant',
    title: 'Site vitrine – Restaurant',
    description:
      'Présentation du menu, ambiance et réservation en ligne simplifiée pour un restaurant de quartier.',
    image: { src: '/globe.svg', alt: 'Illustration projet restaurant' },
  },
  {
    id: 'artisan',
    title: 'Site vitrine – Artisan',
    description:
      'Mise en avant des réalisations et demande de devis en ligne pour un artisan du bâtiment.',
    image: { src: '/globe.svg', alt: 'Illustration projet artisan' },
  },
  {
    id: 'consultant',
    title: 'Site vitrine – Consultant',
    description:
      "Présentation de l'offre d'accompagnement et prise de rendez-vous pour un consultant indépendant.",
    image: { src: '/globe.svg', alt: 'Illustration projet consultant' },
  },
];
