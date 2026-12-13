import type { ReactNode } from "react";
import Link from "next/link";
import { BookOpen, CalendarDays, FolderTree, KeyRound, LayoutDashboard, LogOut } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { logoutAction } from "@/server/auth/auth-actions";
import type { CurrentAdmin } from "@/server/auth/session";

const navigation = [
  { href: "/admin", label: "نظرة عامة", icon: LayoutDashboard, key: "dashboard" },
  { href: "/admin/duas", label: "الأدعية", icon: BookOpen, key: "duas" },
  { href: "/admin/categories", label: "التصنيفات", icon: FolderTree, key: "categories" },
  { href: "/admin/occasions", label: "المناسبات", icon: CalendarDays, key: "occasions" },
  { href: "/admin/account", label: "الحساب", icon: KeyRound, key: "account" },
];

interface AdminShellProps {
  admin: CurrentAdmin;
  active: string;
  children: ReactNode;
}

export function AdminShell({ admin, active, children }: AdminShellProps) {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
      <Card className="mb-8 space-y-5 p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex size-12 items-center justify-center rounded-3xl bg-sage-100 text-sage-700">
              <LayoutDashboard className="size-5" aria-hidden="true" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold text-charcoal-900">لوحة تحكم مناجاة</h1>
                <Badge tone="sage">{admin.role === "admin" ? "مشرف" : "محرر"}</Badge>
              </div>
              <p className="mt-1 text-sm text-charcoal-600">{admin.name ?? admin.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <ButtonLink href="/" variant="outline" size="sm">عرض الموقع</ButtonLink>
            <form action={logoutAction}>
              <button type="submit" className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500">
                <LogOut className="size-4" aria-hidden="true" />
                تسجيل الخروج
              </button>
            </form>
          </div>
        </div>

        <nav aria-label="التنقل الإداري" className="flex gap-2 overflow-x-auto border-t border-sage-100 pt-4">
          {navigation.map((item) => {
            const selected = item.key === active;
            return (
              <Link
                key={item.key}
                href={item.href}
                aria-current={selected ? "page" : undefined}
                className={cn(
                  "inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-500",
                  selected ? "bg-sage-600 text-cream-50" : "text-charcoal-700 hover:bg-sage-100 hover:text-sage-700",
                )}
              >
                <item.icon className="size-4" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </Card>

      {children}
    </div>
  );
}
