import type { Metadata } from "next";
import { CategoryCard } from "@/components/categories/category-card";
import { PageHeader } from "@/components/ui/page-header";
import { listPublicCategories } from "@/server/queries/public-content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "تصنيفات الأدعية",
  description: "استعرض تصنيفات الأدعية مثل الأدعية القرآنية والنبوية والرزق والفرج والمغفرة والشفاء والوالدين.",
  alternates: { canonical: "/categories" },
};

export default async function CategoriesPage() {
  const categories = await listPublicCategories();

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-14 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="التصنيفات"
        title="تصفح الأدعية حسب الموضوع"
        description="تصنيفات مكتبة الأدعية مع عدد الأدعية المنشورة المرتبطة بكل تصنيف."
      />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => (
          <CategoryCard key={category.id} category={category} />
        ))}
      </div>
    </div>
  );
}
