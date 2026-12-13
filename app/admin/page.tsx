import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, CalendarDays, CircleAlert, CircleCheck, FilePenLine, FolderTree, Plus, ShieldCheck } from "lucide-react";
import { count, desc, eq } from "drizzle-orm";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { duaTypeLabels, verificationStatusLabels } from "@/lib/labels";
import { requireAdmin } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { categories, duas, occasions } from "@/server/db/schema";

export const metadata: Metadata = {
  title: "لوحة التحكم",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const admin = await requireAdmin();
  const db = getDb();

  const [
    [duaCount],
    [publishedCount],
    [unpublishedCount],
    [categoryCount],
    [occasionCount],
    verificationRows,
    recentDuas,
  ] = await Promise.all([
    db.select({ value: count() }).from(duas),
    db.select({ value: count() }).from(duas).where(eq(duas.published, true)),
    db.select({ value: count() }).from(duas).where(eq(duas.published, false)),
    db.select({ value: count() }).from(categories),
    db.select({ value: count() }).from(occasions),
    db.select({ status: duas.verificationStatus, value: count() }).from(duas).groupBy(duas.verificationStatus),
    db.select({ id: duas.id, slug: duas.slug, text: duas.text, type: duas.type, published: duas.published, verificationStatus: duas.verificationStatus, updatedAt: duas.updatedAt })
      .from(duas)
      .orderBy(desc(duas.updatedAt))
      .limit(6),
  ]);

  const stats = [
    { label: "كل الأدعية", value: duaCount.value, icon: BookOpen },
    { label: "منشور", value: publishedCount.value, icon: CircleCheck },
    { label: "غير منشور", value: unpublishedCount.value, icon: FilePenLine },
    { label: "التصنيفات", value: categoryCount.value, icon: FolderTree },
    { label: "المناسبات", value: occasionCount.value, icon: CalendarDays },
  ];

  return (
    <AdminShell admin={admin} active="dashboard">
      <div className="space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-sage-700">نظرة عامة</p>
            <h2 className="mt-1 text-3xl font-bold text-charcoal-900">حالة المحتوى والنشر</h2>
            <p className="mt-2 max-w-2xl leading-7 text-charcoal-600">إدارة المحتوى التحريري الحي مع الحفاظ على سياسات التوثيق والنشر المعتمدة في التطبيق.</p>
          </div>
          <ButtonLink href="/admin/duas/new">
            <Plus className="size-4" aria-hidden="true" />
            إضافة دعاء
          </ButtonLink>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {stats.map((stat) => (
            <Card key={stat.label} className="p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-charcoal-600">{stat.label}</p>
                  <p className="mt-2 text-3xl font-bold text-charcoal-900">{stat.value}</p>
                </div>
                <span className="flex size-11 items-center justify-center rounded-2xl bg-sage-100 text-sage-700">
                  <stat.icon className="size-5" aria-hidden="true" />
                </span>
              </div>
            </Card>
          ))}
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <Card className="space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-charcoal-900">أحدث الأدعية المحدثة</h2>
                <p className="mt-1 text-sm text-charcoal-600">آخر السجلات التي تغيرت في قاعدة البيانات.</p>
              </div>
              <ButtonLink href="/admin/duas" variant="outline" size="sm">إدارة الكل</ButtonLink>
            </div>

            <div className="divide-y divide-sage-100">
              {recentDuas.map((dua) => (
                <Link key={dua.id} href={`/admin/duas/${dua.id}`} className="block py-4 transition hover:bg-sage-50/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-500">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={dua.published ? "sage" : "neutral"}>{dua.published ? "منشور" : "غير منشور"}</Badge>
                    <Badge tone="beige">{duaTypeLabels[dua.type]}</Badge>
                    <Badge tone="neutral">{verificationStatusLabels[dua.verificationStatus]}</Badge>
                  </div>
                  <p className="mt-3 line-clamp-2 leading-7 text-charcoal-800">{dua.text}</p>
                  <p className="mt-2 text-xs text-charcoal-500" dir="ltr">{dua.slug}</p>
                </Link>
              ))}
            </div>
          </Card>

          <div className="space-y-6">
            <Card className="space-y-4">
              <h2 className="text-xl font-bold text-charcoal-900">حالات التوثيق</h2>
              <div className="space-y-3">
                {verificationRows.map((row) => (
                  <div key={row.status} className="flex items-center justify-between rounded-2xl bg-cream-100/70 px-4 py-3">
                    <span className="text-sm font-semibold text-charcoal-700">{verificationStatusLabels[row.status]}</span>
                    <span className="font-bold text-charcoal-900">{row.value}</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="flex items-start gap-4 border-olive-500/30 bg-beige-100/70">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-olive-600 text-cream-50">
                <ShieldCheck className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-bold text-charcoal-900">سياسة المحتوى المستورد</h2>
                <p className="mt-1 leading-7 text-charcoal-700">
                  السجلات ذات <span dir="ltr">external_id</span> تأتي من خط استيراد تحريري داخل المستودع. يمكن تعديلها هنا، لكن إعادة تشغيل الاستيراد قد تستبدل تلك التعديلات إذا لم تُحدث طبقة التحرير نفسها.
                </p>
              </div>
            </Card>

            <Card className="flex items-start gap-4 border-sage-300 bg-sage-100/70">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-sage-600 text-cream-50">
                <CircleAlert className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-bold text-charcoal-900">قاعدة النشر</h2>
                <p className="mt-1 leading-7 text-charcoal-700">لا يمكن نشر السجلات الضعيفة أو غير الثابتة أو المكررة من واجهة الإدارة، ويجب استكمال المصدر والدرجة للأدعية النبوية قبل النشر.</p>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
