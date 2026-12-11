import { CheckCircle2 } from "lucide-react";
import type { DuaBarrier } from "@/lib/data/dua-barriers";
import { Card } from "@/components/ui/card";
import { EvidenceCard } from "./evidence-card";

interface BarrierCardProps {
  barrier: DuaBarrier;
  index: number;
}

export function BarrierCard({ barrier, index }: BarrierCardProps) {
  return (
    <Card id={barrier.id} className="scroll-mt-24 p-6 sm:p-8">
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-5">
          <div className="flex items-start gap-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-sage-600 text-lg font-bold text-cream-50">
              {index + 1}
            </span>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold leading-snug text-charcoal-900">{barrier.title}</h2>
              <p className="leading-7 text-charcoal-600">{barrier.summary}</p>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="font-bold text-charcoal-800">ما معنى ذلك؟</h3>
            <p className="leading-8 text-charcoal-700">{barrier.explanation}</p>
          </div>

          <div className="rounded-3xl bg-sage-100/70 p-5">
            <div className="mb-2 flex items-center gap-2 font-bold text-sage-800">
              <CheckCircle2 className="size-5" aria-hidden="true" />
              كيف نراجع أنفسنا؟
            </div>
            <p className="leading-8 text-charcoal-700">{barrier.correction}</p>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="font-bold text-charcoal-800">الدليل والمرجع</h3>
          {barrier.evidence.map((item) => (
            <EvidenceCard key={`${barrier.id}-${item.reference}`} evidence={item} />
          ))}
        </div>
      </div>
    </Card>
  );
}
