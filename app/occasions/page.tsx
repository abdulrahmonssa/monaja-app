import type { Metadata } from "next";
import { OccasionCard } from "@/components/occasions/occasion-card";
import { PageHeader } from "@/components/ui/page-header";
import { listPublicOccasions } from "@/server/queries/public-content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "المناسبات الإسلامية",
  description: "أدعية مرتبطة برمضان والعيدين ويوم عرفة وليلة القدر ويوم الجمعة وغيرها.",
  alternates: { canonical: "/occasions" },
};

export default async function OccasionsPage() {
  const occasions = await listPublicOccasions();

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-14 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="المناسبات"
        title="أدعية حسب المناسبات الإسلامية"
        description="تُعرض المواعيد بحسب تقويم أم القرى مع إمكانية ضبط موعد مخصص من لوحة التحكم؛ قد يختلف التثبت العملي باختلاف رؤية الهلال."
      />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {occasions.map((occasion) => (
          <OccasionCard key={occasion.id} occasion={occasion} />
        ))}
      </div>
    </div>
  );
}
