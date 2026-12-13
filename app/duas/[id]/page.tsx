import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ImageDown } from "lucide-react";
import { CopyDuaButton } from "@/components/duas/copy-dua-button";
import { DuaMasonryGrid } from "@/components/duas/dua-masonry-grid";
import { FavoriteDuaButton } from "@/components/duas/favorite-dua-button";
import { ShareDuaButton } from "@/components/duas/share-dua-button";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { duaTypeLabels, verificationStatusLabels } from "@/lib/labels";
import { getPublicDuaBySlug, getSimilarPublicDuas } from "@/server/queries/public-content";

export const dynamic = "force-dynamic";

interface DuaDetailsPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: DuaDetailsPageProps): Promise<Metadata> {
  const { id } = await params;
  const dua = await getPublicDuaBySlug(id);

  if (!dua) {
    return { title: "الدعاء غير موجود" };
  }

  return {
    title: `دعاء — ${dua.text.slice(0, 45)}`,
    description: dua.text,
    alternates: { canonical: `/duas/${dua.slug}` },
    openGraph: {
      title: "دعاء من مكتبة دعاء",
      description: dua.text,
    },
  };
}

export default async function DuaDetailsPage({ params }: DuaDetailsPageProps) {
  const { id } = await params;
  const dua = await getPublicDuaBySlug(id);

  if (!dua) {
    notFound();
  }

  const similarDuas = await getSimilarPublicDuas(dua, 2);

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="sage">{duaTypeLabels[dua.type]}</Badge>
          {dua.categories.map((category) => (
            <Link key={category.slug} href={`/categories/${category.slug}`}>
              <Badge tone="beige">{category.name}</Badge>
            </Link>
          ))}
        </div>
        <ButtonLink href="/duas" variant="ghost" size="sm">عودة إلى الأدعية</ButtonLink>
      </div>

      <Card className="space-y-8 p-6 sm:p-10">
        <blockquote>
          <p className="font-naskh text-3xl leading-[2.3] text-charcoal-900 sm:text-4xl">{dua.text}</p>
        </blockquote>

        <div className="grid gap-4 border-y border-sage-200 py-6 text-charcoal-700 sm:grid-cols-2">
          <div>
            <p className="font-semibold text-charcoal-900">المصدر</p>
            <p>{dua.source ? `${dua.source}${dua.sourceReference ? ` — ${dua.sourceReference}` : ""}` : "لا يوجد مصدر تفصيلي"}</p>
          </div>
          <div>
            <p className="font-semibold text-charcoal-900">التوثيق</p>
            <p>
              {verificationStatusLabels[dua.verificationStatus]}
              {dua.hadithGrade ? ` — ${dua.hadithGrade}` : ""}
            </p>
            {dua.gradingAuthority ? <p className="mt-1 text-sm text-charcoal-500">بحسب: {dua.gradingAuthority}</p> : null}
          </div>
          <div>
            <p className="font-semibold text-charcoal-900">المناسبات</p>
            <p>{dua.occasions.length ? dua.occasions.map((occasion) => occasion.name).join("، ") : "لا توجد مناسبات مرتبطة حاليًا"}</p>
          </div>
          {dua.repeatCount > 1 ? (
            <div>
              <p className="font-semibold text-charcoal-900">التكرار</p>
              <p>{dua.repeatCount} مرات</p>
            </div>
          ) : null}
        </div>

        {dua.editorialNotes ? (
          <div className="rounded-3xl border border-sage-200 bg-cream-100/70 p-5 leading-8 text-charcoal-700">
            <p className="font-semibold text-charcoal-900">ملاحظة تحريرية</p>
            <p className="mt-2">{dua.editorialNotes}</p>
          </div>
        ) : null}

        <div className="flex flex-wrap gap-3">
          <CopyDuaButton text={dua.text} />
          <ShareDuaButton slug={dua.slug} text={dua.text} />
          <FavoriteDuaButton slug={dua.slug} />
          <ButtonLink href={`/create?dua=${dua.slug}`} variant="secondary">
            <ImageDown className="size-4" aria-hidden="true" />
            إنشاء صورة من الدعاء
          </ButtonLink>
        </div>
      </Card>

      {similarDuas.length ? (
        <section className="mt-12" aria-labelledby="similar-duas">
          <h2 id="similar-duas" className="mb-5 text-2xl font-bold text-charcoal-900">أدعية مشابهة</h2>
          <DuaMasonryGrid duas={similarDuas} compact />
        </section>
      ) : null}
    </div>
  );
}
