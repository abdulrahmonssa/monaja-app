import { config } from "dotenv";
import postgres from "postgres";
import { importedDuas } from "@/lib/import/open-azkar";

config({ path: [".env.local", ".env"] });

interface DuaRow {
  externalId: string | null;
  slug: string;
  type: string;
  published: boolean;
  verificationStatus: string;
  sourceReference: string | null;
  hadithGrade: string | null;
  gradingAuthority: string | null;
}

async function main() {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("DATABASE_URL is required to verify database content.");
  }

  const sql = postgres(connectionString, { prepare: false, max: 1 });

  try {
    const [stats] = await sql<Array<Record<string, number>>>`
      SELECT
        count(*)::int AS total,
        count(*) FILTER (WHERE published)::int AS published,
        count(*) FILTER (WHERE verification_status = 'verified')::int AS verified,
        count(*) FILTER (WHERE verification_status = 'derived')::int AS derived,
        count(*) FILTER (WHERE verification_status = 'weak')::int AS weak,
        count(*) FILTER (WHERE verification_status = 'unestablished')::int AS unestablished,
        count(*) FILTER (WHERE verification_status = 'not_dua')::int AS not_dua,
        count(*) FILTER (WHERE verification_status = 'duplicate')::int AS duplicate
      FROM duas
    `;
    const [relations] = await sql<Array<{ categoryRelations: number; occasionRelations: number }>>`
      SELECT
        (SELECT count(*)::int FROM dua_categories) AS "categoryRelations",
        (SELECT count(*)::int FROM dua_occasions) AS "occasionRelations"
    `;
    const rows = await sql<DuaRow[]>`
      SELECT
        external_id AS "externalId",
        slug,
        type,
        published,
        verification_status AS "verificationStatus",
        source_reference AS "sourceReference",
        hadith_grade AS "hadithGrade",
        grading_authority AS "gradingAuthority"
      FROM duas
    `;
    const publishedByOccasion = await sql<Array<{ slug: string; count: number }>>`
      SELECT o.slug, count(d.id)::int AS count
      FROM occasions o
      LEFT JOIN dua_occasions dx ON dx.occasion_id = o.id
      LEFT JOIN duas d ON d.id = dx.dua_id AND d.published
      GROUP BY o.slug
      ORDER BY o.slug
    `;

    const databaseExternalIds = new Set(rows.map((row) => row.externalId).filter(Boolean));
    const missingImportedEntries = importedDuas.filter((entry) => !databaseExternalIds.has(entry.externalId)).map((entry) => entry.externalId);
    const metadataIssues = rows
      .filter((row) => row.published && row.type === "sunnah" && (!row.sourceReference || !row.hadithGrade || !row.gradingAuthority))
      .map((row) => row.slug);
    const unverifiedPublished = rows
      .filter((row) => row.published && !["verified", "derived"].includes(row.verificationStatus))
      .map((row) => row.slug);

    console.log("Database content verification", {
      stats,
      relations,
      publishedByOccasion,
      missingImportedEntries,
      metadataIssues,
      unverifiedPublished,
    });

    if (missingImportedEntries.length || metadataIssues.length || unverifiedPublished.length) {
      process.exitCode = 1;
    }
  } finally {
    await sql.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
