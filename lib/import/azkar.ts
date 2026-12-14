import rawAzkarData from "@/data/open-azkar/1_athkar.json";
import { azkarGroupDefinitions } from "@/lib/import/azkar-curation";
import type { AzkarEntry, AzkarGroupSummary, AzkarSection } from "@/lib/types";

interface RawAzkarEntry {
  id: string;
  text: string;
  counter: number;
}

const rawAzkarEntries = rawAzkarData as Record<string, RawAzkarEntry[]>;

function cleanAzkarText(value: string) {
  return value
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/\u0640/g, "")
    .replace(/\s*\*\s*/g, "\n")
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n");
}

function makeAzkarSlug(externalId: string) {
  return externalId.replace(/^athkar#/, "azkar-").replace(/\./g, "-");
}

const orderedGroupDefinitions = [...azkarGroupDefinitions].sort((first, second) => first.order - second.order);
const sectionToGroup = new Map<string, string>();

for (const group of orderedGroupDefinitions) {
  for (const section of group.sections) {
    if (sectionToGroup.has(section)) {
      throw new Error(`Azkar section is assigned to more than one group: ${section}`);
    }
    sectionToGroup.set(section, group.slug);
  }
}

const mappedEntries: AzkarEntry[] = [];

for (const [rawSectionTitle, entries] of Object.entries(rawAzkarEntries)) {
  const sourceSectionTitle = rawSectionTitle.replace(/\s+/g, " ").trim();
  const sectionTitle = sourceSectionTitle.normalize("NFKC");
  const groupSlug = sectionToGroup.get(sourceSectionTitle);

  if (!groupSlug) {
    throw new Error(`Azkar section has no curated group assignment: ${sourceSectionTitle}`);
  }

  entries.forEach((entry, index) => {
    const externalId = entry.id.trim();

    mappedEntries.push({
      id: externalId,
      slug: makeAzkarSlug(externalId),
      text: cleanAzkarText(entry.text),
      repeatCount: entry.counter,
      groupSlug,
      sectionTitle,
      sectionOrder: index + 1,
      sortOrder: mappedEntries.length + 1,
    });
  });
}

export const azkarEntries: AzkarEntry[] = mappedEntries;

export const azkarGroups: AzkarGroupSummary[] = orderedGroupDefinitions.map((group) => {
  const entries = mappedEntries.filter((entry) => entry.groupSlug === group.slug);

  return {
    slug: group.slug,
    name: group.name,
    description: group.description,
    icon: group.icon,
    order: group.order,
    entryCount: entries.length,
    sectionCount: group.sections.length,
    totalRepetitions: entries.reduce((total, entry) => total + entry.repeatCount, 0),
  };
});

export function getAzkarGroup(slug: string) {
  return azkarGroups.find((group) => group.slug === slug) ?? null;
}

export function getAzkarSections(groupSlug: string): AzkarSection[] {
  const sections = new Map<string, AzkarEntry[]>();
  const group = orderedGroupDefinitions.find((item) => item.slug === groupSlug);
  const sectionOrder = new Map((group?.sections ?? []).map((title, index) => [title.normalize("NFKC"), index]));

  for (const entry of azkarEntries.filter((item) => item.groupSlug === groupSlug)) {
    const existing = sections.get(entry.sectionTitle) ?? [];
    existing.push(entry);
    sections.set(entry.sectionTitle, existing);
  }

  return [...sections.entries()]
    .map(([title, entries]) => ({ title, entries }))
    .sort((first, second) => (sectionOrder.get(first.title) ?? 0) - (sectionOrder.get(second.title) ?? 0));
}

export function validateAzkarContent(entries: AzkarEntry[] = azkarEntries, groups: AzkarGroupSummary[] = azkarGroups) {
  const errors: string[] = [];
  const ids = new Set<string>();
  const slugs = new Set<string>();
  const rawSections = Object.keys(rawAzkarEntries).map((section) => section.replace(/\s+/g, " ").trim());
  const assignedSections = azkarGroupDefinitions.flatMap((group) => group.sections);
  const assignedSet = new Set(assignedSections);

  if (assignedSections.length !== assignedSet.size) {
    errors.push("Duplicate section assignments exist in azkar group curation");
  }

  for (const section of rawSections) {
    if (!assignedSet.has(section)) errors.push(`${section}: missing azkar group assignment`);
  }

  for (const section of assignedSections) {
    if (!rawSections.includes(section)) errors.push(`${section}: curated assignment does not match a source section`);
  }

  for (const group of groups) {
    if (!group.entryCount) errors.push(`${group.slug}: azkar group has no entries`);
    if (!group.sectionCount) errors.push(`${group.slug}: azkar group has no sections`);
  }

  for (const entry of entries) {
    if (!entry.id) errors.push("Found azkar entry without an upstream id");
    if (!entry.slug) errors.push(`${entry.id}: missing slug`);
    if (!entry.text) errors.push(`${entry.id}: empty text`);
    if (!entry.sectionTitle) errors.push(`${entry.id}: missing section title`);
    if (!entry.groupSlug) errors.push(`${entry.id}: missing group slug`);
    if (!Number.isInteger(entry.repeatCount) || entry.repeatCount < 1 || entry.repeatCount > 1000) {
      errors.push(`${entry.id}: invalid repeat count ${entry.repeatCount}`);
    }
    if (ids.has(entry.id)) errors.push(`${entry.id}: duplicate upstream id`);
    if (slugs.has(entry.slug)) errors.push(`${entry.slug}: duplicate slug`);
    ids.add(entry.id);
    slugs.add(entry.slug);
  }

  const rawCount = Object.values(rawAzkarEntries).reduce((total, items) => total + items.length, 0);
  if (entries.length !== rawCount) {
    errors.push(`Expected ${rawCount} azkar entries from source but loaded ${entries.length}`);
  }

  return errors;
}
