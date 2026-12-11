"use client";

import { DuaMasonryGrid } from "@/components/duas/dua-masonry-grid";
import { useFavoriteDuaSlugs } from "@/components/duas/favorite-dua-button";
import { EmptyState } from "@/components/ui/empty-state";
import type { DuaSummary } from "@/lib/types";

export function FavoritesList({ duas }: { duas: DuaSummary[] }) {
  const favoriteSlugs = useFavoriteDuaSlugs();
  const favorites = favoriteSlugs
    .map((slug) => duas.find((dua) => dua.slug === slug))
    .filter((dua): dua is DuaSummary => Boolean(dua));

  if (!favorites.length) {
    return (
      <EmptyState
        title="لا توجد أدعية محفوظة بعد"
        description="استخدم زر المفضلة في بطاقات الأدعية، وستظهر الأدعية المحفوظة هنا على هذا الجهاز فقط."
      />
    );
  }

  return <DuaMasonryGrid duas={favorites} />;
}
