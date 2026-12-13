import type { Metadata } from "next";
import { KeyRound, ShieldCheck } from "lucide-react";
import { PasswordChangeForm } from "@/components/admin/password-change-form";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { requireAdmin } from "@/server/auth/session";

export const metadata: Metadata = {
  title: "إعدادات الحساب",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminAccountPage() {
  const admin = await requireAdmin();

  return (
    <AdminShell admin={admin} active="account">
      <div className="space-y-6">
        <div>
          <p className="text-sm font-semibold text-sage-700">الحساب</p>
          <h2 className="mt-1 text-3xl font-bold text-charcoal-900">أمان الحساب</h2>
          <p className="mt-2 leading-7 text-charcoal-600">إدارة كلمة مرور الحساب الحالي وإبطال الجلسات الأخرى عند التغيير.</p>
        </div>

        <div className="grid gap-5 lg:grid-cols-[0.8fr_1.2fr]">
          <Card className="space-y-4 p-5">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-sage-100 text-sage-700">
              <ShieldCheck className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-xl font-bold text-charcoal-900">الحساب الحالي</h3>
              <p className="mt-2 break-all text-sm font-semibold text-charcoal-700" dir="ltr">{admin.email}</p>
              <div className="mt-3">
                <Badge tone="sage">{admin.role === "admin" ? "مشرف" : "محرر"}</Badge>
              </div>
            </div>
            <p className="text-sm leading-6 text-charcoal-600">لا تعرض المنصة كلمات المرور ولا تخزنها كنص صريح؛ تُخزن فقط بصيغة scrypt مشفرة.</p>
          </Card>

          <Card className="p-5 sm:p-6">
            <div className="mb-5 flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-sage-100 text-sage-700">
                <KeyRound className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-xl font-bold text-charcoal-900">تغيير كلمة المرور</h3>
                <p className="text-sm text-charcoal-600">يفضل استخدام عبارة مرور طويلة وفريدة.</p>
              </div>
            </div>
            <PasswordChangeForm />
          </Card>
        </div>
      </div>
    </AdminShell>
  );
}
