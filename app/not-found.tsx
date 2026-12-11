import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export default function NotFound() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <EmptyState
        title="الصفحة غير موجودة"
        description="ربما تم نقل الصفحة أو أن الرابط غير صحيح. يمكنك العودة إلى الصفحة الرئيسية ومتابعة التصفح."
        action={<ButtonLink href="/">العودة إلى الرئيسية</ButtonLink>}
      />
    </div>
  );
}
