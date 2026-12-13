"use client";

import { useActionState, useState } from "react";
import { Save, TriangleAlert } from "lucide-react";
import { adminInputClasses, adminLabelClasses, FieldErrors } from "@/components/admin/form-primitives";
import { Button } from "@/components/ui/button";
import type { FormState } from "@/lib/form-state";
import { duaTypeLabels, verificationStatusLabels } from "@/lib/labels";
import type { DuaType, VerificationStatus } from "@/lib/types";
import { saveDuaAction } from "@/server/actions/admin-content";

interface TaxonomyOption {
  id: string;
  name: string;
  slug: string;
}

export interface DuaFormInitialValues {
  id?: string;
  externalId?: string | null;
  text?: string;
  slug?: string;
  type?: DuaType;
  verificationStatus?: VerificationStatus;
  repeatCount?: number;
  published?: boolean;
  featured?: boolean;
  source?: string | null;
  sourceReference?: string | null;
  hadithGrade?: string | null;
  gradingAuthority?: string | null;
  editorialNotes?: string | null;
  categoryIds?: string[];
  occasionIds?: string[];
}

interface DuaFormValues {
  text: string;
  slug: string;
  repeatCount: string;
  type: DuaType;
  verificationStatus: VerificationStatus;
  source: string;
  sourceReference: string;
  hadithGrade: string;
  gradingAuthority: string;
  editorialNotes: string;
  published: boolean;
  featured: boolean;
  categoryIds: string[];
  occasionIds: string[];
}

interface DuaFormProps {
  initialValues?: DuaFormInitialValues;
  categories: TaxonomyOption[];
  occasions: TaxonomyOption[];
}

const typeOptions = (Object.keys(duaTypeLabels) as DuaType[]).map((value) => ({ value, label: duaTypeLabels[value] }));
const statusOptions = (Object.keys(verificationStatusLabels) as VerificationStatus[]).map((value) => ({ value, label: verificationStatusLabels[value] }));

function TaxonomyChecklist({ title, name, options, selectedIds, onToggle, error }: { title: string; name: string; options: TaxonomyOption[]; selectedIds: string[]; onToggle: (id: string, checked: boolean) => void; error?: string[] }) {
  return (
    <fieldset className="space-y-3 rounded-3xl border border-sage-200 bg-cream-50/70 p-4">
      <legend className="px-2 text-sm font-bold text-charcoal-800">{title}</legend>
      {options.length ? (
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {options.map((option) => (
            <label key={option.id} className="flex cursor-pointer items-center gap-2 rounded-2xl border border-sage-200 bg-white/75 px-3 py-2 text-sm font-semibold text-charcoal-700 transition hover:bg-sage-50">
              <input type="checkbox" name={name} value={option.id} checked={selectedIds.includes(option.id)} onChange={(event) => onToggle(option.id, event.target.checked)} className="size-4 accent-sage-700" />
              <span>{option.name}</span>
            </label>
          ))}
        </div>
      ) : <p className="text-sm text-charcoal-600">لا توجد خيارات بعد.</p>}
      <FieldErrors errors={error} />
    </fieldset>
  );
}

function toggleId(ids: string[], id: string, checked: boolean) {
  return checked ? [...new Set([...ids, id])] : ids.filter((item) => item !== id);
}

