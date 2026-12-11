import { BookOpen, ScrollText } from "lucide-react";
import type { DuaEvidence } from "@/lib/data/dua-barriers";
import { Badge } from "@/components/ui/badge";

interface EvidenceCardProps {
  evidence: DuaEvidence;
}

export function EvidenceCard({ evidence }: EvidenceCardProps) {
  const Icon = evidence.type === "quran" ? BookOpen : ScrollText;

  return (
    <div className="rounded-3xl border border-sage-200/80 bg-cream-100/55 p-5">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Badge tone={evidence.type === "quran" ? "sage" : "beige"}>
          <Icon className="ml-1 size-3.5" aria-hidden="true" />
          {evidence.type === "quran" ? "من القرآن" : "من السنة"}
        </Badge>
        <span className="text-sm font-semibold text-charcoal-700">{evidence.reference}</span>
        {evidence.grading ? <span className="text-xs font-medium text-sage-700">({evidence.grading})</span> : null}
      </div>
      <p className="font-naskh text-xl leading-[2.1] text-charcoal-900">{evidence.text}</p>
    </div>
  );
}
