import "server-only";

import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "@/server/db/schema";

export type Database = PostgresJsDatabase<typeof schema>;

const globalForDb = globalThis as unknown as {
  doaaDbClient?: postgres.Sql;
  doaaDb?: Database;
};

export function getDb(): Database {
  if (globalForDb.doaaDb) {
    return globalForDb.doaaDb;
  }

  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured. Copy .env.example to .env.local and provide a PostgreSQL connection string.");
  }

  globalForDb.doaaDbClient ??= postgres(connectionString, {
    prepare: false,
    max: 5,
  });
  globalForDb.doaaDb = drizzle(globalForDb.doaaDbClient, { schema });

  return globalForDb.doaaDb;
}
