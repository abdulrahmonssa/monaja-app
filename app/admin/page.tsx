import type { Metadata } from "next";
import { BookOpen, CalendarDays, FolderTree, LayoutDashboard, ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = {
  title: "لوحة التحكم",
  description: "لوحة تحكم إدارية محمية لإدارة الأدعية والتصنيفات والمناسبات.",
  robots: { index: false, follow: false },
};

const modules = [
  {
    title: "نظرة عامة",
    description: "إحصاءات الأدعية المنشورة والمسودات والتصنيفات والمناسبات.",
    icon: LayoutDashboard,
  },
  {
    title: "إدارة الأدعية",
    description: "إنشاء وتحرير ونشر وإلغاء نشر الأدعية وربطها بالتصنيفات والمناسبات.",
    icon: BookOpen,
  },
  {
    title: "إدارة التصنيفات",
    description: "إضافة التصنيفات وتعديل أوصافها وروابطها المختصرة.",
    icon: FolderTree,
  },
  {
    title: "إدارة المناسبات",
    description: "إضافة المناسبات وتواريخها الاختيارية وربط الأدعية بها.",
    icon: CalendarDays,
  },
];

export default function AdminPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-14 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="لوحة التحكم"
        title="البنية الإدارية جاهزة للحماية والتنفيذ"
        description="لم يُنفذ تسجيل الدخول بعد. في المرحلة الرابعة ستُضاف جلسات آمنة وصلاحيات تحقق من الخادم قبل أي عملية إدارية."
      />

      <Card className="mb-6 flex items-start gap-4 border-olive-500/30 bg-beige-100/70">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-olive-600 text-cream-50">
          <ShieldCheck className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-bold text-charcoal-900">تنبيه أمني مقصود</h2>
          <p className="mt-1 leading-7 text-charcoal-700">
            هذه الصفحة حاليًا هيكل تخطيطي فقط وليست نظام إدارة فعّالًا. يجب تنفيذ المصادقة والحماية وإجراءات الخادم قبل إتاحة أي عملية تعديل حقيقية.
          </p>
        </div>
      </Card>

      <div className="grid gap-5 sm:grid-cols-2">
        {modules.map((module) => (
          <Card key={module.title} className="space-y-4">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-sage-100 text-sage-700">
              <module.icon className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-xl font-bold text-charcoal-900">{module.title}</h2>
              <p className="mt-2 leading-7 text-charcoal-600">{module.description}</p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
