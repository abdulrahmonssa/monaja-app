import type { Metadata } from "next";
import { DuaImageEditor } from "@/components/image-generator/dua-image-editor";
import { PageHeader } from "@/components/ui/page-header";
import { backgrounds } from "@/lib/data/backgrounds";
import { getPublicDuaBySlug } from "@/server/queries/public-content";

export const metadata: Metadata = {
  title: "إنشاء دعاء كصورة",
  description: "صمّم دعاءك بهدوء واختر الخلفية والخط والمقاس، ثم نزّل صورة واضحة جاهزة للمشاركة.",
  alternates: { canonical: "/create" },
};

export const dynamic = "force-dynamic";

interface CreatePageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function CreatePage({ searchParams }: CreatePageProps) {
  const params = await searchParams;
  const textParam = firstValue(params.text)?.slice(0, 700) ?? "";
  const duaSlug = firstValue(params.dua);
  const dua = !textParam && duaSlug ? await getPublicDuaBySlug(duaSlug) : null;
  const initialText = textParam || dua?.text || "";

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-14 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="أداة إنشاء الصور"
        title="أنشئ دعاءك كصورة قابلة للمشاركة"
        description="اكتب الدعاء، واختر الخلفية والخط والمقاس، ثم نزّل صورة واضحة جاهزة للمشاركة — كل ذلك داخل متصفحك."
      />
      <DuaImageEditor initialText={initialText} backgrounds={backgrounds.filter((item) => item.active)} />
    </div>
  );
}
