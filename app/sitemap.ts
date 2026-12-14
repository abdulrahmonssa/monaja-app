import type { MetadataRoute } from "next";
import { azkarGroups } from "@/lib/import/azkar";
import { getSiteUrl } from "@/lib/site";
import { listPublicCategories, listPublicDuas, listPublicOccasions } from "@/server/queries/public-content";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const [duas, categories, occasions] = await Promise.all([
    listPublicDuas({ page: 1, pageSize: 1000 }),
    listPublicCategories(),
    listPublicOccasions(),
  ]);

  const staticRoutes = ["", "/duas", "/azkar", "/categories", "/occasions", "/dua-barriers", "/favorites", "/create"].map((path) => ({
    url: `${siteUrl}${path}`,
    lastModified: new Date(),
  }));

  const duaRoutes = duas.items.map((dua) => ({
    url: `${siteUrl}/duas/${dua.slug}`,
    lastModified: new Date(dua.createdAt),
  }));

  const categoryRoutes = categories.map((category) => ({
    url: `${siteUrl}/categories/${category.slug}`,
    lastModified: new Date(),
  }));

  const occasionRoutes = occasions.map((occasion) => ({
    url: `${siteUrl}/occasions/${occasion.slug}`,
    lastModified: new Date(),
  }));

  const azkarRoutes = azkarGroups.map((group) => ({
    url: `${siteUrl}/azkar/${group.slug}`,
    lastModified: new Date(),
  }));

  return [...staticRoutes, ...duaRoutes, ...categoryRoutes, ...occasionRoutes, ...azkarRoutes];
}
