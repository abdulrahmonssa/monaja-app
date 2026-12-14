import Link from "next/link";
import { CloudRain, HandHeart, HeartCrack, Home, Landmark, MoonStar, Plane, ShieldCheck, Sparkles, Sunrise, Sunset, Users, Utensils } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { AzkarGroupSummary } from "@/lib/types";

const icons = {
  sunrise: Sunrise,
  sunset: Sunset,
  "hand-heart": HandHeart,
  "moon-star": MoonStar,
  home: Home,
  "heart-crack": HeartCrack,
  "shield-check": ShieldCheck,
  users: Users,
  "cloud-rain": CloudRain,
  utensils: Utensils,
  plane: Plane,
  landmark: Landmark,
  sparkles: Sparkles,
};

export function AzkarGroupCard({ group }: { group: AzkarGroupSummary }) {
  const Icon = icons[group.icon as keyof typeof icons] ?? Sparkles;

  return (
    <Link href={`/azkar/${group.slug}`} className="group block h-full rounded-(--radius-card) focus-visible:outline-2 focus-visible:outline-offset-4">
      <Card className="flex h-full flex-col gap-4 transition group-hover:-translate-y-1 group-hover:border-sage-300 group-hover:shadow-soft">
        <div className="flex items-start justify-between gap-3">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-sage-100 text-sage-700 transition group-hover:bg-sage-600 group-hover:text-cream-50">
            <Icon className="size-5" aria-hidden="true" />
          </span>
          <span className="rounded-full bg-cream-200 px-3 py-1 text-xs font-bold text-charcoal-700">الأذكار: {group.entryCount}</span>
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-charcoal-900">{group.name}</h2>
          <p className="leading-7 text-charcoal-600">{group.description}</p>
        </div>
        <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 border-t border-sage-100 pt-4 text-sm font-semibold text-sage-700">
          <span>الأبواب: {group.sectionCount}</span>
          <span>التكرارات الكاملة: {group.totalRepetitions}</span>
        </div>
      </Card>
    </Link>
  );
}
