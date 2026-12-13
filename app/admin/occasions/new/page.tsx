import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { TaxonomyForm } from "@/components/admin/taxonomy-form";
import { Card } from "@/components/ui/card";
import { requireAdmin } from "@/server/auth/session";

export const metadata: Metadata = {
  title: "إضافة مناسبة",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function NewAdminOccasionPage() {
  const admin = await requireAdmin();

  return (
    <AdminShell admin={admin} active="occasions">
      <div className="space-y-6">
        <div>
          <p className="text-sm font-semibold text-sage-700">إضافة مناسبة</p>
          <h2 className="mt-1 text-3xl font-bold text-charcoal-900">مناسبة جديدة</h2>
        </div>
        <Card>
          <TaxonomyForm kind="occasion" />
        </Card>
      </div>
    </AdminShell>
  );
}
