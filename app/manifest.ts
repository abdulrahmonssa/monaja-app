import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "مناجاة | مكتبة الأدعية الإسلامية",
    short_name: siteConfig.name,
    description: siteConfig.description,
    lang: "ar",
    dir: "rtl",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#fdfbf6",
    theme_color: "#5e7356",
    icons: [
      { src: "/brand/munajat-mark-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/brand/munajat-mark-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  };
}
