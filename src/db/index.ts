import postgres from "postgres";
import { drizzle, PostgresJsDatabase } from "drizzle-orm/postgres-js";
import * as schema from "./schema";

let cachedDb: PostgresJsDatabase<typeof schema> | null = null;
let cachedClient: ReturnType<typeof postgres> | null = null;

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

/**
 * Returns a lazy Drizzle PostgreSQL instance when DATABASE_URL is configured.
 * Returns null instead of throwing during static builds when DB env vars are absent.
 */
export function getDb(): PostgresJsDatabase<typeof schema> | null {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) return null;

  if (!cachedDb) {
    cachedClient = postgres(url, {
      prepare: false, // Required for Supabase PgBouncer transaction pooler
      max: 5,
    });
    cachedDb = drizzle(cachedClient, { schema });
  }

  return cachedDb;
}

export * from "./schema";
