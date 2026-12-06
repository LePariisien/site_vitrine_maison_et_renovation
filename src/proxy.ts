import { NextResponse, type NextRequest } from 'next/server';
import { decryptSession, SESSION_COOKIE } from '@/lib/auth/token';

// Contrôle optimiste (cookie seulement, aucun accès base) : la vérification
// réelle se fait dans le DAL (src/lib/auth/dal.ts) au plus près des données.
export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === '/admin/login') {
    return NextResponse.next();
  }

  const session = await decryptSession(
    request.cookies.get(SESSION_COOKIE)?.value,
  );
  if (!session) {
    return NextResponse.redirect(new URL('/admin/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
