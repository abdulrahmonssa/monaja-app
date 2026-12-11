import quranEntries from "@/data/open-azkar/2_quraan_ad3yah.json";
import sunnahEntries from "@/data/open-azkar/3_sunnah_ad3yah.json";
import ruqyahEntries from "@/data/open-azkar/4_ruqiya.json";
import type { DuaType } from "@/lib/types";

interface RawDuaEntry {
  id: string;
  text: string;
  info: string;
}

export interface ImportedDuaEntry {
  externalId: string;
  slug: string;
  text: string;
  type: DuaType;
  source: string | null;
  sourceReference: string | null;
  repeatCount: number;
  published: boolean;
  featured: boolean;
  categorySlugs: string[];
  occasionSlugs: string[];
  sourceFile: string;
  createdAt: string;
}

function cleanText(value: string) {
  return value
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/\u0640/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizeArabicForMatch(value: string) {
  return cleanText(value)
    .replace(/[ً-ٰٟۖ-ۭ]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه");
}

function parseInfo(info: string) {
  const cleaned = cleanText(info);

  if (!cleaned) {
    return { source: null, sourceReference: null };
  }

  const separatorIndex = cleaned.search(/[:：]/);

  if (separatorIndex === -1) {
    return { source: cleaned, sourceReference: null };
  }

  const source = cleaned.slice(0, separatorIndex).trim();
  const sourceReference = cleaned.slice(separatorIndex + 1).trim() || null;

  return { source, sourceReference };
}

function unique(values: string[]) {
  return Array.from(new Set(values));
}

const thematicRules: Array<{ slug: string; keywords: string[] }> = [
  {
    slug: "parents",
    keywords: ["والد", "ابوي", "ابوين", "للمؤمنين"],
  },
  {
    slug: "healing",
    keywords: ["شفاء", "اشف", "مرض", "عافيه", "رقيه", "الرقيه"],
  },
  {
    slug: "rizq",
    keywords: ["رزق", "ارزق", "غني", "اغن", "فقر", "ضلة الدين", "اقض عنا الدين"],
  },
  {
    slug: "forgiveness",
    keywords: ["اغفر", "مغفر", "ذنوب", "ذنب", "توب", "عفو", "سيئات", "استغفر"],
  },
  {
    slug: "relief",
    keywords: ["الهم", "الحزن", "كرب", "ضيق", "فرج", "عجز", "كسل", "قلق", "خوف", "ضلة الدين"],
  },
];

const occasionRules: Array<{ slug: string; keywords: string[] }> = [
  { slug: "ramadan", keywords: ["رمضان", "صيام", "فطر"] },
  { slug: "laylat-al-qadr", keywords: ["ليله القدر", "القدر"] },
  { slug: "last-ten-nights", keywords: ["العشر الاواخر"] },
  { slug: "arafah", keywords: ["عرفه", "عرفات"] },
  { slug: "friday", keywords: ["الجمعه"] },
  { slug: "eid-al-fitr", keywords: ["عيد الفطر"] },
  { slug: "eid-al-adha", keywords: ["عيد الاضحي"] },
];

function thematicCategorySlugs(text: string) {
  const normalized = normalizeArabicForMatch(text);
  return thematicRules
    .filter((rule) => rule.keywords.some((keyword) => normalized.includes(normalizeArabicForMatch(keyword))))
    .map((rule) => rule.slug);
}

function occasionSlugsForText(text: string) {
  const normalized = normalizeArabicForMatch(text);
  return occasionRules
    .filter((rule) => rule.keywords.some((keyword) => normalized.includes(normalizeArabicForMatch(keyword))))
    .map((rule) => rule.slug);
}

function makeSlug(prefix: string, index: number) {
  return `${prefix}-${String(index).padStart(2, "0")}`;
}

function mapEntries(entries: RawDuaEntry[], sourceFile: "quran" | "sunnah" | "ruqyah") {
  return entries.map((entry, index) => {
    const text = cleanText(entry.text);
    const { source, sourceReference } = parseInfo(entry.info);
    const isQuranic = sourceFile === "quran" || Boolean(source?.startsWith("سورة"));
    const type: DuaType = sourceFile === "sunnah" ? "sunnah" : isQuranic ? "quran" : "general";
    const prefix = sourceFile === "quran" ? "quran-dua" : sourceFile === "sunnah" ? "sunnah-dua" : "ruqyah-text";
    const fileCategories =
      sourceFile === "quran"
        ? ["quranic"]
        : sourceFile === "sunnah"
          ? ["prophetic"]
          : isQuranic
            ? ["ruqyah", "quranic"]
            : ["ruqyah"];

    return {
      externalId: cleanText(entry.id),
      slug: makeSlug(prefix, index + 1),
      text,
      type,
      source,
      sourceReference,
      repeatCount: 1,
      published: true,
      featured: entry.id === "ad3yah#1.13",
      categorySlugs: unique([...fileCategories, ...thematicCategorySlugs(text)]),
      occasionSlugs: occasionSlugsForText(text),
      sourceFile,
      createdAt: new Date(Date.UTC(2026, 0, 1, 0, index)).toISOString(),
    } satisfies ImportedDuaEntry;
  });
}

const mergedEntries = [
  ...mapEntries(quranEntries, "quran"),
  ...mapEntries(sunnahEntries, "sunnah"),
  ...mapEntries(ruqyahEntries, "ruqyah"),
];

export const importedDuas: ImportedDuaEntry[] = mergedEntries.map((entry, index) => ({
  ...entry,
  createdAt: new Date(Date.UTC(2026, 0, 1, 0, index)).toISOString(),
}));

export function validateImportedDuas(entries: ImportedDuaEntry[] = importedDuas) {
  const errors: string[] = [];
  const externalIds = new Set<string>();
  const slugs = new Set<string>();

  for (const entry of entries) {
    if (!entry.externalId) errors.push("Found entry without externalId");
    if (!entry.slug) errors.push(`${entry.externalId}: missing slug`);
    if (!entry.text) errors.push(`${entry.externalId}: empty text`);
    if (!entry.categorySlugs.length) errors.push(`${entry.externalId}: no categories`);
    if (externalIds.has(entry.externalId)) errors.push(`${entry.externalId}: duplicate externalId`);
    if (slugs.has(entry.slug)) errors.push(`${entry.slug}: duplicate slug`);
    externalIds.add(entry.externalId);
    slugs.add(entry.slug);
  }

  return errors;
}
