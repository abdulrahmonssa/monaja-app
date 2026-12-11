import "server-only";

import { count, eq } from "drizzle-orm";
import { getDb } from "@/server/db";
import { categories, duas, occasions } from "@/server/db/schema";

export async function getAdminOverviewCounts() {
  const db = getDb();
  const [totalDuas] = await db.select({ value: count() }).from(duas);
  const [publishedDuas] = await db.select({ value: count() }).from(duas).where(eq(duas.published, true));
  const [draftDuas] = await db.select({ value: count() }).from(duas).where(eq(duas.published, false));
  const [totalCategories] = await db.select({ value: count() }).from(categories);
  const [totalOccasions] = await db.select({ value: count() }).from(occasions);

  return {
    totalDuas: totalDuas?.value ?? 0,
    publishedDuas: publishedDuas?.value ?? 0,
    draftDuas: draftDuas?.value ?? 0,
    totalCategories: totalCategories?.value ?? 0,
    totalOccasions: totalOccasions?.value ?? 0,
  };
}
