"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <EmptyState
        title="حدث خطأ غير متوقع"
        description="نعتذر عن هذا الخطأ. يمكنك المحاولة مرة أخرى، وإذا استمرت المشكلة راجع إعدادات التطبيق والسجلات."
        action={<Button onClick={reset}>إعادة المحاولة</Button>}
      />
    </div>
  );
}
