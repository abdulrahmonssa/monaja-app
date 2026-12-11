import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("rounded-[var(--radius-card)] border border-sage-200/80 bg-white/75 p-6 shadow-[0_12px_40px_rgb(75_93_69/0.08)] backdrop-blur", className)}
      {...props}
    />
  );
}
