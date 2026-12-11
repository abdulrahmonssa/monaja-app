import { filterLocalDuas, getLocalDuaBySlug, localCategories, localDuas, localOccasions } from "@/lib/data/local-content";

export const sampleCategories = localCategories;
export const sampleOccasions = localOccasions;
export const sampleDuas = localDuas;

export function getCategoryBySlug(slug: string) {
  return sampleCategories.find((category) => category.slug === slug);
}

export function getOccasionBySlug(slug: string) {
  return sampleOccasions.find((occasion) => occasion.slug === slug);
}

export function getDuaById(id: string) {
  return sampleDuas.find((dua) => dua.id === id || dua.slug === id);
}

export function getDuasForCategory(slug: string) {
  return filterLocalDuas({ category: slug, pageSize: 100 }).items;
}

export function getDuasForOccasion(slug: string) {
  return filterLocalDuas({ occasion: slug, pageSize: 100 }).items;
}

export { getLocalDuaBySlug };
