export const siteConfig = {
  name: "مناجاة",
  description:
    "منصة عربية هادئة لاستعراض الأدعية والأذكار الإسلامية وتصميمها ومشاركتها كصور جميلة.",
  navigation: [
    { href: "/duas", label: "الأدعية" },
    { href: "/azkar", label: "الأذكار" },
    { href: "/categories", label: "التصنيفات" },
    { href: "/occasions", label: "المناسبات" },
    { href: "/dua-barriers", label: "موانع الإجابة" },
    { href: "/favorites", label: "المفضلة" },
    { href: "/create", label: "صمّم صورة" },
  ],
} as const;

export function getSiteUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "http://localhost:3000";
}
