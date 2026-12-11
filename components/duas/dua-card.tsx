import Link from "next/link";
import { ImageDown } from "lucide-react";
import { CopyDuaButton } from "@/components/duas/copy-dua-button";
import { FavoriteDuaButton } from "@/components/duas/favorite-dua-button";
import { ShareDuaButton } from "@/components/duas/share-dua-button";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { duaTypeLabels } from "@/lib/labels";
import type { DuaSummary } from "@/lib/types";
import { truncateText } from "@/lib/utils";

interface DuaCardProps {
  dua: DuaSummary;
  compact?: boolean;
}

export function DuaCard({ dua, compact = false }: DuaCardProps) {
  const text = compact ? truncateText(dua.text, 180) : dua.text;

  return (
    <Card className="flex h-full flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="sage">{duaTypeLabels[dua.type]}</Badge>
        {dua.categories.slice(0, 2).map((category) => (
          <Badge key={category.slug} tone="beige">{category.name}</Badge>
        ))}
      </div>

      <blockquote className="flex-1">
        <p className="font-naskh text-2xl leading-[2.2] text-charcoal-900">{text}</p>
      </blockquote>

      <div className="flex flex-wrap items-center gap-2 border-t border-sage-200/70 pt-4">
        <CopyDuaButton text={dua.text} />
        <ShareDuaButton slug={dua.slug} text={dua.text} />
        <FavoriteDuaButton slug={dua.slug} />
        <ButtonLink href={`/create?dua=${dua.slug}`} variant="secondary" size="sm">
          <ImageDown className="size-4" aria-hidden="true" />
          إنشاء صورة
        </ButtonLink>
        <Link href={`/duas/${dua.slug}`} className="mr-auto text-sm font-semibold text-sage-700 transition hover:text-sage-600">
          التفاصيل
        </Link>
      </div>
    </Card>
  );
}
