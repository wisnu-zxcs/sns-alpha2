/** Pure helpers for the single-owner rule (unit-tested, no I/O). */

export function isOwnerEmail(
  candidate: string | null | undefined,
  ownerEmail: string | null | undefined,
): boolean {
  if (!candidate || !ownerEmail) return false;
  return candidate.trim().toLowerCase() === ownerEmail.trim().toLowerCase();
}

/**
 * SNS is a private single-owner app, so registration and alternative
 * sign-in routes are refused at the application boundary, in addition to
 * being disabled in Neon Auth itself (defense in depth).
 *
 * `path` is the catch-all segment list after /api/auth/.
 */
export function isBlockedAuthPath(path: readonly string[]): boolean {
  const [first, second] = path;
  if (first === "sign-up") return true;
  if (first === "callback" || first === "link-social") return true;
  if (first === "organization" || first === "admin") return true;
  if (first === "sign-in") {
    // Only email + password sign-in is part of SNS.
    return second !== "email";
  }
  return false;
}
