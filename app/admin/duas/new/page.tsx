import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { DuaForm } from "@/components/admin/dua-form";
import { Card } from "@/components/ui/card";
import { requireAdmin } from "@/server/auth/session";
import { listAdminTaxonomyOptions } from "@/server/queries/admin-content";

export const metadata: Metadata = {
  title: "إضافة دعاء",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function NewAdminDuaPage() {
  const admin = await requireAdmin();
  const { categories, occasions } = await listAdminTaxonomyOptions();

  return (
    <AdminShell admin={admin} active="duas">
      <div className="space-y-6">
        <div>
          <p className="text-sm font-semibold text-sage-700">إضافة محتوى</p>
          <h2 className="mt-1 text-3xl font-bold text-charcoal-900">إضافة دعاء جديد</h2>
          <p className="mt-2 max-w-2xl leading-7 text-charcoal-600">أنشئ سجلًا تحريريًا كاملًا، ثم انشره فقط بعد استيفاء سياسة المصدر والتوثيق.</p>
        </div>

        <Card>
          <DuaForm categories={categories} occasions={occasions} />
        </Card>
      </div>
    </AdminShell>
  );
}
