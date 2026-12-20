/**
 * Lazy server-side environment accessors.
 *
 * These throw a clear error at request time (never at import or build time),
 * so `next build` works without secrets while a misconfigured deployment
 * fails loudly instead of silently granting or denying access.
 */

function required(name: string): string {
  const value = process.env[name];
  if (!value || value.trim() === "") {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export function databaseUrl(): string {
  return required("DATABASE_URL");
}

export function ownerEmail(): string {
  return required("OWNER_EMAIL");
}

/** Secret used to seal game tokens (reuses the existing server-only secret). */
export function sealSecret(): string {
  return required("NEON_AUTH_COOKIE_SECRET");
}
