import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { DeleteDuaForm } from "@/components/admin/delete-forms";
import { DuaForm } from "@/components/admin/dua-form";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireAdmin } from "@/server/auth/session";
import { getAdminDuaById, listAdminTaxonomyOptions } from "@/server/queries/admin-content";

export const metadata: Metadata = {
  title: "تحرير دعاء",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

interface EditAdminDuaPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function EditAdminDuaPage({ params, searchParams }: EditAdminDuaPageProps) {
  const admin = await requireAdmin();
  const { id } = await params;
  const query = await searchParams;

  if (!uuidPattern.test(id)) notFound();

  const [dua, { categories, occasions }] = await Promise.all([
    getAdminDuaById(id),
    listAdminTaxonomyOptions(),
  ]);

  if (!dua) notFound();

  return (
    <AdminShell admin={admin} active="duas">
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-sage-700">تحرير محتوى</p>
            <h2 className="mt-1 text-3xl font-bold text-charcoal-900">تحرير الدعاء</h2>
            <p className="mt-2 max-w-2xl leading-7 text-charcoal-600" dir="ltr">{dua.slug}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {dua.published ? <ButtonLink href={`/duas/${dua.slug}`} variant="outline">عرض الصفحة العامة</ButtonLink> : null}
            <ButtonLink href="/admin/duas" variant="outline">عودة للقائمة</ButtonLink>
          </div>
        </div>

        {query.saved ? <div className="rounded-2xl border border-sage-300 bg-sage-100 px-4 py-3 text-sm font-semibold text-sage-800">تم حفظ التعديلات بنجاح.</div> : null}

        <Card>
          <DuaForm
            categories={categories}
            occasions={occasions}
            initialValues={{
              id: dua.id,
              externalId: dua.externalId,
              text: dua.text,
              slug: dua.slug,
              type: dua.type,
              verificationStatus: dua.verificationStatus,
              repeatCount: dua.repeatCount,
              published: dua.published,
              featured: dua.featured,
              source: dua.source,
              sourceReference: dua.sourceReference,
              hadithGrade: dua.hadithGrade,
              gradingAuthority: dua.gradingAuthority,
              editorialNotes: dua.editorialNotes,
              categoryIds: dua.duaCategories.map((entry) => entry.categoryId),
              occasionIds: dua.duaOccasions.map((entry) => entry.occasionId),
            }}
          />
        </Card>

        <DeleteDuaForm id={dua.id} />
      </div>
    </AdminShell>
  );
}
