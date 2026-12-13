import "server-only";

import { and, asc, count, desc, eq, sql } from "drizzle-orm";
import type { DuaType, VerificationStatus } from "@/lib/types";
import { getDb } from "@/server/db";
import { categories, duaCategories, duaOccasions, duas, occasions } from "@/server/db/schema";

const duaTypes = new Set<DuaType>(["quran", "sunnah", "general"]);
const verificationStatuses = new Set<VerificationStatus>(["unverified", "verified", "derived", "weak", "unestablished", "not_dua", "duplicate"]);

interface AdminDuaFilters {
  query?: string;
  type?: string;
  status?: string;
  published?: string;
  page?: number;
  pageSize?: number;
}

function emptyDuaPage(page: number, pageSize: number) {
  return { items: [] as Awaited<ReturnType<typeof getAdminDuaRows>>, total: 0, page, pageSize, totalPages: 1 };
}

async function getAdminDuaRows(where: ReturnType<typeof eq> | ReturnType<typeof and> | undefined, page: number, pageSize: number) {
  return getDb().query.duas.findMany({
    where,
    orderBy: desc(duas.updatedAt),
    limit: pageSize,
    offset: (page - 1) * pageSize,
    with: {
      duaCategories: { with: { category: true } },
      duaOccasions: { with: { occasion: true } },
    },
  });
}

export async function listAdminDuas({ query = "", type = "", status = "", published = "", page = 1, pageSize = 20 }: AdminDuaFilters = {}) {
  const db = getDb();
  const conditions = [];

  if (query.trim()) {
    const searchTerm = `%${query.trim()}%`;
    conditions.push(sql`(${duas.text} ILIKE ${searchTerm} OR ${duas.slug} ILIKE ${searchTerm} OR ${duas.source} ILIKE ${searchTerm} OR ${duas.sourceReference} ILIKE ${searchTerm})`);
  }

  if (duaTypes.has(type as DuaType)) {
    conditions.push(eq(duas.type, type as DuaType));
  }

  if (verificationStatuses.has(status as VerificationStatus)) {
    conditions.push(eq(duas.verificationStatus, status as VerificationStatus));
  }

  if (published === "true" || published === "false") {
    conditions.push(eq(duas.published, published === "true"));
  }

  const where = conditions.length ? and(...conditions) : undefined;
  const [totalRow] = await db.select({ value: count() }).from(duas).where(where);
  const total = totalRow?.value ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);

  if (!total) {
    return emptyDuaPage(safePage, pageSize);
  }

  const rows = await getAdminDuaRows(where, safePage, pageSize);
  return { items: rows, total, page: safePage, pageSize, totalPages };
}

export async function getAdminDuaById(id: string) {
  return getDb().query.duas.findFirst({
    where: eq(duas.id, id),
    with: {
      duaCategories: { with: { category: true } },
      duaOccasions: { with: { occasion: true } },
    },
  });
}

export async function listAdminTaxonomyOptions() {
  const db = getDb();
  const [categoryRows, occasionRows] = await Promise.all([
    db.select({ id: categories.id, name: categories.name, slug: categories.slug }).from(categories).orderBy(asc(categories.name)),
    db.select({ id: occasions.id, name: occasions.name, slug: occasions.slug }).from(occasions).orderBy(asc(occasions.name)),
  ]);

  return { categories: categoryRows, occasions: occasionRows };
}

export async function listAdminCategories() {
  return getDb()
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
    .leftJoin(duas, eq(duas.id, duaCategories.duaId))
    .groupBy(categories.id)
    .orderBy(asc(categories.name));
}

export async function listAdminOccasions() {
  return getDb()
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
    .leftJoin(duas, eq(duas.id, duaOccasions.duaId))
    .groupBy(occasions.id)
    .orderBy(asc(occasions.name));
}

export async function getAdminCategoryById(id: string) {
  const [row] = await getDb().select().from(categories).where(eq(categories.id, id)).limit(1);
  return row ?? null;
}

export async function getAdminOccasionById(id: string) {
  const [row] = await getDb().select().from(occasions).where(eq(occasions.id, id)).limit(1);
  return row ?? null;
}
