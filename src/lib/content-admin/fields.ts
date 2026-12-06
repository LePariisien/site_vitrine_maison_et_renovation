export type FieldType =
  'text' | 'textarea' | 'email' | 'href' | 'path' | 'number' | 'checkbox';

export type FieldConfig = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  maxLength?: number;
  min?: number;
  max?: number;
  rows?: number;
  help?: string;
  placeholder?: string;
  /** Pour type "path" : propose un envoi de fichier en plus de la saisie manuelle. */
  upload?: boolean;
};

export type FieldValue = string | number | boolean | null;
export type FormValues = Record<string, string>;
export type FieldErrors = Record<string, string>;

export type FormState =
  | {
      errors?: FieldErrors;
      values?: FormValues;
      message?: string;
      success?: boolean;
    }
  | undefined;

export type FormAction = (
  previousState: FormState,
  formData: FormData,
) => Promise<FormState>;

export type ParseResult =
  | { ok: true; data: Record<string, FieldValue>; values: FormValues }
  | { ok: false; errors: FieldErrors; values: FormValues };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Liste blanche : chemin interne, ancre, http(s), mailto, tel. Refuse notamment
// "javascript:", "data:" et les URL relatives au protocole ("//host").
const HREF_PATTERN = /^(\/(?!\/)\S*|#\S*|https?:\/\/\S+|mailto:\S+|tel:\S+)$/i;
const PATH_PATTERN = /^\/(?!\/)[A-Za-z0-9._\-/]+$/;

const DEFAULT_MAX_LENGTH: Record<FieldType, number> = {
  text: 200,
  textarea: 5000,
  email: 254,
  href: 500,
  path: 300,
  number: 20,
  checkbox: 3,
};

export function parseFields(
  fields: FieldConfig[],
  formData: FormData,
): ParseResult {
  const data: Record<string, FieldValue> = {};
  const values: FormValues = {};
  const errors: FieldErrors = {};

  for (const field of fields) {
    const entry = formData.get(field.name);

    if (field.type === 'checkbox') {
      const checked = entry !== null;
      values[field.name] = checked ? 'on' : '';
      data[field.name] = checked;
      continue;
    }

    const raw = typeof entry === 'string' ? entry : '';
    const value = raw.trim();
    values[field.name] = raw;

    if (value === '') {
      if (field.required) {
        errors[field.name] = 'Ce champ est obligatoire.';
      }
      data[field.name] = null;
      continue;
    }

    const maxLength = field.maxLength ?? DEFAULT_MAX_LENGTH[field.type];
    if (value.length > maxLength) {
      errors[field.name] = `Maximum ${maxLength} caractères.`;
      continue;
    }

    switch (field.type) {
      case 'email':
        if (!EMAIL_PATTERN.test(value)) {
          errors[field.name] = 'Adresse email invalide.';
          continue;
        }
        break;
      case 'href':
        if (!HREF_PATTERN.test(value)) {
          errors[field.name] =
            'Lien invalide (ex. /contact, /#services ou https://…).';
          continue;
        }
        break;
      case 'path':
        if (!PATH_PATTERN.test(value) || value.split('/').includes('..')) {
          errors[field.name] =
            'Chemin invalide : il doit commencer par / (ex. /images/photo.png).';
          continue;
        }
        break;
      case 'number': {
        const number = Number(value);
        const min = field.min ?? Number.MIN_SAFE_INTEGER;
        const max = field.max ?? Number.MAX_SAFE_INTEGER;
        if (!Number.isInteger(number) || number < min || number > max) {
          errors[field.name] =
            field.min !== undefined && field.max !== undefined
              ? `Entrez un entier entre ${field.min} et ${field.max}.`
              : 'Entrez un nombre entier.';
          continue;
        }
        data[field.name] = number;
        continue;
      }
    }

    data[field.name] = value;
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors, values };
  }
  return { ok: true, data, values };
}

export function failure(
  errors: FieldErrors,
  values: FormValues,
  message = 'Le formulaire contient des erreurs.',
): FormState {
  return { errors, values, message, success: false };
}

type ParsedData = Record<string, FieldValue>;

export function text(data: ParsedData, key: string): string {
  const value = data[key];
  if (typeof value !== 'string') {
    throw new Error(`Champ texte manquant : ${key}`);
  }
  return value;
}

export function optionalText(data: ParsedData, key: string): string | null {
  const value = data[key];
  return typeof value === 'string' ? value : null;
}

export function optionalInteger(data: ParsedData, key: string): number | null {
  const value = data[key];
  return typeof value === 'number' ? value : null;
}

export function integer(data: ParsedData, key: string): number {
  const value = data[key];
  if (typeof value !== 'number') {
    throw new Error(`Champ numérique manquant : ${key}`);
  }
  return value;
}

export function flag(data: ParsedData, key: string): boolean {
  return data[key] === true;
}
