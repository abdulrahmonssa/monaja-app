import "server-only";

import { asc, eq } from "drizzle-orm";
import { getDb } from "@/server/db";
import { occasions } from "@/server/db/schema";

export async function listOccasions() {
  return getDb().select().from(occasions).orderBy(asc(occasions.name));
}

export async function getOccasionBySlug(slug: string) {
  const rows = await getDb().select().from(occasions).where(eq(occasions.slug, slug)).limit(1);
  return rows[0] ?? null;
}
