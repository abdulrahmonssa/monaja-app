import type { Metadata, Viewport } from "next";
import { Amiri, Cairo, Noto_Naskh_Arabic } from "next/font/google";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ServiceWorkerRegister } from "@/components/pwa/service-worker-register";
import { getSiteUrl, siteConfig } from "@/lib/site";
import "./globals.css";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
  display: "swap",
});

const amiri = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-amiri",
  display: "swap",
});

const notoNaskh = Noto_Naskh_Arabic({
  subsets: ["arabic", "latin"],
  variable: "--font-noto-naskh-arabic",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: `${siteConfig.name} | مكتبة الأدعية والأذكار الإسلامية`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: `${siteConfig.name} | مكتبة الأدعية والأذكار الإسلامية`,
    description: siteConfig.description,
    url: "/",
    siteName: siteConfig.name,
    locale: "ar",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#5e7356",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html data-scroll-behavior="smooth" lang="ar" dir="rtl" className={`${cairo.variable} ${amiri.variable} ${notoNaskh.variable}`}>
      <body className="flex min-h-screen flex-col bg-cream-50 font-sans text-charcoal-900 antialiased">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
