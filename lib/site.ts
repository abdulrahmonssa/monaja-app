export const siteConfig = {
  name: "دعاء",
  description:
    "منصة عربية هادئة لاستعراض الأدعية الإسلامية وتصميمها ومشاركتها كصور جميلة.",
  navigation: [
    { href: "/duas", label: "الأدعية" },
    { href: "/categories", label: "التصنيفات" },
    { href: "/occasions", label: "المناسبات" },
    { href: "/favorites", label: "المفضلة" },
    { href: "/create", label: "أنشئ دعاءك" },
  ],
} as const;

export function getSiteUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "http://localhost:3000";
}
