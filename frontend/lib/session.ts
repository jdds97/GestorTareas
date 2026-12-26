import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { ACCESS, COOKIE, REFRESH } from './cookies';
import { isAlive, readToken } from './token';

export interface Tokens {
  access: string;
  refresh: string;
}

export async function openSession({ access, refresh }: Tokens): Promise<void> {
  const store = await cookies();
  store.set(ACCESS, access, COOKIE);
  store.set(REFRESH, refresh, COOKIE);
}

export async function closeSession(): Promise<void> {
  const store = await cookies();
  store.delete(ACCESS);
  store.delete(REFRESH);
}

export async function getUsername(): Promise<string | null> {
  const store = await cookies();
  return store.has(REFRESH) ? (readToken(store.get(ACCESS)?.value)?.username ?? null) : null;
}

/** The token for the API. `proxy.ts` has already renewed it if it was about to expire. */
export async function requireToken(): Promise<string> {
  const token = (await cookies()).get(ACCESS)?.value;
  if (!token || !isAlive(token)) redirect('/login');
  return token;
}
