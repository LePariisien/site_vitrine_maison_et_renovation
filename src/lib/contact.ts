export const CONTACT_LIMITS = {
  name: 100,
  email: 254,
  message: 5000,
} as const;

export type ContactInput = {
  name: string;
  email: string;
  message: string;
};

type ValidationResult =
  { ok: true; data: ContactInput } | { ok: false; error: string };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function readString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

export function validateContactInput(input: unknown): ValidationResult {
  if (typeof input !== 'object' || input === null) {
    return { ok: false, error: 'Requête invalide.' };
  }

  const record = input as Record<string, unknown>;
  const name = readString(record.name);
  const email = readString(record.email);
  const message = readString(record.message);

  if (!name || !email || !message) {
    return { ok: false, error: 'Tous les champs sont obligatoires.' };
  }
  if (
    name.length > CONTACT_LIMITS.name ||
    email.length > CONTACT_LIMITS.email ||
    message.length > CONTACT_LIMITS.message
  ) {
    return { ok: false, error: 'Un des champs est trop long.' };
  }
  if (!EMAIL_PATTERN.test(email)) {
    return { ok: false, error: 'Adresse email invalide.' };
  }

  return { ok: true, data: { name, email, message } };
}
