import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <Card className="py-10 text-center">
      <div className="mx-auto max-w-md space-y-3">
        <h2 className="text-xl font-bold text-charcoal-900">{title}</h2>
        <p className="leading-7 text-charcoal-600">{description}</p>
        {action ? <div className="pt-3">{action}</div> : null}
      </div>
    </Card>
  );
}
