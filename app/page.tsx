import Link from "next/link";
import { HeroSection } from "@/components/home/hero-section";
import { PrayerTimesCard } from "@/components/home/prayer-times-card";
import { CategoryCard } from "@/components/categories/category-card";
import { DuaCard } from "@/components/duas/dua-card";
import { DuaMasonryGrid } from "@/components/duas/dua-masonry-grid";
import { OccasionCard } from "@/components/occasions/occasion-card";
import { EmptyState } from "@/components/ui/empty-state";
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
