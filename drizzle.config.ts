import { defineConfig } from "drizzle-kit";
import { readEnv } from "./lib/env";

process.loadEnvFile(".env.local");

export default defineConfig({
  dialect: "postgresql",
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  casing: "snake_case",
  // Skema auth dan realtime milik Supabase; drizzle-kit hanya mengelola tabel aplikasi.
  schemaFilter: ["public"],
  dbCredentials: { url: readEnv("DATABASE_MIGRATION_URL") },
});
