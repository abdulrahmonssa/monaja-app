import { config } from "dotenv";

import { inArray, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { baseCategories, baseOccasions } from "@/lib/data/taxonomies";
import { importedDuas, validateImportedDuas } from "@/lib/import/open-azkar";
import { categories, duaCategories, duaOccasions, duas, occasions } from "@/server/db/schema";

config({ path: [".env.local", ".env"] });

function keyFor(duaId: string, taxonomyId: string) {
  return `${duaId}:${taxonomyId}`;
}

async function main() {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("DATABASE_URL is required to seed the database.");
  }

  const validationErrors = validateImportedDuas();
  if (validationErrors.length) {
    throw new Error(`open-azkar validation failed:\n${validationErrors.join("\n")}`);
  }

  const client = postgres(connectionString, { prepare: false, max: 1 });
  const db = drizzle(client);

  try {
    const result = await db.transaction(async (tx) => {
      await tx.insert(categories).values(baseCategories.map(({ id, ...category }) => { void id; return category; })).onConflictDoUpdate({
        target: categories.slug,
        set: {
          name: sql`excluded."name"`,
          description: sql`excluded."description"`,
          icon: sql`excluded."icon"`,
        },
      });
      await tx.insert(occasions).values(baseOccasions.map(({ id, ...occasion }) => { void id; return occasion; })).onConflictDoUpdate({
        target: occasions.slug,
        set: {
          name: sql`excluded."name"`,
          description: sql`excluded."description"`,
          startDate: sql`excluded."start_date"`,
          endDate: sql`excluded."end_date"`,
        },
      });

      const currentExternalIds = new Set(importedDuas.map((entry) => entry.externalId));
      const storedImportedRows = await tx
        .select({ externalId: duas.externalId })
        .from(duas)
        .where(sql`${duas.externalId} is not null`);
      const staleExternalIds = storedImportedRows
        .map((entry) => entry.externalId)
        .filter((externalId): externalId is string => typeof externalId === "string" && !currentExternalIds.has(externalId));

      if (staleExternalIds.length) {
        await tx.delete(duas).where(inArray(duas.externalId, staleExternalIds));
      }

      const duaValues = importedDuas.map((entry) => ({
        text: entry.text,
        slug: entry.slug,
        externalId: entry.externalId,
        repeatCount: entry.repeatCount,
        type: entry.type,
        source: entry.source,
        sourceReference: entry.sourceReference,
        verificationStatus: entry.verificationStatus,
        hadithGrade: entry.hadithGrade,
        gradingAuthority: entry.gradingAuthority,
        editorialNotes: entry.editorialNotes,
        published: entry.published,
        featured: entry.featured,
      }));

      await tx.insert(duas).values(duaValues).onConflictDoUpdate({
        target: duas.externalId,
        set: {
          text: sql`excluded."text"`,
          slug: sql`excluded."slug"`,
          repeatCount: sql`excluded."repeat_count"`,
          type: sql`excluded."type"`,
          source: sql`excluded."source"`,
          sourceReference: sql`excluded."source_reference"`,
          verificationStatus: sql`excluded."verification_status"`,
          hadithGrade: sql`excluded."hadith_grade"`,
          gradingAuthority: sql`excluded."grading_authority"`,
          editorialNotes: sql`excluded."editorial_notes"`,
          published: sql`excluded."published"`,
          featured: sql`excluded."featured"`,
          updatedAt: new Date(),
        },
      });

      const externalIds = importedDuas.map((entry) => entry.externalId);
      const storedDuas = await tx
        .select({ id: duas.id, externalId: duas.externalId, slug: duas.slug })
        .from(duas)
        .where(inArray(duas.externalId, externalIds));
      const storedCategories = await tx.select().from(categories);
      const storedOccasions = await tx.select().from(occasions);

      const duaIdByExternalId = new Map(storedDuas.map((entry) => [entry.externalId, entry.id]));
      const categoryIdBySlug = new Map(storedCategories.map((entry) => [entry.slug, entry.id]));
      const occasionIdBySlug = new Map(storedOccasions.map((entry) => [entry.slug, entry.id]));
      const duaIds = storedDuas.map((entry) => entry.id);

      if (duaIds.length) {
        await tx.delete(duaCategories).where(inArray(duaCategories.duaId, duaIds));
        await tx.delete(duaOccasions).where(inArray(duaOccasions.duaId, duaIds));
      }

      const categoryRelations = new Map<string, { duaId: string; categoryId: string }>();
      const occasionRelations = new Map<string, { duaId: string; occasionId: string }>();

      for (const entry of importedDuas) {
        const duaId = duaIdByExternalId.get(entry.externalId);
        if (!duaId) continue;

        for (const slug of entry.categorySlugs) {
          const categoryId = categoryIdBySlug.get(slug);
          if (categoryId) {
            categoryRelations.set(keyFor(duaId, categoryId), { duaId, categoryId });
          }
        }

        for (const slug of entry.occasionSlugs) {
          const occasionId = occasionIdBySlug.get(slug);
          if (occasionId) {
            occasionRelations.set(keyFor(duaId, occasionId), { duaId, occasionId });
          }
        }
      }

      if (categoryRelations.size) {
        await tx.insert(duaCategories).values(Array.from(categoryRelations.values())).onConflictDoNothing();
      }

      if (occasionRelations.size) {
        await tx.insert(duaOccasions).values(Array.from(occasionRelations.values())).onConflictDoNothing();
      }

      return {
        duas: storedDuas.length,
        categories: storedCategories.length,
        occasions: storedOccasions.length,
        categoryRelations: categoryRelations.size,
        occasionRelations: occasionRelations.size,
        staleImportedDuasDeleted: staleExternalIds.length,
      };
    });

    console.log("open-azkar import completed successfully.", result);
  } finally {
    await client.end();
  }
}


main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
