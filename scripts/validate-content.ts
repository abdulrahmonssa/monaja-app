import { importedDuas, validateImportedDuas } from "@/lib/import/open-azkar";

const errors = validateImportedDuas();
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

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(`Validated ${importedDuas.length} imported entries successfully.`, {
  types: counts,
  verificationStatuses: statusCounts,
  published: publishedCount,
  unpublished: importedDuas.length - publishedCount,
  occasionRelations: occasionRelationCount,
});
