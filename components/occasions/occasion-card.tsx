import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { OccasionSummary } from "@/lib/types";

export function OccasionCard({ occasion }: { occasion: OccasionSummary }) {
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
        <p className="mt-auto text-sm font-semibold text-olive-700">{occasion.duaCount} أدعية مرتبطة</p>
      </Card>
    </Link>
  );
}
