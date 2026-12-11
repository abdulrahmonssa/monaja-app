import { importedDuas, validateImportedDuas } from "@/lib/import/open-azkar";

const errors = validateImportedDuas();
const counts = importedDuas.reduce<Record<string, number>>((accumulator, entry) => {
  accumulator[entry.type] = (accumulator[entry.type] ?? 0) + 1;
  return accumulator;
}, {});

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(`Validated ${importedDuas.length} imported entries successfully.`, counts);
