import { readFileSync } from "node:fs";
import { azkarEntries, azkarGroups, validateAzkarContent } from "@/lib/import/azkar";
import { azkarRelocationTargets } from "@/lib/import/editorial-curation";
import { importedDuas, validateImportedDuas } from "@/lib/import/open-azkar";

const errors = validateImportedDuas();
const azkarErrors = validateAzkarContent();
const serviceWorkerSource = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
const missingServiceWorkerAzkarRoutes = azkarGroups
  .map((group) => `/azkar/${group.slug}`)
  .filter((path) => !serviceWorkerSource.includes(`"${path}"`));
const counts = importedDuas.reduce<Record<string, number>>((accumulator, entry) => {
  accumulator[entry.type] = (accumulator[entry.type] ?? 0) + 1;
  return accumulator;
}, {});
const statusCounts = importedDuas.reduce<Record<string, number>>((accumulator, entry) => {
  accumulator[entry.verificationStatus] = (accumulator[entry.verificationStatus] ?? 0) + 1;
  return accumulator;
}, {});
const publishedCount = importedDuas.filter((entry) => entry.published).length;
const occasionRelationCount = importedDuas.reduce((total, entry) => total + (entry.published ? entry.occasionSlugs.length : 0), 0);

if (errors.length || azkarErrors.length || missingServiceWorkerAzkarRoutes.length) {
  console.error([
    ...errors,
    ...azkarErrors,
    ...missingServiceWorkerAzkarRoutes.map((path) => `${path}: missing service-worker azkar prefetch route`),
  ].join("\n"));
  process.exit(1);
}

console.log(`Validated ${importedDuas.length} imported entries and ${azkarEntries.length} azkar entries successfully.`, {
  types: counts,
  verificationStatuses: statusCounts,
  published: publishedCount,
  unpublished: importedDuas.length - publishedCount,
  occasionRelations: occasionRelationCount,
  azkarRelocations: Object.keys(azkarRelocationTargets).length,
  azkar: {
    entries: azkarEntries.length,
    groups: azkarGroups.length,
    repetitions: azkarEntries.reduce((total, entry) => total + entry.repeatCount, 0),
    serviceWorkerRoutes: azkarGroups.length,
  },
});
