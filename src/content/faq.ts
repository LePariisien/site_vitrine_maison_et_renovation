export type FaqItem = {
  id: string;
  question: string;
  answer: string;
};

export const faqContent: FaqItem[] = [
  {
    id: 'delai',
    question: 'Combien de temps faut-il pour créer mon site ?',
    answer:
      'Comptez en moyenne 2 à 4 semaines entre le premier échange et la mise en ligne, selon la complexité du projet et la rapidité des retours.',
  },
  {
    id: 'prix',
    question: 'Combien coûte un site vitrine ?',
    answer:
      'Le tarif dépend du nombre de pages et des fonctionnalités souhaitées. Un devis personnalisé et sans engagement vous est proposé après un premier échange.',
  },
  {
    id: 'modification',
    question:
      'Puis-je modifier le contenu de mon site moi-même après la livraison ?',
    answer:
      'Oui, le site est livré avec une prise en main simple pour mettre à jour vos textes et images sans compétence technique particulière.',
  },
  {
    id: 'referencement',
    question: 'Mon site sera-t-il visible sur Google ?',
    answer:
      'Chaque site est construit en suivant les bonnes pratiques de référencement naturel (SEO) dès la conception, pour favoriser son indexation.',
  },
  {
    id: 'maintenance',
    question: 'Proposez-vous un suivi après la mise en ligne ?',
    answer:
      'Oui, un accompagnement est disponible pour les mises à jour techniques, la sécurité et les évolutions futures de votre site.',
  },
];
