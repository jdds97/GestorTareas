export const ACCESS = 'access';
export const REFRESH = 'refresh';

/** JavaScript in the browser can't read them. Behind HTTPS, set COOKIE_SECURE=true. */
export const COOKIE = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.COOKIE_SECURE === 'true',
  path: '/',
  maxAge: 7 * 24 * 60 * 60,
} as const;
