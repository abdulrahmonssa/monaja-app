import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";
import { OfflineLibrary } from "@/components/offline/offline-library";

export const metadata: Metadata = {
  title: "العمل دون اتصال",
  description: "تصفح نسخة الأدعية المحفوظة على جهازك في مناجاة عند انقطاع الاتصال بالإنترنت.",
};

export default function OfflinePage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-bold text-sage-700">وضع عدم الاتصال</p>
        <h1 className="mt-3 text-3xl font-black leading-tight text-charcoal-900 sm:text-4xl">المحتوى المحفوظ ما زال متاحًا</h1>
        <p className="mt-4 leading-8 text-charcoal-600">
          يبدو أن الاتصال انقطاع أو أن هذه الصفحة لم تُحفظ بعد. يمكنك متابعة القراءة والبحث في نسخة الأدعية المحفوظة أو فتح صفحات الأذكار المجهزة على جهازك، وستعمل الصفحات الكاملة تلقائيًا عند عودة الاتصال.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/duas" variant="primary">تصفح الأدعية المحفوظة</ButtonLink>
          <ButtonLink href="/azkar" variant="secondary">متابعة الأذكار</ButtonLink>
          <ButtonLink href="/" variant="outline">العودة إلى الرئيسية</ButtonLink>
        </div>
      </div>

      <OfflineLibrary />
    </div>
  );
}
