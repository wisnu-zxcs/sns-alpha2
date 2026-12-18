import { cache } from "react";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { ownerProfile, type OwnerProfile } from "@/db/schema";
import { ownerEmail } from "@/lib/env";
import { isOwnerEmail } from "./owner-check";
import { auth } from "./server";

type SessionUser = { id: string; email: string; name?: string | null };

/**
 * Returns the owner's profile, creating it on first sign-in.
 * If a profile already exists for a different auth user, access is denied:
 * the database allows only one owner row.
 */
async function ensureOwnerProfile(
  user: SessionUser,
): Promise<OwnerProfile | null> {
  const db = getDb();
  const existing = await db.select().from(ownerProfile).limit(1);
  if (existing[0]) {
    return existing[0].authUserId === user.id ? existing[0] : null;
  }
  const inserted = await db
    .insert(ownerProfile)
    .values({
      authUserId: user.id,
      email: user.email,
      displayName: user.name ?? null,
    })
    .onConflictDoNothing()
    .returning();
  if (inserted[0]) return inserted[0];
  // Lost a race with another insert: re-read and compare.
  const again = await db
    .select()
    .from(ownerProfile)
    .where(eq(ownerProfile.authUserId, user.id))
    .limit(1);
  return again[0] ?? null;
}

/**
 * The authenticated owner, or null. Requires BOTH a valid session and an
 * email matching OWNER_EMAIL, then binds to the single owner_profile row.
 * Memoized per request.
 */
export const getOwner = cache(async (): Promise<OwnerProfile | null> => {
  const { data: session } = await auth.getSession();
  const user = session?.user;
  if (!user) return null;
  if (!isOwnerEmail(user.email, ownerEmail())) return null;
  return ensureOwnerProfile({
    id: user.id,
    email: user.email,
    name: user.name,
  });
});

/** Use in every private page, server action, and route handler. */
export async function requireOwner(): Promise<OwnerProfile> {
  const owner = await getOwner();
  if (!owner) redirect("/auth/sign-in?reason=not-owner");
  return owner;
}
