import { auth } from "@/lib/auth/server";

/**
 * Redirects signed-out visitors to the sign-in page.
 * This is a convenience layer only: every private page, action, and handler
 * also calls requireOwner() on the server (see src/lib/auth/owner.ts).
 */
export default auth.middleware({
  loginUrl: "/auth/sign-in",
  publicRoutes: [],
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
