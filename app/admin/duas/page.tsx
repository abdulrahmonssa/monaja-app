import type { Metadata } from "next";
import Link from "next/link";
import { CircleCheck, FilePenLine, Plus, Search } from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { adminInputClasses } from "@/components/admin/form-primitives";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { duaTypeLabels, verificationStatusLabels } from "@/lib/labels";
import type { DuaType, VerificationStatus } from "@/lib/types";
import { requireAdmin } from "@/server/auth/session";
import { listAdminDuas } from "@/server/queries/admin-content";

export const metadata: Metadata = {
  title: "إدارة الأدعية",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

interface AdminDuasPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function adminDuaHref(page: number, values: { query: string; type: string; status: string; published: string }) {
  const params = new URLSearchParams();
  if (values.query) params.set("q", values.query);
  if (values.type) params.set("type", values.type);
  if (values.status) params.set("status", values.status);
  if (values.published) params.set("published", values.published);
  if (page > 1) params.set("page", String(page));
  const queryString = params.toString();
  return queryString ? `/admin/duas?${queryString}` : "/admin/duas";
}

export default async function AdminDuasPage({ searchParams }: AdminDuasPageProps) {
  const admin = await requireAdmin();
  const params = await searchParams;
  const query = firstValue(params.q)?.trim() ?? "";
  const type = firstValue(params.type) ?? "";
  const status = firstValue(params.status) ?? "";
  const published = firstValue(params.published) ?? "";
  const page = Math.max(1, Number.parseInt(firstValue(params.page) ?? "1", 10) || 1);
  const values = { query, type, status, published };
  const duaPage = await listAdminDuas({ query, type, status, published, page, pageSize: 20 });

  return (
    <AdminShell admin={admin} active="duas">
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-sage-700">المحتوى</p>
            <h2 className="mt-1 text-3xl font-bold text-charcoal-900">إدارة الأدعية</h2>
            <p className="mt-2 leading-7 text-charcoal-600">ابحث وحرر وانشر الأدعية مع ربطها بالتصنيفات والمناسبات.</p>
          </div>
          <ButtonLink href="/admin/duas/new">
            <Plus className="size-4" aria-hidden="true" />
            إضافة دعاء
          </ButtonLink>
        </div>

        {params.saved ? <div className="rounded-2xl border border-sage-300 bg-sage-100 px-4 py-3 text-sm font-semibold text-sage-800">تم حفظ التعديلات بنجاح.</div> : null}
        {params.deleted ? <div className="rounded-2xl border border-sage-300 bg-sage-100 px-4 py-3 text-sm font-semibold text-sage-800">تم حذف السجل بنجاح.</div> : null}

        <Card className="p-4">
          <form className="grid gap-3 lg:grid-cols-[1.4fr_0.8fr_0.8fr_0.8fr_auto]" role="search">
            <label className="sr-only" htmlFor="admin-dua-search">بحث في الأدعية</label>
            <input id="admin-dua-search" name="q" type="search" defaultValue={query} placeholder="ابحث في النص أو المصدر أو الرابط…" className={adminInputClasses} />

            <label className="sr-only" htmlFor="type-filter">نوع الدعاء</label>
            <select id="type-filter" name="type" defaultValue={type} className={adminInputClasses}>
              <option value="">كل الأنواع</option>
              {(Object.keys(duaTypeLabels) as DuaType[]).map((item) => <option key={item} value={item}>{duaTypeLabels[item]}</option>)}
            </select>

            <label className="sr-only" htmlFor="status-filter">حالة التوثيق</label>
            <select id="status-filter" name="status" defaultValue={status} className={adminInputClasses}>
              <option value="">كل الحالات</option>
              {(Object.keys(verificationStatusLabels) as VerificationStatus[]).map((item) => <option key={item} value={item}>{verificationStatusLabels[item]}</option>)}
            </select>

            <label className="sr-only" htmlFor="published-filter">حالة النشر</label>
            <select id="published-filter" name="published" defaultValue={published} className={adminInputClasses}>
              <option value="">الكل</option>
              <option value="true">منشور</option>
              <option value="false">غير منشور</option>
            </select>

            <Button type="submit">
              <Search className="size-4" aria-hidden="true" />
              بحث
            </Button>
          </form>
        </Card>

        <div className="flex items-center justify-between text-sm font-semibold text-charcoal-600">
          <p>{duaPage.total} سجلًا</p>
          <p>صفحة {duaPage.page} من {duaPage.totalPages}</p>
        </div>

        {duaPage.items.length ? (
          <div className="space-y-4">
            {duaPage.items.map((dua) => (
              <Card key={dua.id} className="p-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={dua.published ? "sage" : "neutral"}>
                        {dua.published ? <CircleCheck className="size-3.5" aria-hidden="true" /> : <FilePenLine className="size-3.5" aria-hidden="true" />}
                        {dua.published ? "منشور" : "غير منشور"}
                      </Badge>
                      <Badge tone="beige">{duaTypeLabels[dua.type]}</Badge>
                      <Badge tone="neutral">{verificationStatusLabels[dua.verificationStatus]}</Badge>
                      {dua.featured ? <Badge tone="sage">مميز</Badge> : null}
                      {dua.externalId ? <Badge tone="neutral">مستورد</Badge> : <Badge tone="sage">يدوي</Badge>}
                    </div>
                    <p className="mt-4 line-clamp-3 leading-8 text-charcoal-900">{dua.text}</p>
                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-charcoal-500">
                      <span dir="ltr">{dua.slug}</span>
                      {dua.source ? <span>{dua.source}{dua.sourceReference ? ` — ${dua.sourceReference}` : ""}</span> : null}
                      <span>{dua.duaCategories.length} تصنيفًا</span>
                      <span>{dua.duaOccasions.length} مناسبة</span>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2">
                    {dua.published ? <ButtonLink href={`/duas/${dua.slug}`} variant="outline" size="sm">عرض عام</ButtonLink> : null}
                    <ButtonLink href={`/admin/duas/${dua.id}`} size="sm">تحرير</ButtonLink>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState title="لا توجد نتائج" description="جرّب تعديل البحث أو المرشحات، أو أضف دعاءً جديدًا." />
        )}

        {duaPage.totalPages > 1 ? (
          <nav className="flex items-center justify-center gap-3" aria-label="ترقيم صفحات الأدعية الإدارية">
            {duaPage.page > 1 ? <Link className="rounded-full border border-sage-300 px-4 py-2 text-sm font-semibold text-sage-700" href={adminDuaHref(duaPage.page - 1, values)}>السابق</Link> : null}
            <span className="text-sm font-semibold text-charcoal-600">{duaPage.page} / {duaPage.totalPages}</span>
            {duaPage.page < duaPage.totalPages ? <Link className="rounded-full border border-sage-300 px-4 py-2 text-sm font-semibold text-sage-700" href={adminDuaHref(duaPage.page + 1, values)}>التالي</Link> : null}
          </nav>
        ) : null}
      </div>
    </AdminShell>
  );
}
