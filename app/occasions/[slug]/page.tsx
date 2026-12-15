import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays } from "lucide-react";
import { DuaMasonryGrid } from "@/components/duas/dua-masonry-grid";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { getOccasionTiming } from "@/lib/occasion-timing";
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

const azkarLinksByOccasion: Record<string, { href: string; label: string }> = {
  arafah: { href: "/azkar/hajj", label: "أذكار الحج ويوم عرفة" },
  "eid-al-adha": { href: "/azkar/hajj", label: "أذكار الحج والعيد" },
};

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
  const timing = getOccasionTiming(occasion);
  const azkarLink = azkarLinksByOccasion[occasion.slug] ?? { href: "/azkar", label: "مكتبة الأذكار" };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-14 sm:px-6 lg:px-8">
      <PageHeader eyebrow="مناسبة إسلامية" title={occasion.name} description={occasion.description ?? undefined}>
        <ButtonLink href="/occasions" variant="ghost" size="sm">كل المناسبات</ButtonLink>
      </PageHeader>

      {timing ? (
        <section aria-label="موعد المناسبة" className="mb-8 rounded-[2rem] border border-sage-200 bg-white/85 p-5 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-sage-100 text-sage-700">
              <CalendarDays className="size-5" aria-hidden="true" />
            </span>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-charcoal-900">{timing.statusLabel}</h2>
                {timing.isManual ? <span className="rounded-full bg-beige-100 px-3 py-1 text-xs font-bold text-charcoal-700">موعد مخصص</span> : null}
              </div>
              <p className="font-semibold leading-7 text-charcoal-800">{timing.hijriLabel}</p>
              {timing.gregorianLabel ? <p className="text-sm leading-6 text-charcoal-600">ميلاديًا تقريبًا: {timing.gregorianLabel}</p> : null}
              <p className="text-sm leading-6 text-charcoal-600">{timing.note}</p>
            </div>
          </div>
        </section>
      ) : null}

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
        <EmptyState
          title="لا توجد أدعية عامة مرتبطة هنا"
          description="تُعرض الأذكار والصيغ المقيدة في مكتبة الأذكار حتى لا يتكرر المحتوى، وستظهر هنا الأدعية العامة المستقلة عند اعتمادها."
          action={<ButtonLink href={azkarLink.href} variant="outline" size="sm">استعراض {azkarLink.label}</ButtonLink>}
        />
      )}
    </div>
  );
}
