import type { Metadata } from "next";
import Link from "next/link";
import { HeartHandshake } from "lucide-react";
import { duaAcceptanceBarriers, duaReassurance } from "@/lib/data/dua-barriers";
import { BarrierCard } from "@/components/dua-barriers/barrier-card";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = {
  title: "موانع إجابة الدعاء",
  description:
    "دليل هادئ وموثق لأبرز موانع إجابة الدعاء، مع أدلتها من القرآن الكريم والسنة الصحيحة ومراجعتها العملية دون يأس أو تقصير.",
  alternates: { canonical: "/dua-barriers" },
};

export default function DuaBarriersPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-20 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="مراجعة هادئة للقلب"
        title="موانع إجابة الدعاء"
        description="صفحة تجمع أبرز ما ورد فيه نص صريح أو دلالة قوية من موانع إجابة الدعاء، مع الدليل والمرجع وخطوة عملية للمراجعة. ليست دعوة لليأس، بل دعوة للتوبة وحسن التوجه إلى الله."
      />

      <p className="mb-5 rounded-3xl border border-beige-200 bg-beige-100/60 px-5 py-4 text-sm leading-7 text-charcoal-700">
        منهجية الصفحة: الأدلة المختارة من القرآن أو من أحاديث صحيحة/حسنة، مع بيان الدرجة خارج الصحيحين عند الحاجة، ولا يُستدل بحديث ضعيف استقلالًا. نصوص الأحاديث المعروضة مقتطفات متن مرتبطة بمراجعها.
      </p>

      <nav aria-label="فهرس موانع إجابة الدعاء" className="mb-10 rounded-3xl border border-sage-200/80 bg-white/70 p-4 shadow-soft">
        <div className="flex flex-wrap gap-2">
          {duaAcceptanceBarriers.map((barrier, index) => (
            <Link
              key={barrier.id}
              href={`#${barrier.id}`}
              className="rounded-full bg-cream-100 px-4 py-2 text-sm font-semibold text-charcoal-700 transition hover:bg-sage-100 hover:text-sage-800"
            >
              {index + 1}. {barrier.title}
            </Link>
          ))}
        </div>
      </nav>

      <div className="grid gap-7">
        {duaAcceptanceBarriers.map((barrier, index) => (
          <BarrierCard key={barrier.id} barrier={barrier} index={index} />
        ))}
      </div>

      <section className="mt-10 rounded-[var(--radius-card)] border border-sage-300/70 bg-sage-600 p-6 text-cream-50 shadow-[0_12px_40px_rgb(75_93_69/0.16)] sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-cream-50/15">
            <HeartHandshake className="size-6" aria-hidden="true" />
          </span>
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">{duaReassurance.title}</h2>
            <p className="max-w-4xl leading-8 text-cream-50/90">{duaReassurance.text}</p>
            <blockquote className="rounded-3xl bg-cream-50/10 p-5">
              <p className="font-naskh text-xl leading-[2.1]">{duaReassurance.evidence}</p>
              <footer className="mt-3 text-sm font-semibold text-cream-50/85">{duaReassurance.reference}</footer>
            </blockquote>
          </div>
        </div>
      </section>
    </div>
  );
}
