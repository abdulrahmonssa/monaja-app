import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "مناجاة | مكتبة الأدعية والأذكار الإسلامية",
    short_name: siteConfig.name,
    description: siteConfig.description,
    lang: "ar",
    dir: "rtl",
    start_url: "/",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui", "browser"],
    orientation: "portrait",
    background_color: "#fdfbf6",
    theme_color: "#5e7356",
    categories: ["lifestyle", "reference", "books"],
    icons: [
      { src: "/brand/munajat-mark-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/brand/munajat-mark-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/brand/munajat-maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/brand/munajat-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      {
        name: "تصفح الأدعية",
        short_name: "الأدعية",
        description: "فتح مكتبة الأدعية مباشرة",
        url: "/duas",
        icons: [{ src: "/brand/munajat-mark-192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "الأذكار",
        short_name: "الأذكار",
        description: "فتح أذكار الصباح والمساء والأقسام اليومية",
        url: "/azkar",
        icons: [{ src: "/brand/munajat-mark-192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "المفضلة",
        short_name: "المفضلة",
        description: "فتح الأدعية المحفوظة في المفضلة",
        url: "/favorites",
        icons: [{ src: "/brand/munajat-mark-192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "صمّم صورة",
        short_name: "إنشاء صورة",
        description: "إنشاء صورة دعاء جديدة",
        url: "/create",
        icons: [{ src: "/brand/munajat-mark-192.png", sizes: "192x192", type: "image/png" }],
      },
    ],
  };
}
