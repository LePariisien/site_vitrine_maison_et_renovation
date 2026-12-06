import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Une URL est externe si elle est absolue (http:// ou https://).
 * Les chemins relatifs, racine (/), ancres (#) ou protocole-relatifs (//)
 * sont considérés internes et doivent être gérés par next/link.
 */
export function isExternalUrl(url: string): boolean {
  return /^https?:\/\//i.test(url);
}
