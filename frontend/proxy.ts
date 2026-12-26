import { NextRequest, NextResponse } from 'next/server';
import { api } from '@/lib/api';
import { ACCESS, COOKIE, REFRESH } from '@/lib/cookies';
import { isAlive } from '@/lib/token';

/**
 * Runs before every page with tasks. If the access token is about to expire, it asks
 * for a new one, so the page, the action and the browser all get the same one.
 */
export async function proxy(request: NextRequest): Promise<NextResponse> {
  if (isAlive(request.cookies.get(ACCESS)?.value)) return NextResponse.next();

  const refresh = request.cookies.get(REFRESH)?.value;
  const renewed = refresh
    ? await api<{ access: string }>('auth/token/refresh/', { method: 'POST', body: { refresh } })
    : null;

  if (!renewed?.ok) {
    const response = NextResponse.redirect(new URL('/login', request.url));
    response.cookies.delete(ACCESS);
    response.cookies.delete(REFRESH);
    return response;
  }

  request.cookies.set(ACCESS, renewed.data.access);
  const response = NextResponse.next({ request: { headers: request.headers } });
  response.cookies.set(ACCESS, renewed.data.access, COOKIE);
  return response;
}

export const config = { matcher: ['/tasks/:path*'] };
