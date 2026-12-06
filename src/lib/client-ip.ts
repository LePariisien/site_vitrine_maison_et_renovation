// Première adresse de x-forwarded-for : fiable seulement derrière un proxy de
// confiance (Vercel, nginx...), sinon le client peut la falsifier.
export function getClientIp(headers: Headers): string {
  const forwardedFor = headers.get('x-forwarded-for');
  return forwardedFor?.split(',')[0]?.trim() || 'unknown';
}
