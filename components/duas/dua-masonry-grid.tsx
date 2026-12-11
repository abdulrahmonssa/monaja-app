import { DuaCard } from "@/components/duas/dua-card";
import type { DuaSummary } from "@/lib/types";
import { cn } from "@/lib/utils";

interface DuaMasonryGridProps {
  duas: DuaSummary[];
  compact?: boolean;
  columns?: "two" | "three";
  className?: string;
}

export function DuaMasonryGrid({ duas, compact = false, columns = "two", className }: DuaMasonryGridProps) {
  return (
    <div className={cn("columns-1 gap-5 md:columns-2", columns === "three" && "xl:columns-3", className)}>
      {duas.map((dua) => (
        <div key={dua.slug} className="mb-5 break-inside-avoid">
          <DuaCard dua={dua} compact={compact} />
        </div>
      ))}
    </div>
  );
}
