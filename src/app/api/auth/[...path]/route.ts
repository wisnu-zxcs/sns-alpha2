import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth/server";
import { isBlockedAuthPath } from "@/lib/auth/owner-check";

const handlers = auth.handler();

type RouteContext = { params: Promise<{ path: string[] }> };

type Method = "GET" | "POST" | "PUT" | "DELETE" | "PATCH";

/**
 * Proxy to Neon Auth, minus registration and alternative sign-in routes.
 * SNS is a private single-owner application (specification section 8.8).
 */
function guarded(method: Method) {
  return async (request: NextRequest, context: RouteContext) => {
    const { path } = await context.params;
    if (isBlockedAuthPath(path)) {
      return Response.json(
        { error: "Not available. SNS is a private single-owner application." },
        { status: 403 },
      );
    }
    return handlers[method](request, context);
  };
}

export const GET = guarded("GET");
export const POST = guarded("POST");
export const PUT = guarded("PUT");
export const DELETE = guarded("DELETE");
export const PATCH = guarded("PATCH");
