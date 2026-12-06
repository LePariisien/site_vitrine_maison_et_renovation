export type Testimonial = {
  id: string;
  quote: string;
  authorName: string;
  authorRole?: string;
  rating?: number;
};

export const testimonialsContent: Testimonial[] = [
  {
    id: 'julie-martin',
    quote:
      'Un accompagnement au top, du premier échange à la mise en ligne. Le site correspond exactement à ce que je voulais.',
    authorName: 'Julie Martin',
    authorRole: 'Restauratrice',
    rating: 5,
  },
  {
    id: 'karim-belkacem',
    quote:
      'Enfin un site qui inspire confiance à mes clients. Les demandes de devis ont doublé depuis la mise en ligne.',
    authorName: 'Karim Belkacem',
    authorRole: 'Artisan plombier',
    rating: 5,
  },
  {
    id: 'sophie-lambert',
    quote:
      'Process clair, délais respectés, et un rendu professionnel. Je recommande sans hésiter.',
    authorName: 'Sophie Lambert',
    authorRole: 'Consultante indépendante',
    rating: 4,
  },
  {
    id: 'thomas-girard',
    quote:
      "Le site est simple à faire évoluer et mes clients me disent souvent qu'il donne une très bonne première impression.",
    authorName: 'Thomas Girard',
    authorRole: 'Coach sportif',
    rating: 5,
  },
];
