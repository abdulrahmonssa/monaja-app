import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { Card } from "@/components/ui/card";
import { getOccasionTiming } from "@/lib/occasion-timing";
import type { OccasionSummary } from "@/lib/types";

export function OccasionCard({ occasion }: { occasion: OccasionSummary }) {
  const timing = getOccasionTiming(occasion);

  return (
    <Link href={`/occasions/${occasion.slug}`} className="group block h-full rounded-[var(--radius-card)] focus-visible:outline-2 focus-visible:outline-offset-4">
      <Card className="flex h-full flex-col gap-4 transition group-hover:-translate-y-1 group-hover:border-sage-300 group-hover:shadow-soft">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-beige-100 text-olive-700 transition group-hover:bg-olive-600 group-hover:text-cream-50">
          <CalendarDays className="size-5" aria-hidden="true" />
        </span>
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-charcoal-900">{occasion.name}</h2>
          <p className="leading-7 text-charcoal-600">{occasion.description}</p>
        </div>
        <div className="mt-auto space-y-3 pt-1">
          {timing ? (
            <div className="rounded-2xl border border-sage-100 bg-cream-100/70 p-3 text-xs leading-6 text-charcoal-600">
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className={timing.isCurrent ? "font-bold text-olive-700" : "font-bold text-sage-700"}>{timing.statusLabel}</span>
                {timing.isManual ? <span className="rounded-full bg-beige-100 px-2 py-0.5 font-semibold text-charcoal-600">مخصص</span> : null}
              </div>
              <p className="font-semibold text-charcoal-800">{timing.hijriLabel}</p>
              {timing.gregorianLabel ? <p>ميلاديًا تقريبًا: {timing.gregorianLabel}</p> : null}
            </div>
          ) : null}
          <p className="text-sm font-semibold text-olive-700">{occasion.duaCount} أدعية مرتبطة</p>
        </div>
      </Card>
    </Link>
  );
}
