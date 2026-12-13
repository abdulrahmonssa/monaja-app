"use client";

import { useActionState, useState } from "react";
import { Save } from "lucide-react";
import { adminInputClasses, adminLabelClasses, FieldErrors } from "@/components/admin/form-primitives";
import { Button } from "@/components/ui/button";
import type { FormState } from "@/lib/form-state";
import { saveTaxonomyAction } from "@/server/actions/admin-content";

interface TaxonomyFormValues {
  name: string;
  slug: string;
  description: string;
  icon: string;
  startDate: string;
  endDate: string;
}

interface TaxonomyFormProps {
  kind: "category" | "occasion";
  initialValues?: {
    id?: string;
    name?: string;
    slug?: string;
    description?: string | null;
    icon?: string | null;
    startDate?: string | null;
    endDate?: string | null;
  };
}

export function TaxonomyForm({ kind, initialValues = {} }: TaxonomyFormProps) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(saveTaxonomyAction, {});
  const [values, setValues] = useState<TaxonomyFormValues>({
    name: initialValues.name ?? "",
    slug: initialValues.slug ?? "",
    description: initialValues.description ?? "",
    icon: initialValues.icon ?? "",
    startDate: initialValues.startDate ?? "",
    endDate: initialValues.endDate ?? "",
  });
  const label = kind === "category" ? "التصنيف" : "المناسبة";

  function updateField(field: keyof TaxonomyFormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  return (
    <form key={state.message ? `${state.message}-${Object.keys(state.fieldErrors ?? {}).join("|")}` : "initial"} action={formAction} className="space-y-6">
      <input type="hidden" name="kind" value={kind} />
      {initialValues.id ? <input type="hidden" name="id" value={initialValues.id} /> : null}

      {state.message ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold leading-6 text-red-700" role="alert">
          {state.message}
        </div>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="name" className={adminLabelClasses}>اسم {label}</label>
          <input id="name" name="name" required value={values.name} onChange={(event) => updateField("name", event.target.value)} className={adminInputClasses} />
          <FieldErrors errors={state.fieldErrors?.name} />
        </div>

        <div className="space-y-2">
          <label htmlFor="slug" className={adminLabelClasses}>الرابط المختصر</label>
          <input id="slug" name="slug" required dir="ltr" pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value={values.slug} onChange={(event) => updateField("slug", event.target.value)} className={adminInputClasses} />
          <FieldErrors errors={state.fieldErrors?.slug} />
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="description" className={adminLabelClasses}>الوصف</label>
        <textarea id="description" name="description" rows={4} value={values.description} onChange={(event) => updateField("description", event.target.value)} className={adminInputClasses} />
        <FieldErrors errors={state.fieldErrors?.description} />
      </div>

      {kind === "category" ? (
        <div className="space-y-2">
          <label htmlFor="icon" className={adminLabelClasses}>اسم الأيقونة الاختياري</label>
          <input id="icon" name="icon" dir="ltr" value={values.icon} onChange={(event) => updateField("icon", event.target.value)} placeholder="heart" className={adminInputClasses} />
          <p className="text-xs leading-5 text-charcoal-500">يستخدم حاليًا كبيانات تنظيمية؛ الواجهة قد تعرض أيقونة افتراضية إذا لم توجد مطابقة.</p>
          <FieldErrors errors={state.fieldErrors?.icon} />
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="startDate" className={adminLabelClasses}>تجاوز تاريخ البداية الميلادي</label>
            <input id="startDate" name="startDate" type="date" value={values.startDate} onChange={(event) => updateField("startDate", event.target.value)} className={adminInputClasses} />
            <FieldErrors errors={state.fieldErrors?.startDate} />
          </div>
          <div className="space-y-2">
            <label htmlFor="endDate" className={adminLabelClasses}>تجاوز تاريخ النهاية الميلادي</label>
            <input id="endDate" name="endDate" type="date" value={values.endDate} onChange={(event) => updateField("endDate", event.target.value)} className={adminInputClasses} />
            <FieldErrors errors={state.fieldErrors?.endDate} />
          </div>
          <p className="text-xs leading-5 text-charcoal-500 lg:col-span-2">اترك الحقلين فارغين لاستخدام الحساب الهجري التلقائي عند توفر قاعدة معروفة للمناسبة. لاستخدام موعد مخصص أدخل التاريخين معًا، ويمكن جعلهما متطابقين للمناسبات اليومية الواحدة.</p>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3 border-t border-sage-100 pt-5">
        <Button type="submit" disabled={pending}>
          <Save className="size-4" aria-hidden="true" />
          {pending ? "جاري الحفظ…" : `حفظ ${label}`}
        </Button>
      </div>
    </form>
  );
}
