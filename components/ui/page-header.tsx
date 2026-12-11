import type { ReactNode } from "react";

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: ReactNode;
}

export function PageHeader({ eyebrow, title, description, children }: PageHeaderProps) {
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-start gap-4 py-10 sm:py-14">
      {eyebrow ? <p className="rounded-full bg-sage-100 px-4 py-1.5 text-sm font-semibold text-sage-700">{eyebrow}</p> : null}
      <div className="space-y-3">
        <h1 className="text-balance text-3xl font-bold leading-tight text-charcoal-900 sm:text-5xl">{title}</h1>
        {description ? <p className="text-lg leading-8 text-charcoal-600">{description}</p> : null}
      </div>
      {children}
    </div>
  );
}
