export type StaticPageKey =
  'a-propos' | 'mentions-legales' | 'politique-de-confidentialite';

export type StaticPageSectionContent = {
  heading: string | null;
  body: string;
};

export type StaticPageData = {
  title: string;
  sections: StaticPageSectionContent[];
};

export const STATIC_PAGE_KEYS: StaticPageKey[] = [
  'a-propos',
  'mentions-legales',
  'politique-de-confidentialite',
];

export const STATIC_PAGE_LABELS: Record<StaticPageKey, string> = {
  'a-propos': 'À propos',
  'mentions-legales': 'Mentions légales',
  'politique-de-confidentialite': 'Politique de confidentialité',
};

export function isStaticPageKey(value: string): value is StaticPageKey {
  return (STATIC_PAGE_KEYS as string[]).includes(value);
}

export const staticPagesContent: Record<StaticPageKey, StaticPageData> = {
  'a-propos': {
    title: 'À propos',
    sections: [
      {
        heading: null,
        body: 'Nous accompagnons les indépendants, artisans et petites entreprises dans la création d’un site vitrine professionnel qui reflète leur savoir-faire. Chaque projet est pensé pour être simple à faire évoluer, rapide à charger et pensé pour convertir vos visiteurs en clients.',
      },
    ],
  },
  'mentions-legales': {
    title: 'Mentions légales',
    sections: [
      {
        heading: 'Éditeur du site',
        body: "[À compléter : nom de l'éditeur, forme juridique, adresse, SIRET, contact]",
      },
      {
        heading: 'Hébergeur',
        body: "[À compléter : nom, adresse et contact de l'hébergeur]",
      },
      {
        heading: 'Directeur de publication',
        body: '[À compléter : nom du directeur de publication]',
      },
      {
        heading: 'Propriété intellectuelle',
        body: '[À compléter : mentions relatives aux droits sur les contenus, marques et visuels du site]',
      },
      {
        heading: 'Données personnelles',
        body: '[À compléter : renvoi vers la politique de confidentialité et modalités de traitement des données]',
      },
      {
        heading: 'Cookies',
        body: '[À compléter : liste des cookies utilisés et modalités de consentement]',
      },
      {
        heading: 'Limitation de responsabilité',
        body: "[À compléter : clauses de limitation de responsabilité de l'éditeur]",
      },
    ],
  },
  'politique-de-confidentialite': {
    title: 'Politique de confidentialité',
    sections: [
      {
        heading: 'Responsable du traitement',
        body: '[À compléter : identité et contact du responsable du traitement des données]',
      },
      {
        heading: 'Données collectées et finalités',
        body: '[À compléter : liste des données collectées (formulaire de contact, cookies…) et finalités associées]',
      },
      {
        heading: 'Base légale',
        body: '[À compléter : base légale du traitement — consentement, intérêt légitime, exécution contractuelle…]',
      },
      {
        heading: 'Durée de conservation',
        body: '[À compléter : durée de conservation des données collectées]',
      },
      {
        heading: 'Droits des utilisateurs',
        body: "[À compléter : droits d'accès, de rectification, d'effacement, d'opposition et modalités d'exercice]",
      },
      {
        heading: 'Contact pour exercer ses droits',
        body: "[À compléter : email ou adresse de contact dédiée à l'exercice des droits]",
      },
      {
        heading: 'Cookies et traceurs',
        body: '[À compléter : nature des cookies utilisés et modalités de gestion du consentement]',
      },
    ],
  },
};
