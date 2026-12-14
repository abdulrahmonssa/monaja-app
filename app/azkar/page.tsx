import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Database, Sunrise, Sunset } from "lucide-react";
import { AzkarGroupCard } from "@/components/azkar/azkar-group-card";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { azkarEntries, azkarGroups } from "@/lib/import/azkar";

export const metadata: Metadata = {
  title: "الأذكار",
  description: "مكتبة أذكار منظمة للصباح والمساء والنوم والصلاة والسفر وغيرها، مع عداد تكرار وتتبع تقدم واضح.",
  alternates: { canonical: "/azkar" },
};

export default function AzkarPage() {
  const totalRepetitions = azkarEntries.reduce((total, entry) => total + entry.repeatCount, 0);
  const morning = azkarGroups.find((group) => group.slug === "morning");
  const evening = azkarGroups.find((group) => group.slug === "evening");

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-14 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="الأذكار"
        title="أذكار يومك في مكان واحد هادئ"
        description="أذكار الصباح والمساء والنوم والصلاة والسفر وغيرها، مرتبة في أبواب واضحة مع عداد لكل ذكر وحفظ تلقائي للتقدم على جهازك."
      />

      <div className="mb-8 grid gap-4 md:grid-cols-3">
        <Card className="p-5">
          <p className="text-sm font-semibold text-charcoal-600">إجمالي الأذكار</p>
          <p className="mt-2 text-3xl font-bold text-charcoal-900">{azkarEntries.length}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm font-semibold text-charcoal-600">مجموعات منظمة</p>
          <p className="mt-2 text-3xl font-bold text-charcoal-900">{azkarGroups.length}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm font-semibold text-charcoal-600">تكرارات قابلة للمتابعة</p>
          <p className="mt-2 text-3xl font-bold text-charcoal-900">{totalRepetitions}</p>
        </Card>
      </div>

      {morning && evening ? (
        <section className="mb-10 grid gap-5 md:grid-cols-2" aria-labelledby="daily-azkar">
          <h2 id="daily-azkar" className="sr-only">ورد الصباح والمساء</h2>
          {[
            { group: morning, icon: Sunrise, label: "ابدأ ورد الصباح" },
            { group: evening, icon: Sunset, label: "ابدأ ورد المساء" },
          ].map(({ group, icon: Icon, label }) => (
            <Link key={group.slug} href={`/azkar/${group.slug}`} className="group rounded-4xl focus-visible:outline-2 focus-visible:outline-offset-4">
              <div className="flex h-full flex-col gap-4 rounded-4xl border border-sage-200 bg-white/85 p-6 shadow-soft transition group-hover:-translate-y-1 group-hover:border-sage-300">
                <div className="flex items-center justify-between gap-3">
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-sage-600 text-cream-50">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="rounded-full bg-sage-100 px-3 py-1 text-xs font-bold text-sage-700">الأذكار: {group.entryCount}</span>
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-charcoal-900">{group.name}</h3>
                  <p className="mt-2 leading-7 text-charcoal-600">{group.description}</p>
                </div>
                <span className="mt-auto inline-flex items-center gap-2 font-semibold text-sage-700">
                  {label}
                  <ArrowLeft className="size-4 transition group-hover:-translate-x-1" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </section>
      ) : null}

      <section aria-labelledby="azkar-groups">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-sage-700">التصنيفات</p>
            <h2 id="azkar-groups" className="text-2xl font-bold text-charcoal-900 sm:text-3xl">تصفح الأذكار حسب الحال والمناسبة</h2>
          </div>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {azkarGroups.map((group) => (
            <AzkarGroupCard key={group.slug} group={group} />
          ))}
        </div>
      </section>

      <div className="mt-10 flex gap-3 rounded-4xl border border-beige-200 bg-cream-100/80 p-5 text-sm leading-7 text-charcoal-700">
        <Database className="mt-1 size-5 shrink-0 text-sage-700" aria-hidden="true" />
        <p>
          بيانات الأذكار محفوظة في نموذج مستقل داخل التطبيق من لقطة open-azkar الثابتة، بدل خلطها بمكتبة الأدعية التحريرية. يعمل التتبع محليًا على جهازك دون حساب، ويُصفَّر مع بداية يوم جديد.
        </p>
      </div>
    </div>
  );
}
