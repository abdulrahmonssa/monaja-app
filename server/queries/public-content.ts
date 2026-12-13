import "server-only";

import { and, asc, count, desc, eq, inArray, sql } from "drizzle-orm";
import { filterLocalDuas, getLocalDuaBySlug, localCategories, localDuas, localOccasions } from "@/lib/data/local-content";
import type { CategorySummary, DuaListResult, DuaSummary, DuaType, OccasionSummary } from "@/lib/types";
import { getDb } from "@/server/db";
import { categories, duaCategories, duaOccasions, duas, occasions } from "@/server/db/schema";

const duaTypes = new Set<DuaType>(["quran", "sunnah", "general"]);

function hasDatabase() {
  return Boolean(process.env.DATABASE_URL);
}

function emptyResult(page: number, pageSize: number): DuaListResult {
  return { items: [], total: 0, page, pageSize, totalPages: 1 };
}

interface PublicDuaFilters {
  query?: string;
  category?: string;
  occasion?: string;
  type?: string;
  page?: number;
  pageSize?: number;
}

type DuaWithRelations = typeof duas.$inferSelect & {
  duaCategories: Array<{ category: typeof categories.$inferSelect }>;
  duaOccasions: Array<{ occasion: typeof occasions.$inferSelect }>;
};

function mapDua(row: DuaWithRelations): DuaSummary {
  return {
    id: row.id,
    slug: row.slug,
    text: row.text,
    type: row.type,
    source: row.source,
    sourceReference: row.sourceReference,
    verificationStatus: row.verificationStatus,
    hadithGrade: row.hadithGrade,
    gradingAuthority: row.gradingAuthority,
    editorialNotes: row.editorialNotes,
    published: row.published,
    featured: row.featured,
    repeatCount: row.repeatCount,
    categories: row.duaCategories.map((entry) => ({
      id: entry.category.id,
      name: entry.category.name,
      slug: entry.category.slug,
      description: entry.category.description,
    })),
    occasions: row.duaOccasions.map((entry) => ({
      id: entry.occasion.id,
      name: entry.occasion.name,
      slug: entry.occasion.slug,
      description: entry.occasion.description,
    })),
    createdAt: row.createdAt.toISOString(),
  };
}

async function categoryDuaIds(slug: string) {
  const db = getDb();
  const [category] = await db.select({ id: categories.id }).from(categories).where(eq(categories.slug, slug)).limit(1);
  if (!category) return [];
  const rows = await db.select({ duaId: duaCategories.duaId }).from(duaCategories).where(eq(duaCategories.categoryId, category.id));
  return rows.map((row) => row.duaId);
}

async function occasionDuaIds(slug: string) {
  const db = getDb();
  const [occasion] = await db.select({ id: occasions.id }).from(occasions).where(eq(occasions.slug, slug)).limit(1);
  if (!occasion) return [];
  const rows = await db.select({ duaId: duaOccasions.duaId }).from(duaOccasions).where(eq(duaOccasions.occasionId, occasion.id));
  return rows.map((row) => row.duaId);
}

export async function listPublicCategories(): Promise<CategorySummary[]> {
  if (!hasDatabase()) return localCategories;

  const rows = await getDb()
    .select({
      id: categories.id,
      name: categories.name,
      slug: categories.slug,
      description: categories.description,
      icon: categories.icon,
      duaCount: count(duas.id),
    })
    .from(categories)
    .leftJoin(duaCategories, eq(duaCategories.categoryId, categories.id))
    .leftJoin(duas, and(eq(duas.id, duaCategories.duaId), eq(duas.published, true)))
    .groupBy(categories.id)
    .orderBy(asc(categories.name));

  return rows.map((row) => ({ ...row, duaCount: row.duaCount }));
}

export async function listPublicOccasions(): Promise<OccasionSummary[]> {
  if (!hasDatabase()) return localOccasions;

  const rows = await getDb()
    .select({
      id: occasions.id,
      name: occasions.name,
      slug: occasions.slug,
      description: occasions.description,
      startDate: occasions.startDate,
      endDate: occasions.endDate,
      duaCount: count(duas.id),
    })
    .from(occasions)
    .leftJoin(duaOccasions, eq(duaOccasions.occasionId, occasions.id))
    .leftJoin(duas, and(eq(duas.id, duaOccasions.duaId), eq(duas.published, true)))
    .groupBy(occasions.id)
    .orderBy(asc(occasions.name));

  return rows.map((row) => ({ ...row, duaCount: row.duaCount }));
}

