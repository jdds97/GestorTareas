/** What the web reads from an access token. The API is the one that checks the signature. */
interface Claims {
  exp: number;
  username: string;
}

const MARGIN = 30;

export function readToken(token: string | undefined): Claims | null {
  try {
    return JSON.parse(Buffer.from(token!.split('.')[1], 'base64url').toString());
  } catch {
    return null;
  }
}

/** A token with only a few seconds left counts as expired: it could end on its way to the API. */
export function isAlive(token: string | undefined, now = Date.now()): boolean {
  const claims = readToken(token);
  return claims !== null && claims.exp - MARGIN > now / 1000;
}
