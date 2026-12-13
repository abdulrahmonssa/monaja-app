import type { Metadata } from "next";
import { CalendarDays, Plus } from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { requireAdmin } from "@/server/auth/session";
import { listAdminOccasions } from "@/server/queries/admin-content";

export const metadata: Metadata = {
  title: "إدارة المناسبات",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

interface AdminOccasionsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdminOccasionsPage({ searchParams }: AdminOccasionsPageProps) {
  const admin = await requireAdmin();
  const params = await searchParams;
  const occasions = await listAdminOccasions();

  return (
    <AdminShell admin={admin} active="occasions">
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-sage-700">المناسبات</p>
            <h2 className="mt-1 text-3xl font-bold text-charcoal-900">إدارة المناسبات</h2>
            <p className="mt-2 leading-7 text-charcoal-600">إضافة المناسبات وربط الأدعية بها وضبط التواريخ الاختيارية.</p>
          </div>
          <ButtonLink href="/admin/occasions/new">
            <Plus className="size-4" aria-hidden="true" />
            إضافة مناسبة
          </ButtonLink>
        </div>

        {params.saved ? <div className="rounded-2xl border border-sage-300 bg-sage-100 px-4 py-3 text-sm font-semibold text-sage-800">تم حفظ المناسبة بنجاح.</div> : null}
        {params.deleted ? <div className="rounded-2xl border border-sage-300 bg-sage-100 px-4 py-3 text-sm font-semibold text-sage-800">تم حذف المناسبة بنجاح.</div> : null}

        {occasions.length ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {occasions.map((occasion) => (
              <Card key={occasion.id} className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="flex size-10 items-center justify-center rounded-2xl bg-sage-100 text-sage-700">
                        <CalendarDays className="size-4" aria-hidden="true" />
                      </span>
                      <h3 className="text-xl font-bold text-charcoal-900">{occasion.name}</h3>
                      <Badge tone="neutral">{occasion.duaCount} دعاء</Badge>
                    </div>
                    <p className="mt-3 line-clamp-2 leading-7 text-charcoal-600">{occasion.description ?? "لا يوجد وصف بعد."}</p>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-charcoal-500">
                      <span dir="ltr">{occasion.slug}</span>
                      {occasion.startDate ? <span>من {occasion.startDate}</span> : null}
                      {occasion.endDate ? <span>إلى {occasion.endDate}</span> : null}
                    </div>
                  </div>
                  <ButtonLink href={`/admin/occasions/${occasion.id}`} size="sm">تحرير</ButtonLink>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState title="لا توجد مناسبات" description="أضف أول مناسبة لتنظيم الأدعية زمنيًا أو موضوعيًا." />
        )}
      </div>
    </AdminShell>
  );
}
