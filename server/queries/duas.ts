import "server-only";

import { and, desc, eq, ilike } from "drizzle-orm";
import { getDb } from "@/server/db";
import { duas } from "@/server/db/schema";

interface ListPublishedDuasOptions {
  limit?: number;
  offset?: number;
  query?: string;
}

export async function listPublishedDuas({ limit = 20, offset = 0, query }: ListPublishedDuasOptions = {}) {
  const conditions = [eq(duas.published, true)];

  if (query?.trim()) {
    conditions.push(ilike(duas.text, `%${query.trim()}%`));
  }

  return getDb().query.duas.findMany({
    where: and(...conditions),
    orderBy: desc(duas.createdAt),
    limit,
    offset,
    with: {
      duaCategories: {
        with: { category: true },
      },
      duaOccasions: {
        with: { occasion: true },
      },
    },
  });
}

export async function getPublishedDuaById(id: string) {
  return getDb().query.duas.findFirst({
    where: and(eq(duas.id, id), eq(duas.published, true)),
    with: {
      duaCategories: {
        with: { category: true },
      },
      duaOccasions: {
        with: { occasion: true },
      },
    },
  });
}

export async function getFeaturedDua() {
  return getDb().query.duas.findFirst({
    where: and(eq(duas.published, true), eq(duas.featured, true)),
    orderBy: desc(duas.updatedAt),
    with: {
      duaCategories: {
        with: { category: true },
      },
      duaOccasions: {
        with: { occasion: true },
      },
    },
  });
}
