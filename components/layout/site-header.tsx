"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Moon, X } from "lucide-react";
import { useState } from "react";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-sage-200/70 bg-cream-50/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 font-bold text-charcoal-900" aria-label="الانتقال إلى الصفحة الرئيسية">
          <span className="flex size-10 items-center justify-center rounded-2xl bg-sage-600 text-cream-50 shadow-soft">
            <Moon className="size-5" aria-hidden="true" />
          </span>
          <span className="text-xl">{siteConfig.name}</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="التنقل الرئيسي">
          {siteConfig.navigation.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-medium transition",
                  isActive
                    ? "bg-sage-600 text-cream-50 hover:bg-sage-700 hover:text-cream-50"
                    : "text-charcoal-700 hover:bg-sage-100 hover:text-sage-700",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          className="flex size-10 items-center justify-center rounded-full border border-sage-200 text-charcoal-800 md:hidden"
          aria-expanded={isOpen}
          aria-controls="mobile-navigation"
          aria-label={isOpen ? "إغلاق القائمة" : "فتح القائمة"}
          onClick={() => setIsOpen((current) => !current)}
        >
          {isOpen ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
        </button>
      </div>

      {isOpen ? (
        <nav id="mobile-navigation" className="border-t border-sage-200 bg-cream-50 px-4 py-3 md:hidden" aria-label="التنقل عبر الهاتف">
          <div className="mx-auto grid max-w-6xl gap-2">
            {siteConfig.navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-2xl px-4 py-3 font-medium transition",
                  pathname === item.href || pathname.startsWith(`${item.href}/`)
                    ? "bg-sage-600 text-cream-50 hover:bg-sage-700 hover:text-cream-50"
                    : "text-charcoal-800 hover:bg-sage-100",
                )}
                onClick={() => setIsOpen(false)}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
