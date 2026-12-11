import type { SVGAttributes } from "react";
import { cn } from "@/lib/utils";

interface BrandMarkProps extends SVGAttributes<SVGSVGElement> {
  className?: string;
  iconClassName?: string;
}

export function BrandMark({ className, iconClassName, ...props }: BrandMarkProps) {
  return (
    <span className={cn("inline-flex items-center justify-center rounded-2xl bg-sage-600 text-cream-50 shadow-soft", className)}>
      <svg viewBox="0 0 64 64" className={cn("size-[76%]", iconClassName)} aria-hidden="true" {...props}>
        <text
          x="33.5"
          y="43"
          textAnchor="middle"
          fontFamily="var(--font-cairo), 'Noto Sans Arabic', 'Segoe UI', Arial, sans-serif"
          fontSize="48"
          fontWeight="700"
          fill="currentColor"
        >
          م
        </text>
      </svg>
    </span>
  );
}
