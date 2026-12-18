import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { databaseUrl } from "@/lib/env";
import * as schema from "./schema";

function create() {
  return drizzle(neon(databaseUrl()), { schema });
}

let instance: ReturnType<typeof create> | undefined;

/**
 * Lazily created Drizzle client over Neon's HTTP driver.
 * HTTP is a good fit for short, stateless server requests. Operations that
 * need interactive transactions should use a pooled WebSocket driver instead.
 */
export function getDb() {
  instance ??= create();
  return instance;
}
