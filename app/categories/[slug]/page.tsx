import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DuaMasonryGrid } from "@/components/duas/dua-masonry-grid";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { getPublicCategory, listPublicDuas } from "@/server/queries/public-content";

export const dynamic = "force-dynamic";

interface CategoryDetailsPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function categoryPageHref(slug: string, page: number) {
  return page > 1 ? `/categories/${slug}?page=${page}` : `/categories/${slug}`;
}

export async function generateMetadata({ params }: CategoryDetailsPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await getPublicCategory(slug);

  if (!category) {
    return { title: "التصنيف غير موجود" };
  }

  return {
    title: category.name,
    description: category.description ?? `أدعية مصنفة ضمن ${category.name}`,
    alternates: { canonical: `/categories/${category.slug}` },
  };
}

export default async function CategoryDetailsPage({ params, searchParams }: CategoryDetailsPageProps) {
  const [{ slug }, queryParams] = await Promise.all([params, searchParams]);
  const category = await getPublicCategory(slug);

  if (!category) {
    notFound();
  }

  const page = Math.max(1, Number.parseInt(firstValue(queryParams.page) ?? "1", 10) || 1);
  const duaPage = await listPublicDuas({ category: category.slug, page, pageSize: 12 });

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-14 sm:px-6 lg:px-8">
      <PageHeader eyebrow="تصنيف" title={category.name} description={category.description ?? undefined}>
        <ButtonLink href="/categories" variant="ghost" size="sm">كل التصنيفات</ButtonLink>
      </PageHeader>

      {duaPage.items.length ? (
        <>
          <DuaMasonryGrid duas={duaPage.items} />
          {duaPage.totalPages > 1 ? (
            <nav className="mt-8 flex flex-wrap items-center justify-center gap-2" aria-label="ترقيم الصفحات">
              {duaPage.page > 1 ? <Link className="rounded-full border border-sage-300 px-4 py-2 text-sm font-semibold text-sage-700" href={categoryPageHref(category.slug, duaPage.page - 1)}>السابق</Link> : null}
              <span className="rounded-full bg-sage-100 px-4 py-2 text-sm font-semibold text-sage-700">صفحة {duaPage.page} من {duaPage.totalPages}</span>
              {duaPage.page < duaPage.totalPages ? <Link className="rounded-full border border-sage-300 px-4 py-2 text-sm font-semibold text-sage-700" href={categoryPageHref(category.slug, duaPage.page + 1)}>التالي</Link> : null}
            </nav>
          ) : null}
        </>
      ) : (
        <EmptyState title="لا توجد أدعية منشورة هنا بعد" description="سيظهر المحتوى في هذا التصنيف بعد إضافة أدعية منشورة وربطها به." />
      )}
    </div>
  );
}
