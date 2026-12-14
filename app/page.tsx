import Link from "next/link";
import { ArrowLeft, Sunrise } from "lucide-react";
import { HeroSection } from "@/components/home/hero-section";
import { PrayerTimesCard } from "@/components/home/prayer-times-card";
import { CategoryCard } from "@/components/categories/category-card";
import { DuaCard } from "@/components/duas/dua-card";
import { DuaMasonryGrid } from "@/components/duas/dua-masonry-grid";
import { OccasionCard } from "@/components/occasions/occasion-card";
import { EmptyState } from "@/components/ui/empty-state";
import { azkarEntries, azkarGroups } from "@/lib/import/azkar";
import { getRandomPublicDua, listPublicCategories, listPublicDuas, listPublicOccasions } from "@/server/queries/public-content";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [featuredDua, latestResult, categories, occasions] = await Promise.all([
    getRandomPublicDua(),
    listPublicDuas({ page: 1, pageSize: 3 }),
    listPublicCategories(),
    listPublicOccasions(),
  ]);
  const displayedFeaturedDua = featuredDua ?? latestResult.items[0] ?? null;

  return (
    <>
      <HeroSection />

      <div className="relative z-10 mx-auto -mt-8 w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <PrayerTimesCard />

        <section className="mt-5 rounded-[2rem] border border-sage-200/80 bg-white/85 p-5 shadow-soft backdrop-blur" aria-labelledby="home-azkar">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-sage-600 text-cream-50">
                <Sunrise className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 id="home-azkar" className="text-xl font-bold text-charcoal-900">ورد اليوم من الأذكار</h2>
                <p className="mt-1 leading-7 text-charcoal-600">{azkarEntries.length} ذكرًا في {azkarGroups.length} مجموعة، مع عداد للتكرار وحفظ تلقائي للتقدم على جهازك.</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/azkar/morning" className="rounded-full bg-sage-600 px-5 py-2.5 text-sm font-semibold text-cream-50 transition hover:bg-sage-700 focus-visible:outline-2 focus-visible:outline-offset-2">أذكار الصباح</Link>
              <Link href="/azkar/evening" className="rounded-full bg-cream-200 px-5 py-2.5 text-sm font-semibold text-charcoal-800 transition hover:bg-beige-200 focus-visible:outline-2 focus-visible:outline-offset-2">أذكار المساء</Link>
              <Link href="/azkar" className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold text-sage-700 transition hover:bg-sage-100 focus-visible:outline-2 focus-visible:outline-offset-2">
                كل الأذكار
                <ArrowLeft className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </div>

      <section className="mx-auto w-full max-w-6xl px-4 pb-10 pt-8 sm:px-6 lg:px-8" aria-labelledby="featured-dua">
        <div className="mb-6">
          <p className="text-sm font-semibold text-sage-700">دعاء مميز</p>
          <h2 id="featured-dua" className="text-2xl font-bold text-charcoal-900 sm:text-3xl">دعاء مختار للزوار</h2>
        </div>
        {displayedFeaturedDua ? (
          <DuaCard dua={displayedFeaturedDua} />
        ) : (
          <EmptyState title="لا يوجد دعاء مميز بعد" description="أضف أدعية منشورة إلى قاعدة البيانات ليظهر هنا دعاء جديد مع كل زيارة." />
        )}
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8" aria-labelledby="home-categories">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-sage-700">التصنيفات</p>
            <h2 id="home-categories" className="text-2xl font-bold text-charcoal-900 sm:text-3xl">تصفح حسب موضوع الدعاء</h2>
          </div>
          <Link href="/categories" className="font-semibold text-sage-700 hover:text-sage-600">كل التصنيفات</Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.slice(0, 6).map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8" aria-labelledby="home-occasions">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-sage-700">المناسبات</p>
            <h2 id="home-occasions" className="text-2xl font-bold text-charcoal-900 sm:text-3xl">أدعية حسب المناسبات الإسلامية</h2>
          </div>
          <Link href="/occasions" className="font-semibold text-sage-700 hover:text-sage-600">كل المناسبات</Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {occasions.slice(0, 6).map((occasion) => (
            <OccasionCard key={occasion.id} occasion={occasion} />
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8" aria-labelledby="latest-duas">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-sage-700">الأحدث</p>
            <h2 id="latest-duas" className="text-2xl font-bold text-charcoal-900 sm:text-3xl">أحدث الأدعية المنشورة</h2>
          </div>
          <Link href="/duas" className="font-semibold text-sage-700 hover:text-sage-600">كل الأدعية</Link>
        </div>
        {latestResult.items.length ? (
          <DuaMasonryGrid duas={latestResult.items} compact columns="three" />
        ) : (
          <EmptyState title="لا توجد أدعية منشورة بعد" description="ستظهر الأدعية هنا بعد استيراد البيانات ونشرها." />
        )}
      </section>
    </>
  );
}
