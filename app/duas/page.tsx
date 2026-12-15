import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { DuaMasonryGrid } from "@/components/duas/dua-masonry-grid";
import { Button, ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";
import { duaTypeLabels } from "@/lib/labels";
import type { DuaType } from "@/lib/types";
import { listPublicCategories, listPublicDuas, listPublicOccasions } from "@/server/queries/public-content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "كل الأدعية",
  description: "تصفح مكتبة الأدعية الإسلامية وابحث حسب النص أو التصنيف أو المناسبة أو نوع الدعاء.",
  alternates: { canonical: "/duas" },
};

interface DuasPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function pageHref(page: number, values: { query: string; category: string; occasion: string; type: string }) {
  const params = new URLSearchParams();
  if (values.query) params.set("q", values.query);
  if (values.category) params.set("category", values.category);
  if (values.occasion) params.set("occasion", values.occasion);
  if (values.type) params.set("type", values.type);
  if (page > 1) params.set("page", String(page));
  const queryString = params.toString();
  return queryString ? `/duas?${queryString}` : "/duas";
}

function PaginationLink({ page, values, children, disabled = false }: { page: number; values: { query: string; category: string; occasion: string; type: string }; children: string; disabled?: boolean }) {
  if (disabled) {
    return <span className="rounded-full px-4 py-2 text-sm font-semibold text-charcoal-600/50">{children}</span>;
  }

  return (
    <Link href={pageHref(page, values)} className="rounded-full border border-sage-300 px-4 py-2 text-sm font-semibold text-sage-700 transition hover:bg-sage-100">
      {children}
    </Link>
  );
}

export default async function DuasPage({ searchParams }: DuasPageProps) {
  const params = await searchParams;
  const query = firstValue(params.q)?.trim() ?? "";
  const category = firstValue(params.category) ?? "";
  const occasion = firstValue(params.occasion) ?? "";
  const type = firstValue(params.type) ?? "";
  const page = Math.max(1, Number.parseInt(firstValue(params.page) ?? "1", 10) || 1);
  const values = { query, category, occasion, type };

  const [duaPage, categories, occasions] = await Promise.all([
    listPublicDuas({ query, category, occasion, type, page, pageSize: 12 }),
    listPublicCategories(),
    listPublicOccasions(),
  ]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-14 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="مكتبة الأدعية"
        title="تصفح الأدعية المنشورة"
        description="ابحث في الأدعية العامة أو رشّح النتائج حسب التصنيف والمناسبة ونوع الدعاء. أما الأذكار المقيدة بوقت أو هيئة فهي محفوظة في مكتبة الأذكار حتى لا يتكرر المحتوى."
      >
        <ButtonLink href="/azkar" variant="outline" size="sm">استعراض مكتبة الأذكار</ButtonLink>
      </PageHeader>

      <form className="mb-8 grid gap-3 rounded-[var(--radius-card)] border border-sage-200 bg-white/75 p-4 shadow-sm md:grid-cols-[1.4fr_1fr_1fr_1fr_auto]" role="search">
        <label className="sr-only" htmlFor="dua-search">ابحث في الأدعية</label>
        <input
          id="dua-search"
          name="q"
          type="search"
          defaultValue={query}
          placeholder="ابحث في نص الدعاء أو المصدر…"
          className="rounded-full border border-sage-200 bg-cream-50 px-4 py-2.5 text-charcoal-900 placeholder:text-charcoal-600/70"
        />

        <label className="sr-only" htmlFor="category-filter">التصنيف</label>
        <Select
          id="category-filter"
          name="category"
          defaultValue={category}
          ariaLabel="تصفية حسب التصنيف"
          options={[
            { value: "", label: "كل التصنيفات" },
            ...categories.map((item) => ({ value: item.slug, label: item.name })),
          ]}
        />

        <label className="sr-only" htmlFor="occasion-filter">المناسبة</label>
        <Select
          id="occasion-filter"
          name="occasion"
          defaultValue={occasion}
          ariaLabel="تصفية حسب المناسبة"
          options={[
            { value: "", label: "كل المناسبات" },
            ...occasions.map((item) => ({ value: item.slug, label: item.name })),
          ]}
        />

        <label className="sr-only" htmlFor="type-filter">نوع الدعاء</label>
        <Select
          id="type-filter"
          name="type"
          defaultValue={type}
          ariaLabel="تصفية حسب نوع الدعاء"
          options={[
            { value: "", label: "كل الأنواع" },
            ...(Object.keys(duaTypeLabels) as DuaType[]).map((item) => ({ value: item, label: duaTypeLabels[item] })),
          ]}
        />

        <Button type="submit" size="md">
          <Search className="size-4" aria-hidden="true" />
          بحث
        </Button>
      </form>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 text-sm text-charcoal-600">
        <p>عدد النتائج: <span className="font-bold text-charcoal-900">{duaPage.total}</span></p>
        {(query || category || occasion || type) ? <Link href="/duas" className="font-semibold text-sage-700 hover:text-sage-600">إزالة كل المرشحات</Link> : null}
      </div>

      {duaPage.items.length ? (
        <>
          <DuaMasonryGrid duas={duaPage.items} />

          {duaPage.totalPages > 1 ? (
            <nav className="mt-8 flex flex-wrap items-center justify-center gap-2" aria-label="ترقيم الصفحات">
              <PaginationLink page={duaPage.page - 1} values={values} disabled={duaPage.page <= 1}>السابق</PaginationLink>
              <span className="rounded-full bg-sage-100 px-4 py-2 text-sm font-semibold text-sage-700">
                صفحة {duaPage.page} من {duaPage.totalPages}
              </span>
              <PaginationLink page={duaPage.page + 1} values={values} disabled={duaPage.page >= duaPage.totalPages}>التالي</PaginationLink>
            </nav>
          ) : null}
        </>
      ) : (
        <EmptyState title="لا توجد نتائج" description="جرّب تعديل كلمة البحث أو إزالة بعض المرشحات." />
      )}
    </div>
  );
}