export function DuaForm({ initialValues = {}, categories, occasions }: DuaFormProps) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(saveDuaAction, {});
  const [values, setValues] = useState<DuaFormValues>({
    text: initialValues.text ?? "",
    slug: initialValues.slug ?? "",
    repeatCount: String(initialValues.repeatCount ?? 1),
    type: initialValues.type ?? "general",
    verificationStatus: initialValues.verificationStatus ?? "unverified",
    source: initialValues.source ?? "",
    sourceReference: initialValues.sourceReference ?? "",
    hadithGrade: initialValues.hadithGrade ?? "",
    gradingAuthority: initialValues.gradingAuthority ?? "",
    editorialNotes: initialValues.editorialNotes ?? "",
    published: initialValues.published ?? false,
    featured: initialValues.featured ?? false,
    categoryIds: initialValues.categoryIds ?? [],
    occasionIds: initialValues.occasionIds ?? [],
  });

  function updateField<K extends keyof DuaFormValues>(field: K, value: DuaFormValues[K]) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  return (
    <form key={state.message ? `${state.message}-${Object.keys(state.fieldErrors ?? {}).join("|")}` : "initial"} action={formAction} className="space-y-6">
      {initialValues.id ? <input type="hidden" name="id" value={initialValues.id} /> : null}

      {state.message ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold leading-6 text-red-700" role="alert">
          {state.message}
        </div>
      ) : null}

      {initialValues.externalId ? (
        <div className="flex items-start gap-3 rounded-3xl border border-olive-500/30 bg-beige-100/70 px-4 py-3 text-sm leading-7 text-charcoal-700">
          <TriangleAlert className="mt-1 size-4 shrink-0 text-olive-700" aria-hidden="true" />
          <p>
            هذا السجل مستورد من خط التحرير البرمجي <span dir="ltr" className="font-semibold">{initialValues.externalId}</span>. التعديل هنا مباشر في قاعدة البيانات، لكن إعادة تشغيل الاستيراد قد تستبدله إذا لم تُحدث طبقة التحرير في المستودع.
          </p>
        </div>
      ) : null}

      <div className="space-y-2">
        <label htmlFor="text" className={adminLabelClasses}>نص الدعاء</label>
        <textarea id="text" name="text" required rows={5} value={values.text} onChange={(event) => updateField("text", event.target.value)} className={adminInputClasses} />
        <FieldErrors errors={state.fieldErrors?.text} />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="slug" className={adminLabelClasses}>الرابط المختصر</label>
          <input id="slug" name="slug" required dir="ltr" pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value={values.slug} onChange={(event) => updateField("slug", event.target.value)} placeholder="laylat-al-qadr-dua" className={adminInputClasses} />
          <p className="text-xs leading-5 text-charcoal-500">أحرف لاتينية صغيرة وأرقام وشرطات فقط. تغييره يغير رابط الصفحة العامة.</p>
          <FieldErrors errors={state.fieldErrors?.slug} />
        </div>

        <div className="space-y-2">
          <label htmlFor="repeatCount" className={adminLabelClasses}>عدد التكرار</label>
          <input id="repeatCount" name="repeatCount" type="number" min="1" max="100" required value={values.repeatCount} onChange={(event) => updateField("repeatCount", event.target.value)} className={adminInputClasses} />
          <FieldErrors errors={state.fieldErrors?.repeatCount} />
        </div>

        <div className="space-y-2">
          <label htmlFor="type" className={adminLabelClasses}>نوع الدعاء</label>
          <select id="type" name="type" required value={values.type} onChange={(event) => updateField("type", event.target.value as DuaType)} className={adminInputClasses}>
            {typeOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
          <FieldErrors errors={state.fieldErrors?.type} />
        </div>

        <div className="space-y-2">
          <label htmlFor="verificationStatus" className={adminLabelClasses}>حالة التوثيق</label>
          <select id="verificationStatus" name="verificationStatus" required value={values.verificationStatus} onChange={(event) => updateField("verificationStatus", event.target.value as VerificationStatus)} className={adminInputClasses}>
            {statusOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
          <FieldErrors errors={state.fieldErrors?.verificationStatus} />
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="source" className={adminLabelClasses}>المصدر</label>
          <input id="source" name="source" value={values.source} onChange={(event) => updateField("source", event.target.value)} placeholder="صحيح مسلم، سنن الترمذي، سورة البقرة…" className={adminInputClasses} />
          <FieldErrors errors={state.fieldErrors?.source} />
        </div>

        <div className="space-y-2">
          <label htmlFor="sourceReference" className={adminLabelClasses}>المرجع التفصيلي</label>
          <input id="sourceReference" name="sourceReference" value={values.sourceReference} onChange={(event) => updateField("sourceReference", event.target.value)} placeholder="رقم الحديث أو الآية…" className={adminInputClasses} />
          <FieldErrors errors={state.fieldErrors?.sourceReference} />
        </div>

        <div className="space-y-2">
          <label htmlFor="hadithGrade" className={adminLabelClasses}>درجة الحديث</label>
          <input id="hadithGrade" name="hadithGrade" value={values.hadithGrade} onChange={(event) => updateField("hadithGrade", event.target.value)} placeholder="صحيح، حسن، صحيح لغيره…" className={adminInputClasses} />
          <FieldErrors errors={state.fieldErrors?.hadithGrade} />
        </div>

        <div className="space-y-2">
          <label htmlFor="gradingAuthority" className={adminLabelClasses}>جهة التخريج</label>
          <input id="gradingAuthority" name="gradingAuthority" value={values.gradingAuthority} onChange={(event) => updateField("gradingAuthority", event.target.value)} placeholder="الألباني، أرناؤوط، محققو الكتاب…" className={adminInputClasses} />
          <FieldErrors errors={state.fieldErrors?.gradingAuthority} />
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="editorialNotes" className={adminLabelClasses}>ملاحظات تحريرية</label>
        <textarea id="editorialNotes" name="editorialNotes" rows={4} value={values.editorialNotes} onChange={(event) => updateField("editorialNotes", event.target.value)} placeholder="خلاف التخريج، تنبيه على صيغة مستنبطة، دمج ألفاظ، أو ملاحظة مصدرية مهمة…" className={adminInputClasses} />
        <FieldErrors errors={state.fieldErrors?.editorialNotes} />
      </div>

      <TaxonomyChecklist title="التصنيفات" name="categoryIds" options={categories} selectedIds={values.categoryIds} onToggle={(id, checked) => updateField("categoryIds", toggleId(values.categoryIds, id, checked))} error={state.fieldErrors?.categoryIds} />
      <TaxonomyChecklist title="المناسبات" name="occasionIds" options={occasions} selectedIds={values.occasionIds} onToggle={(id, checked) => updateField("occasionIds", toggleId(values.occasionIds, id, checked))} error={state.fieldErrors?.occasionIds} />

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex cursor-pointer items-center gap-3 rounded-3xl border border-sage-200 bg-cream-50/70 px-4 py-3 font-semibold text-charcoal-800">
          <input type="checkbox" name="published" checked={values.published} onChange={(event) => updateField("published", event.target.checked)} className="size-4 accent-sage-700" />
          نشر الدعاء في الموقع العام
        </label>
        <label className="flex cursor-pointer items-center gap-3 rounded-3xl border border-sage-200 bg-cream-50/70 px-4 py-3 font-semibold text-charcoal-800">
          <input type="checkbox" name="featured" checked={values.featured} onChange={(event) => updateField("featured", event.target.checked)} className="size-4 accent-sage-700" />
          إدراجه ضمن الأدعية المميزة
        </label>
      </div>
      <FieldErrors errors={state.fieldErrors?.published} />

      <div className="flex flex-wrap items-center gap-3 border-t border-sage-100 pt-5">
        <Button type="submit" disabled={pending}>
          <Save className="size-4" aria-hidden="true" />
          {pending ? "جاري الحفظ…" : "حفظ الدعاء"}
        </Button>
        <p className="text-sm leading-6 text-charcoal-600">الحفظ يحدث قاعدة البيانات الحية مباشرة بعد اجتياز التحقق التحريري.</p>
      </div>
    </form>
  );
}
