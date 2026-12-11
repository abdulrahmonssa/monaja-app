import Link from "next/link";
import { Moon } from "lucide-react";
import { siteConfig } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="border-t border-sage-200/80 bg-cream-100/70">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.4fr_1fr] lg:px-8">
        <div className="space-y-3">
          <div className="flex items-center gap-2 font-bold text-charcoal-900">
            <span className="flex size-9 items-center justify-center rounded-xl bg-sage-600 text-cream-50">
              <Moon className="size-4" aria-hidden="true" />
            </span>
            <span>{siteConfig.name}</span>
          </div>
          <p className="max-w-xl leading-7 text-charcoal-600">{siteConfig.description}</p>
        </div>

        <nav className="grid gap-2 text-sm" aria-label="روابط أسفل الموقع">
          <p className="font-semibold text-charcoal-800">أقسام الموقع</p>
          {siteConfig.navigation.map((item) => (
            <Link key={item.href} href={item.href} className="w-fit text-charcoal-600 transition hover:text-sage-700">
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="border-t border-sage-200/70 py-4 text-center text-sm text-charcoal-600">
        جميع الحقوق محفوظة © {new Date().getFullYear()} — {siteConfig.name}
      </div>
    </footer>
  );
}
