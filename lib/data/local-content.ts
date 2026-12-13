import { baseCategories, baseOccasions } from "@/lib/data/taxonomies";
import { importedDuas, normalizeArabicForMatch } from "@/lib/import/open-azkar";
import type { CategorySummary, DuaListResult, DuaSummary, DuaType, OccasionSummary, TaxonomyReference } from "@/lib/types";

function toTaxonomyReference(entry: Omit<CategorySummary, "duaCount"> | Omit<OccasionSummary, "duaCount">): TaxonomyReference {
  return {
    id: entry.id,
    name: entry.name,
    slug: entry.slug,
    description: entry.description,
  };
}

function countDuasForCategory(slug: string) {
  return importedDuas.filter((dua) => dua.published && dua.categorySlugs.includes(slug)).length;
}

function countDuasForOccasion(slug: string) {
  return importedDuas.filter((dua) => dua.published && dua.occasionSlugs.includes(slug)).length;
}

export const localCategories: CategorySummary[] = baseCategories.map((category) => ({
  ...category,
  duaCount: countDuasForCategory(category.slug),
}));

export const localOccasions: OccasionSummary[] = baseOccasions.map((occasion) => ({
  ...occasion,
  duaCount: countDuasForOccasion(occasion.slug),
}));

const categoryBySlug = new Map(baseCategories.map((category) => [category.slug, category]));
const occasionBySlug = new Map(baseOccasions.map((occasion) => [occasion.slug, occasion]));

function resolveCategory(slug: string): TaxonomyReference {
  const category = categoryBySlug.get(slug);
  if (!category) {
    throw new Error(`Unknown imported category slug: ${slug}`);
  }
  return toTaxonomyReference(category);
}

function resolveOccasion(slug: string): TaxonomyReference {
  const occasion = occasionBySlug.get(slug);
  if (!occasion) {
    throw new Error(`Unknown imported occasion slug: ${slug}`);
  }
  return toTaxonomyReference(occasion);
}

export const localDuas: DuaSummary[] = importedDuas.map((entry) => ({
  id: entry.externalId,
  slug: entry.slug,
  text: entry.text,
  type: entry.type,
  source: entry.source,
  sourceReference: entry.sourceReference,
  verificationStatus: entry.verificationStatus,
  hadithGrade: entry.hadithGrade,
  gradingAuthority: entry.gradingAuthority,
  editorialNotes: entry.editorialNotes,
  published: entry.published,
  featured: entry.featured,
  repeatCount: entry.repeatCount,
  categories: entry.categorySlugs.map(resolveCategory),
  occasions: entry.occasionSlugs.map(resolveOccasion),
  createdAt: entry.createdAt,
}));

export function getLocalDuaBySlug(slug: string) {
  return localDuas.find((dua) => dua.slug === slug && dua.published) ?? null;
}

interface FilterLocalDuasOptions {
  query?: string;
  category?: string;
  occasion?: string;
  type?: string;
  page?: number;
  pageSize?: number;
}

export function filterLocalDuas({
  query = "",
  category = "",
  occasion = "",
  type = "",
  page = 1,
  pageSize = 12,
}: FilterLocalDuasOptions = {}): DuaListResult {
  const normalizedQuery = normalizeArabicForMatch(query);

  const filtered = localDuas.filter((dua) => {
    const matchesQuery =
      !normalizedQuery ||
      normalizeArabicForMatch(`${dua.text} ${dua.source ?? ""} ${dua.categories.map((item) => item.name).join(" ")} ${dua.occasions.map((item) => item.name).join(" ")}`).includes(normalizedQuery);
    const matchesCategory = !category || dua.categories.some((item) => item.slug === category);
    const matchesOccasion = !occasion || dua.occasions.some((item) => item.slug === occasion);
    const matchesType = !type || dua.type === (type as DuaType);

    return dua.published && matchesQuery && matchesCategory && matchesOccasion && matchesType;
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;

  return {
    items: filtered.slice(start, start + pageSize),
    total,
    page: safePage,
    pageSize,
    totalPages,
  };
}
