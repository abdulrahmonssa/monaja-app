import quranEntries from "@/data/open-azkar/2_quraan_ad3yah.json";
import sunnahEntries from "@/data/open-azkar/3_sunnah_ad3yah.json";
import ruqyahEntries from "@/data/open-azkar/4_ruqiya.json";
import { baseCategories, baseOccasions } from "@/lib/data/taxonomies";
import type { DuaType, VerificationStatus } from "@/lib/types";
import { azkarEntries } from "@/lib/import/azkar";
import { azkarRelocationTargets, editorialAdditions, editorialCuration } from "@/lib/import/editorial-curation";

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
  verificationStatus: VerificationStatus;
  hadithGrade: string | null;
  gradingAuthority: string | null;
  editorialNotes: string | null;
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

function normalizeSeparationText(value: string) {
  return normalizeArabicForMatch(value)
    .replace(/[^\p{Script=Arabic}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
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

function makeSlug(prefix: string, index: number) {
  return `${prefix}-${String(index).padStart(2, "0")}`;
}

function mapEntries(entries: RawDuaEntry[], sourceFile: "quran" | "sunnah" | "ruqyah") {
  return entries.map((entry, index) => {
    const externalId = cleanText(entry.id);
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
    const curation = editorialCuration[externalId];

    return {
      externalId,
      slug: makeSlug(prefix, index + 1),
      text: curation?.text ? cleanText(curation.text) : text,
      type: curation?.type ?? type,
      source: curation?.source !== undefined ? curation.source : source,
      sourceReference: curation?.sourceReference !== undefined ? curation.sourceReference : sourceReference,
      verificationStatus: curation?.verificationStatus ?? "unverified",
      hadithGrade: curation?.hadithGrade ?? null,
      gradingAuthority: curation?.gradingAuthority ?? null,
      editorialNotes: curation?.editorialNotes ?? null,
      repeatCount: curation?.repeatCount ?? 1,
      published: curation?.published ?? true,
      featured: curation?.featured ?? entry.id === "ad3yah#1.13",
      categorySlugs: unique(curation?.categorySlugs ?? fileCategories),
      occasionSlugs: unique(curation?.occasionSlugs ?? []),
      sourceFile,
      createdAt: new Date(Date.UTC(2026, 0, 1, 0, index)).toISOString(),
    } satisfies ImportedDuaEntry;
  });
}

const additionEntries: ImportedDuaEntry[] = editorialAdditions.map((entry) => ({
  ...entry,
  text: cleanText(entry.text),
  categorySlugs: unique(entry.categorySlugs),
  occasionSlugs: unique(entry.occasionSlugs),
  createdAt: new Date(Date.UTC(2026, 0, 1)).toISOString(),
}));

const mergedEntries = [
  ...mapEntries(quranEntries, "quran"),
  ...mapEntries(sunnahEntries, "sunnah"),
  ...mapEntries(ruqyahEntries, "ruqyah"),
  ...additionEntries,
];

export const importedDuas: ImportedDuaEntry[] = mergedEntries.map((entry, index) => ({
  ...entry,
  createdAt: new Date(Date.UTC(2026, 0, 1, 0, index)).toISOString(),
}));

export function validateImportedDuas(entries: ImportedDuaEntry[] = importedDuas) {
  const errors: string[] = [];
  const externalIds = new Set<string>();
  const slugs = new Set<string>();
  const rawExternalIds = new Set(
    [...quranEntries, ...sunnahEntries, ...ruqyahEntries].map((entry) => cleanText(entry.id)),
  );
  const categorySlugs = new Set(baseCategories.map((entry) => entry.slug));
  const occasionSlugs = new Set(baseOccasions.map((entry) => entry.slug));
  const azkarIds = new Set(azkarEntries.map((entry) => entry.id));
  const normalizedAzkarEntries = azkarEntries.map((entry) => ({ id: entry.id, text: normalizeSeparationText(entry.text) }));

  for (const [externalId, targetId] of Object.entries(azkarRelocationTargets)) {
    const entry = entries.find((item) => item.externalId === externalId);

    if (!azkarIds.has(targetId)) {
      errors.push(`${externalId}: azkar relocation target ${targetId} does not exist`);
    }

    if (!entry) {
      errors.push(`${externalId}: azkar relocation does not match an imported entry`);
      continue;
    }

    if (entry.published) errors.push(`${externalId}: azkar-relocated entry must remain unpublished`);
    if (entry.verificationStatus !== "duplicate") errors.push(`${externalId}: azkar-relocated entry must use duplicate status`);
    if (!entry.editorialNotes?.includes(targetId)) errors.push(`${externalId}: azkar relocation note must reference ${targetId}`);
  }

  for (const externalId of rawExternalIds) {
    if (!editorialCuration[externalId]) {
      errors.push(`${externalId}: missing editorial curation decision`);
    }
  }

  for (const externalId of Object.keys(editorialCuration)) {
    if (!rawExternalIds.has(externalId)) {
      errors.push(`${externalId}: editorial curation does not match a source entry`);
    }
  }

  for (const entry of entries) {
    if (!entry.externalId) errors.push("Found entry without externalId");
    if (!entry.slug) errors.push(`${entry.externalId}: missing slug`);
    if (!entry.text) errors.push(`${entry.externalId}: empty text`);
    if (!entry.categorySlugs.length) errors.push(`${entry.externalId}: no categories`);
    if (externalIds.has(entry.externalId)) errors.push(`${entry.externalId}: duplicate externalId`);
    if (slugs.has(entry.slug)) errors.push(`${entry.slug}: duplicate slug`);
    if (entry.verificationStatus === "unverified") errors.push(`${entry.externalId}: unverified editorial status`);
    if (entry.repeatCount < 1 || entry.repeatCount > 10) errors.push(`${entry.externalId}: repeat count must be between 1 and 10`);
    if (entry.featured && !entry.published) errors.push(`${entry.externalId}: featured entry is not published`);

    if (entry.published) {
      const normalizedText = normalizeSeparationText(entry.text);
      const duplicatedAzkar = normalizedAzkarEntries.find((azkarEntry) =>
        normalizedText === azkarEntry.text ||
        (normalizedText.length >= 20 && azkarEntry.text.includes(normalizedText)) ||
        (azkarEntry.text.length >= 40 && normalizedText.includes(azkarEntry.text)),
      );
      if (duplicatedAzkar) {
        errors.push(`${entry.externalId}: published dua duplicates or is contained in ${duplicatedAzkar.id} in the independent Azkar library`);
      }
    }

    for (const slug of entry.categorySlugs) {
      if (!categorySlugs.has(slug)) errors.push(`${entry.externalId}: unknown category slug ${slug}`);
    }

    for (const slug of entry.occasionSlugs) {
      if (!occasionSlugs.has(slug)) errors.push(`${entry.externalId}: unknown occasion slug ${slug}`);
    }

    if (entry.published && entry.type === "quran" && (!entry.source || !entry.sourceReference)) {
      errors.push(`${entry.externalId}: published Quran entry missing surah or ayah reference`);
    }

    if (entry.published && entry.type === "sunnah") {
      if (!entry.source || !entry.sourceReference) errors.push(`${entry.externalId}: published Sunnah entry missing detailed source`);
      if (!entry.hadithGrade) errors.push(`${entry.externalId}: published Sunnah entry missing hadith grade`);
      if (!entry.gradingAuthority) errors.push(`${entry.externalId}: published Sunnah entry missing grading authority`);
      if (entry.verificationStatus !== "verified" && entry.verificationStatus !== "derived") {
        errors.push(`${entry.externalId}: published Sunnah entry must be verified or transparently derived`);
      }
    }

    if (!entry.published && !entry.editorialNotes) {
      errors.push(`${entry.externalId}: unpublished entry missing editorial exclusion note`);
    }

    if (["derived", "weak", "unestablished", "not_dua", "duplicate"].includes(entry.verificationStatus) && !entry.editorialNotes) {
      errors.push(`${entry.externalId}: nuanced editorial status missing explanation`);
    }

    if (["weak", "unestablished", "not_dua", "duplicate"].includes(entry.verificationStatus) && entry.published) {
      errors.push(`${entry.externalId}: weak, unestablished, non-dua, or duplicate entry cannot be published`);
    }

    externalIds.add(entry.externalId);
    slugs.add(entry.slug);
  }

  return errors;
}
