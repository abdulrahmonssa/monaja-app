import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DuaMasonryGrid } from "@/components/duas/dua-masonry-grid";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { getPublicOccasion, listPublicDuas } from "@/server/queries/public-content";

export const dynamic = "force-dynamic";

interface OccasionDetailsPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function occasionPageHref(slug: string, page: number) {
  return page > 1 ? `/occasions/${slug}?page=${page}` : `/occasions/${slug}`;
}

export async function generateMetadata({ params }: OccasionDetailsPageProps): Promise<Metadata> {
  const { slug } = await params;
  const occasion = await getPublicOccasion(slug);

  if (!occasion) {
    return { title: "المناسبة غير موجودة" };
  }

  return {
    title: occasion.name,
    description: occasion.description ?? `أدعية مناسبة لمناسبة ${occasion.name}`,
    alternates: { canonical: `/occasions/${occasion.slug}` },
  };
}

export default async function OccasionDetailsPage({ params, searchParams }: OccasionDetailsPageProps) {
  const [{ slug }, queryParams] = await Promise.all([params, searchParams]);
  const occasion = await getPublicOccasion(slug);

  if (!occasion) {
    notFound();
  }

  const page = Math.max(1, Number.parseInt(firstValue(queryParams.page) ?? "1", 10) || 1);
  const duaPage = await listPublicDuas({ occasion: occasion.slug, page, pageSize: 12 });

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-14 sm:px-6 lg:px-8">
      <PageHeader eyebrow="مناسبة إسلامية" title={occasion.name} description={occasion.description ?? undefined}>
        <ButtonLink href="/occasions" variant="ghost" size="sm">كل المناسبات</ButtonLink>
      </PageHeader>

      {duaPage.items.length ? (
        <>
          <DuaMasonryGrid duas={duaPage.items} />
          {duaPage.totalPages > 1 ? (
            <nav className="mt-8 flex flex-wrap items-center justify-center gap-2" aria-label="ترقيم الصفحات">
              {duaPage.page > 1 ? <Link className="rounded-full border border-sage-300 px-4 py-2 text-sm font-semibold text-sage-700" href={occasionPageHref(occasion.slug, duaPage.page - 1)}>السابق</Link> : null}
              <span className="rounded-full bg-sage-100 px-4 py-2 text-sm font-semibold text-sage-700">صفحة {duaPage.page} من {duaPage.totalPages}</span>
              {duaPage.page < duaPage.totalPages ? <Link className="rounded-full border border-sage-300 px-4 py-2 text-sm font-semibold text-sage-700" href={occasionPageHref(occasion.slug, duaPage.page + 1)}>التالي</Link> : null}
            </nav>
          ) : null}
        </>
      ) : (
        <EmptyState title="لا توجد أدعية مرتبطة بعد" description="ستظهر الأدعية هنا بعد ربطها بهذه المناسبة من لوحة التحكم." />
      )}
    </div>
  );
}
