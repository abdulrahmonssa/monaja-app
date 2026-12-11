"use client";

import { Heart } from "lucide-react";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const favoritesStorageKey = "doaa-favorites";
export const favoritesChangedEvent = "doaa-favorites-changed";

function readFavorites(): string[] {
  try {
    const value = window.localStorage.getItem(favoritesStorageKey);
    const parsed = value ? JSON.parse(value) : [];
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function subscribeToFavorites(callback: () => void) {
  window.addEventListener(favoritesChangedEvent, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(favoritesChangedEvent, callback);
    window.removeEventListener("storage", callback);
  };
}

function favoritesSnapshot() {
  return readFavorites().join("\n");
}

export function useFavoriteDuaSlugs() {
  const serialized = useSyncExternalStore(subscribeToFavorites, favoritesSnapshot, () => "");
  return serialized ? serialized.split("\n") : [];
}

export function FavoriteDuaButton({ slug }: { slug: string }) {
  const favoriteSlugs = useFavoriteDuaSlugs();
  const isFavorite = favoriteSlugs.includes(slug);

  function toggleFavorite() {
    const favorites = readFavorites();
    const nextFavorites = favorites.includes(slug)
      ? favorites.filter((item) => item !== slug)
      : [...favorites, slug];

    window.localStorage.setItem(favoritesStorageKey, JSON.stringify(nextFavorites));
    window.dispatchEvent(new Event(favoritesChangedEvent));
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={toggleFavorite}
      aria-pressed={isFavorite}
      aria-label={isFavorite ? "إزالة الدعاء من المفضلة" : "حفظ الدعاء في المفضلة"}
      className={cn(isFavorite && "bg-beige-100 text-olive-700")}
    >
      <Heart className={cn("size-4", isFavorite && "fill-current")} aria-hidden="true" />
      {isFavorite ? "محفوظ" : "مفضلة"}
    </Button>
  );
}
