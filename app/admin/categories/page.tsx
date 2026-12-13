import type { Metadata } from "next";
import { FolderTree, Plus } from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { requireAdmin } from "@/server/auth/session";
import { listAdminCategories } from "@/server/queries/admin-content";

export const metadata: Metadata = {
  title: "إدارة التصنيفات",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

interface AdminCategoriesPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdminCategoriesPage({ searchParams }: AdminCategoriesPageProps) {
  const admin = await requireAdmin();
  const params = await searchParams;
  const categories = await listAdminCategories();

  return (
    <AdminShell admin={admin} active="categories">
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-sage-700">التصنيفات</p>
            <h2 className="mt-1 text-3xl font-bold text-charcoal-900">إدارة التصنيفات</h2>
            <p className="mt-2 leading-7 text-charcoal-600">تنظيم المجموعات الموضوعية التي تظهر في المكتبة العامة.</p>
          </div>
          <ButtonLink href="/admin/categories/new">
            <Plus className="size-4" aria-hidden="true" />
            إضافة تصنيف
          </ButtonLink>
        </div>

        {params.saved ? <div className="rounded-2xl border border-sage-300 bg-sage-100 px-4 py-3 text-sm font-semibold text-sage-800">تم حفظ التصنيف بنجاح.</div> : null}
        {params.deleted ? <div className="rounded-2xl border border-sage-300 bg-sage-100 px-4 py-3 text-sm font-semibold text-sage-800">تم حذف التصنيف بنجاح.</div> : null}

        {categories.length ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {categories.map((category) => (
              <Card key={category.id} className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="flex size-10 items-center justify-center rounded-2xl bg-sage-100 text-sage-700">
                        <FolderTree className="size-4" aria-hidden="true" />
                      </span>
                      <h3 className="text-xl font-bold text-charcoal-900">{category.name}</h3>
                      <Badge tone="neutral">{category.duaCount} دعاء</Badge>
                    </div>
                    <p className="mt-3 line-clamp-2 leading-7 text-charcoal-600">{category.description ?? "لا يوجد وصف بعد."}</p>
                    <p className="mt-2 text-xs text-charcoal-500" dir="ltr">{category.slug}</p>
                  </div>
                  <ButtonLink href={`/admin/categories/${category.id}`} size="sm">تحرير</ButtonLink>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState title="لا توجد تصنيفات" description="أضف أول تصنيف لتنظيم الأدعية." />
        )}
      </div>
    </AdminShell>
  );
}
