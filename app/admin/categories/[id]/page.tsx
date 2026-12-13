import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { DeleteTaxonomyForm } from "@/components/admin/delete-forms";
import { TaxonomyForm } from "@/components/admin/taxonomy-form";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireAdmin } from "@/server/auth/session";
import { getAdminCategoryById } from "@/server/queries/admin-content";

export const metadata: Metadata = {
  title: "تحرير تصنيف",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

interface EditAdminCategoryPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function EditAdminCategoryPage({ params, searchParams }: EditAdminCategoryPageProps) {
  const admin = await requireAdmin();
  const { id } = await params;
  const query = await searchParams;

  if (!uuidPattern.test(id)) notFound();

  const category = await getAdminCategoryById(id);
  if (!category) notFound();

  return (
    <AdminShell admin={admin} active="categories">
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-sage-700">تحرير تصنيف</p>
            <h2 className="mt-1 text-3xl font-bold text-charcoal-900">{category.name}</h2>
            <p className="mt-2 text-sm text-charcoal-500" dir="ltr">{category.slug}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <ButtonLink href={`/categories/${category.slug}`} variant="outline">عرض الصفحة العامة</ButtonLink>
            <ButtonLink href="/admin/categories" variant="outline">عودة للقائمة</ButtonLink>
          </div>
        </div>

        {query.saved ? <div className="rounded-2xl border border-sage-300 bg-sage-100 px-4 py-3 text-sm font-semibold text-sage-800">تم حفظ التصنيف بنجاح.</div> : null}

        <Card>
          <TaxonomyForm
            kind="category"
            initialValues={{
              id: category.id,
              name: category.name,
              slug: category.slug,
              description: category.description,
              icon: category.icon,
            }}
          />
        </Card>

        <DeleteTaxonomyForm kind="category" id={category.id} label="التصنيف" />
      </div>
    </AdminShell>
  );
}
