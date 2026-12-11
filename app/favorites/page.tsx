import type { Metadata } from "next";
import { FavoritesList } from "@/components/favorites/favorites-list";
import { PageHeader } from "@/components/ui/page-header";
import { listPublicDuas } from "@/server/queries/public-content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "الأدعية المفضلة",
  description: "الأدعية التي حفظتها في المفضلة على هذا الجهاز دون الحاجة إلى تسجيل حساب.",
  alternates: { canonical: "/favorites" },
};

export default async function FavoritesPage() {
  const result = await listPublicDuas({ page: 1, pageSize: 500 });

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-14 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="المفضلة"
        title="الأدعية المحفوظة على جهازك"
        description="تُخزن المفضلة محليًا في متصفحك فقط، ولا ترتبط بحساب أو قاعدة بيانات."
      />
      <FavoritesList duas={result.items} />
    </div>
  );
}
