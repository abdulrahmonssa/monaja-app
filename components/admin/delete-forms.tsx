"use client";

import { useActionState } from "react";
import { Trash2 } from "lucide-react";
import type { FormState } from "@/lib/form-state";
import { deleteDuaAction, deleteTaxonomyAction } from "@/server/actions/admin-content";

const dangerButtonClasses = "inline-flex items-center justify-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500 disabled:pointer-events-none disabled:opacity-50";

interface DeleteDuaFormProps {
  id: string;
}

export function DeleteDuaForm({ id }: DeleteDuaFormProps) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(deleteDuaAction, {});

  return (
    <form action={formAction} className="space-y-4 rounded-3xl border border-red-200 bg-red-50/70 p-5">
      <input type="hidden" name="id" value={id} />
      <div>
        <h2 className="font-bold text-red-900">حذف الدعاء</h2>
        <p className="mt-1 text-sm leading-6 text-red-800">هذه العملية تحذف السجل وارتباطاته من قاعدة البيانات نهائيًا.</p>
      </div>
      <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-red-900">
        <input type="checkbox" name="confirm" value="yes" className="size-4 accent-red-700" />
        أؤكد أنني أريد حذف هذا الدعاء نهائيًا
      </label>
      {state.message ? <p className="text-sm font-semibold text-red-700" role="alert">{state.message}</p> : null}
      <button type="submit" disabled={pending} className={dangerButtonClasses}>
        <Trash2 className="size-4" aria-hidden="true" />
        {pending ? "جاري الحذف…" : "حذف نهائي"}
      </button>
    </form>
  );
}

interface DeleteTaxonomyFormProps {
  kind: "category" | "occasion";
  id: string;
  label: string;
}

export function DeleteTaxonomyForm({ kind, id, label }: DeleteTaxonomyFormProps) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(deleteTaxonomyAction, {});

  return (
    <form action={formAction} className="space-y-4 rounded-3xl border border-red-200 bg-red-50/70 p-5">
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="id" value={id} />
      <div>
        <h2 className="font-bold text-red-900">حذف {label}</h2>
        <p className="mt-1 text-sm leading-6 text-red-800">لا يمكن الحذف إذا كان السجل مرتبطًا بأدعية موجودة.</p>
      </div>
      <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-red-900">
        <input type="checkbox" name="confirm" value="yes" className="size-4 accent-red-700" />
        أؤكد طلب الحذف النهائي
      </label>
      {state.message ? <p className="text-sm font-semibold text-red-700" role="alert">{state.message}</p> : null}
      <button type="submit" disabled={pending} className={dangerButtonClasses}>
        <Trash2 className="size-4" aria-hidden="true" />
        {pending ? "جاري الحذف…" : "حذف نهائي"}
      </button>
    </form>
  );
}
