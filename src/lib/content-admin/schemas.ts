import type { FieldConfig } from './fields';

export const heroFields: FieldConfig[] = [
  {
    name: 'title',
    label: 'Titre',
    type: 'text',
    required: true,
    maxLength: 200,
  },
  {
    name: 'subtitle',
    label: 'Sous-titre',
    type: 'textarea',
    required: true,
    rows: 3,
    maxLength: 500,
  },
  {
    name: 'primaryLabel',
    label: 'Bouton principal : texte',
    type: 'text',
    required: true,
    maxLength: 60,
  },
  {
    name: 'primaryHref',
    label: 'Bouton principal : lien',
    type: 'href',
    required: true,
    help: 'Ex. /#contact ou /realisations',
  },
  {
    name: 'secondaryLabel',
    label: 'Bouton secondaire : texte',
    type: 'text',
    required: true,
    maxLength: 60,
  },
  {
    name: 'secondaryHref',
    label: 'Bouton secondaire : lien',
    type: 'href',
    required: true,
  },
  {
    name: 'trustIndicator',
    label: 'Indicateur de confiance',
    type: 'text',
    maxLength: 200,
    help: 'Optionnel. Ex. ★ 4.9/5 sur Google — +120 clients accompagnés',
  },
  {
    name: 'imageUrl',
    label: 'Image',
    type: 'path',
    required: true,
    upload: true,
    help: 'PNG, JPEG ou WebP (5 Mo maximum), ou un chemin existant du dossier public.',
  },
  {
    name: 'imageAlt',
    label: "Texte alternatif de l'image",
    type: 'text',
    required: true,
    maxLength: 200,
    help: 'Décrit l’image pour les lecteurs d’écran.',
  },
];

export const ctaFields: FieldConfig[] = [
  {
    name: 'title',
    label: 'Titre',
    type: 'text',
    required: true,
    maxLength: 200,
  },
  {
    name: 'subtitle',
    label: 'Sous-titre',
    type: 'textarea',
    rows: 3,
    maxLength: 500,
    help: 'Optionnel.',
  },
  {
    name: 'buttonLabel',
    label: 'Bouton : texte',
    type: 'text',
    required: true,
    maxLength: 60,
  },
  {
    name: 'buttonHref',
    label: 'Bouton : lien',
    type: 'href',
    required: true,
  },
];

export const contactDetailsFields: FieldConfig[] = [
  {
    name: 'siteName',
    label: 'Nom du site',
    type: 'text',
    required: true,
    maxLength: 100,
  },
  {
    name: 'logoUrl',
    label: 'Logo',
    type: 'path',
    required: true,
    upload: true,
    help: 'PNG, JPEG ou WebP (5 Mo maximum), ou un chemin existant du dossier public.',
  },
  {
    name: 'logoHeight',
    label: 'Hauteur du logo (px)',
    type: 'number',
    required: true,
    min: 24,
    max: 200,
    help: "Hauteur affichée dans l'en-tête du site. 64 par défaut.",
  },
  { name: 'email', label: 'Email', type: 'email', required: true },
  {
    name: 'phone',
    label: 'Téléphone',
    type: 'text',
    maxLength: 30,
    help: 'Optionnel.',
  },
  {
    name: 'address',
    label: 'Adresse',
    type: 'text',
    maxLength: 300,
    help: 'Optionnel.',
  },
];

export const faqFields: FieldConfig[] = [
  {
    name: 'question',
    label: 'Question',
    type: 'text',
    required: true,
    maxLength: 300,
  },
  {
    name: 'answer',
    label: 'Réponse',
    type: 'textarea',
    required: true,
    rows: 5,
    maxLength: 2000,
  },
  {
    name: 'published',
    label: 'Publié sur le site',
    type: 'checkbox',
    help: 'Décochez pour garder cet élément en brouillon.',
  },
];

export const testimonialFields: FieldConfig[] = [
  {
    name: 'quote',
    label: 'Témoignage',
    type: 'textarea',
    required: true,
    rows: 5,
    maxLength: 1000,
  },
  {
    name: 'authorName',
    label: 'Nom de l’auteur',
    type: 'text',
    required: true,
    maxLength: 100,
  },
  {
    name: 'authorRole',
    label: 'Fonction',
    type: 'text',
    maxLength: 100,
    help: 'Optionnel. Ex. Restauratrice',
  },
  {
    name: 'rating',
    label: 'Note (1 à 5)',
    type: 'number',
    min: 1,
    max: 5,
    help: 'Optionnel : affiche des étoiles.',
  },
  {
    name: 'published',
    label: 'Publié sur le site',
    type: 'checkbox',
    help: 'Décochez pour garder cet élément en brouillon.',
  },
];

export const serviceFields: FieldConfig[] = [
  {
    name: 'title',
    label: 'Titre',
    type: 'text',
    required: true,
    maxLength: 150,
  },
  {
    name: 'description',
    label: 'Description',
    type: 'textarea',
    required: true,
    rows: 4,
    maxLength: 1000,
  },
  {
    name: 'ctaLabel',
    label: 'Bouton : texte',
    type: 'text',
    maxLength: 60,
    help: 'Optionnel. À renseigner avec le lien du bouton, ou laisser vide.',
  },
  {
    name: 'ctaHref',
    label: 'Bouton : lien',
    type: 'href',
    help: 'Optionnel. Ex. /#contact',
  },
  {
    name: 'imageUrl',
    label: "Chemin de l'image",
    type: 'path',
    help: 'Optionnel. Fichier du dossier public. Ex. /globe.svg',
  },
  {
    name: 'imageAlt',
    label: "Texte alternatif de l'image",
    type: 'text',
    maxLength: 200,
    help: 'Obligatoire si une image est renseignée.',
  },
  {
    name: 'published',
    label: 'Publié sur le site',
    type: 'checkbox',
    help: 'Décochez pour garder cet élément en brouillon.',
  },
];

export const staticPageTitleFields: FieldConfig[] = [
  {
    name: 'title',
    label: 'Titre de la page',
    type: 'text',
    required: true,
    maxLength: 200,
  },
];

export const staticPageSectionFields: FieldConfig[] = [
  {
    name: 'heading',
    label: 'Intitulé',
    type: 'text',
    maxLength: 200,
    help: 'Optionnel. Laissez vide pour un simple paragraphe sans sous-titre.',
  },
  {
    name: 'body',
    label: 'Texte',
    type: 'textarea',
    required: true,
    rows: 6,
    maxLength: 5000,
  },
];

export const projectFields: FieldConfig[] = [
  {
    name: 'title',
    label: 'Titre',
    type: 'text',
    required: true,
    maxLength: 150,
  },
  {
    name: 'description',
    label: 'Description',
    type: 'textarea',
    required: true,
    rows: 4,
    maxLength: 1000,
  },
  {
    name: 'imageUrl',
    label: "Chemin de l'image",
    type: 'path',
    required: true,
    help: 'Fichier du dossier public. Ex. /globe.svg',
  },
  {
    name: 'imageAlt',
    label: "Texte alternatif de l'image",
    type: 'text',
    required: true,
    maxLength: 200,
  },
  {
    name: 'published',
    label: 'Publié sur le site',
    type: 'checkbox',
    help: 'Décochez pour garder cet élément en brouillon.',
  },
];
