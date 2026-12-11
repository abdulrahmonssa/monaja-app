import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: "sage" | "beige" | "neutral";
}

const tones = {
  sage: "bg-sage-100 text-sage-700",
  beige: "bg-beige-100 text-olive-700",
  neutral: "bg-cream-100 text-charcoal-700",
};

export function Badge({ tone = "neutral", className, ...props }: BadgeProps) {
  return <span className={cn("inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold", tones[tone], className)} {...props} />;
}
