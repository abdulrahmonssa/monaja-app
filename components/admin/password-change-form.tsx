"use client";

import { useActionState } from "react";
import { KeyRound } from "lucide-react";
import { adminInputClasses, adminLabelClasses, FieldErrors } from "@/components/admin/form-primitives";
import { Button } from "@/components/ui/button";
import type { FormState } from "@/lib/form-state";
import { changePasswordAction } from "@/server/auth/account-actions";

export function PasswordChangeForm() {
  const [state, formAction, pending] = useActionState<FormState, FormData>(changePasswordAction, {});
  const success = state.tone === "success";

  return (
    <form key={`${state.message ?? "initial"}-${state.tone ?? "idle"}`} action={formAction} className="space-y-5">
      {state.message ? (
        <div className={success ? "rounded-2xl border border-sage-300 bg-sage-100 px-4 py-3 text-sm font-semibold leading-6 text-sage-800" : "rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold leading-6 text-red-700"} role={success ? "status" : "alert"}>
          {state.message}
        </div>
      ) : null}

      <div className="space-y-2">
        <label htmlFor="currentPassword" className={adminLabelClasses}>كلمة المرور الحالية</label>
        <input id="currentPassword" name="currentPassword" type="password" autoComplete="current-password" required dir="ltr" className={adminInputClasses} />
        <FieldErrors errors={state.fieldErrors?.currentPassword} />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="newPassword" className={adminLabelClasses}>كلمة المرور الجديدة</label>
          <input id="newPassword" name="newPassword" type="password" autoComplete="new-password" required minLength={12} dir="ltr" className={adminInputClasses} />
          <FieldErrors errors={state.fieldErrors?.newPassword} />
        </div>
        <div className="space-y-2">
          <label htmlFor="confirmPassword" className={adminLabelClasses}>تأكيد كلمة المرور الجديدة</label>
          <input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" required minLength={12} dir="ltr" className={adminInputClasses} />
          <FieldErrors errors={state.fieldErrors?.confirmPassword} />
        </div>
      </div>

      <p className="text-sm leading-6 text-charcoal-600">استخدم 12 حرفًا على الأقل، ولا تستخدم البريد الإلكتروني نفسه ككلمة مرور. عند التغيير تبطل كل الجلسات الأخرى ويبقى هذا المتصفح مسجلًا.</p>

      <Button type="submit" disabled={pending}>
        <KeyRound className="size-4" aria-hidden="true" />
        {pending ? "جاري التحديث…" : "تحديث كلمة المرور"}
      </Button>
    </form>
  );
}
