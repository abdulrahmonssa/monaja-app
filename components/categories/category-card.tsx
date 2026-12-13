import Link from "next/link";
import { BookMarked, BookOpen, Compass, GraduationCap, HandCoins, HeartHandshake, Shield, ShieldCheck, ShieldPlus, Sparkles, Sunrise, Users } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { CategorySummary } from "@/lib/types";

const icons = {
  "hand-coins": HandCoins,
  sunrise: Sunrise,
  "book-open": BookOpen,
  "book-marked": BookMarked,
  shield: Shield,
  "heart-handshake": HeartHandshake,
  "shield-plus": ShieldPlus,
  users: Users,
  compass: Compass,
  "shield-check": ShieldCheck,
  sparkles: Sparkles,
  "graduation-cap": GraduationCap,
};

export function CategoryCard({ category }: { category: CategorySummary }) {
  const Icon = category.icon ? icons[category.icon as keyof typeof icons] : BookOpen;

  return (
    <Link href={`/categories/${category.slug}`} className="group block h-full rounded-(--radius-card) focus-visible:outline-2 focus-visible:outline-offset-4">
      <Card className="flex h-full flex-col gap-4 transition group-hover:-translate-y-1 group-hover:border-sage-300 group-hover:shadow-soft">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-sage-100 text-sage-700 transition group-hover:bg-sage-600 group-hover:text-cream-50">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-charcoal-900">{category.name}</h2>
          <p className="leading-7 text-charcoal-600">{category.description}</p>
        </div>
        <p className="mt-auto text-sm font-semibold text-sage-700">{category.duaCount} أدعية منشورة</p>
      </Card>
    </Link>
  );
}
