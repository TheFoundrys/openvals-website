import { createHash, timingSafeEqual } from "node:crypto";

const digest = (text: string) => createHash("sha256").update(text).digest();

/**
 * Is `given` the secret kept in the settings? Always false while the secret isn't
 * set, so forgetting to set one closes an address instead of opening it to anyone.
 */
export function isSecret(given: string | null | undefined, expected: string | undefined): boolean {
  const secret = expected?.trim();
  return Boolean(given && secret) && timingSafeEqual(digest(given!), digest(secret!));
}

/** The token in "Authorization: Bearer <token>" */
export const bearer = (request: Request) => request.headers.get("authorization")?.match(/^Bearer\s+(\S+)\s*$/i)?.[1];