export async function getPublicCategory(slug: string) {
  const items = await listPublicCategories();
  return items.find((category) => category.slug === slug) ?? null;
}

export async function getPublicOccasion(slug: string) {
  const items = await listPublicOccasions();
  return items.find((occasion) => occasion.slug === slug) ?? null;
}

export async function listPublicDuas({
  query = "",
  category = "",
  occasion = "",
  type = "",
  page = 1,
  pageSize = 12,
}: PublicDuaFilters = {}): Promise<DuaListResult> {
  if (!hasDatabase()) {
    return filterLocalDuas({ query, category, occasion, type, page, pageSize });
  }

  const db = getDb();
  const conditions = [eq(duas.published, true)];

  if (query.trim()) {
    const searchTerm = query.trim();
    conditions.push(sql`(
      ${duas.text} ILIKE ${`%${searchTerm}%`}
      OR ${duas.source} ILIKE ${`%${searchTerm}%`}
      OR ${duas.text} % ${searchTerm}
      OR EXISTS (
        SELECT 1 FROM "dua_categories" AS dc
        INNER JOIN "categories" AS c ON c."id" = dc."category_id"
        WHERE dc."dua_id" = ${duas.id} AND c."name" ILIKE ${`%${searchTerm}%`}
      )
      OR EXISTS (
        SELECT 1 FROM "dua_occasions" AS dx
        INNER JOIN "occasions" AS o ON o."id" = dx."occasion_id"
        WHERE dx."dua_id" = ${duas.id} AND o."name" ILIKE ${`%${searchTerm}%`}
      )
    )`);
  }

  if (duaTypes.has(type as DuaType)) {
    conditions.push(eq(duas.type, type as DuaType));
  }

  if (category) {
    const ids = await categoryDuaIds(category);
    if (!ids.length) return emptyResult(1, pageSize);
    conditions.push(inArray(duas.id, ids));
  }

  if (occasion) {
    const ids = await occasionDuaIds(occasion);
    if (!ids.length) return emptyResult(1, pageSize);
    conditions.push(inArray(duas.id, ids));
  }

  const where = and(...conditions);
  const [totalRow] = await db.select({ value: count() }).from(duas).where(where);
  const total = totalRow?.value ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);

  if (!total) {
    return emptyResult(safePage, pageSize);
  }

  const rows = await db.query.duas.findMany({
    where,
    orderBy: desc(duas.createdAt),
    limit: pageSize,
    offset: (safePage - 1) * pageSize,
    with: {
      duaCategories: { with: { category: true } },
      duaOccasions: { with: { occasion: true } },
    },
  });

  return {
    items: rows.map(mapDua),
    total,
    page: safePage,
    pageSize,
    totalPages,
  };
}

export async function getPublicDuaBySlug(slug: string) {
  if (!hasDatabase()) {
    return getLocalDuaBySlug(slug);
  }

  const row = await getDb().query.duas.findFirst({
    where: and(eq(duas.slug, slug), eq(duas.published, true)),
    with: {
      duaCategories: { with: { category: true } },
      duaOccasions: { with: { occasion: true } },
    },
  });

  return row ? mapDua(row) : null;
}

export async function getRandomPublicDua() {
  if (!hasDatabase()) {
    const publishedDuas = localDuas.filter((dua) => dua.published);
    if (!publishedDuas.length) return null;
    return publishedDuas[Math.floor(Math.random() * publishedDuas.length)] ?? null;
  }

  const db = getDb();
  const [randomDua] = await db
    .select({ id: duas.id })
    .from(duas)
    .where(eq(duas.published, true))
    .orderBy(sql`random()`)
    .limit(1);

  if (!randomDua) return null;

  const row = await db.query.duas.findFirst({
    where: eq(duas.id, randomDua.id),
    with: {
      duaCategories: { with: { category: true } },
      duaOccasions: { with: { occasion: true } },
    },
  });

  return row ? mapDua(row) : null;
}

export async function getSimilarPublicDuas(dua: DuaSummary, limit = 2) {
  const category = dua.categories[0]?.slug;
  if (!category) return [];

  const result = await listPublicDuas({ category, page: 1, pageSize: limit + 1 });
  return result.items.filter((item) => item.slug !== dua.slug).slice(0, limit);
}
