import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { TaxonomyForm } from "@/components/admin/taxonomy-form";
import { Card } from "@/components/ui/card";
import { requireAdmin } from "@/server/auth/session";

export const metadata: Metadata = {
  title: "إضافة تصنيف",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function NewAdminCategoryPage() {
  const admin = await requireAdmin();

  return (
    <AdminShell admin={admin} active="categories">
      <div className="space-y-6">
        <div>
          <p className="text-sm font-semibold text-sage-700">إضافة تصنيف</p>
          <h2 className="mt-1 text-3xl font-bold text-charcoal-900">تصنيف جديد</h2>
        </div>
        <Card>
          <TaxonomyForm kind="category" />
        </Card>
      </div>
    </AdminShell>
  );
}
