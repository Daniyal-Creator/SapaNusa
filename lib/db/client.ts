import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { readEnv } from "@/lib/env";
import * as schema from "./schema";

const globalForDatabase = globalThis as typeof globalThis & {
  sapanusaSql?: postgres.Sql;
};

// Transaction pooler Supabase tidak mendukung prepared statement.
// Disimpan di globalThis agar mode dev tidak membuka koneksi baru setiap modul dimuat ulang.
const sql = (globalForDatabase.sapanusaSql ??= postgres(
  readEnv("DATABASE_URL"),
  { prepare: false },
));

export const db = drizzle(sql, { schema, casing: "snake_case" });
