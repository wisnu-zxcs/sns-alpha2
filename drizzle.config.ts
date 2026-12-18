import { defineConfig } from "drizzle-kit";

// Migrations use the direct (unpooled) connection when available.
// `drizzle-kit generate` works offline and does not need credentials.
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema/index.ts",
  out: "./src/db/migrations",
  dbCredentials: {
    url: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL ?? "",
  },
});
