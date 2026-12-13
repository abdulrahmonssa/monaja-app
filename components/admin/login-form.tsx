"use client";

import { useActionState } from "react";
import { LockKeyhole, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { FormState } from "@/lib/form-state";
import { loginAction } from "@/server/auth/auth-actions";

const inputClasses = "w-full rounded-2xl border border-sage-200 bg-white/80 px-4 py-3 text-charcoal-900 shadow-sm transition placeholder:text-charcoal-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-500";

export function AdminLoginForm({ next = "/admin" }: { next?: string }) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(loginAction, {});

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="next" value={next} />
      {state.message ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold leading-6 text-red-700" role="alert">
          {state.message}
        </div>
      ) : null}

      <div className="space-y-2">
        <label htmlFor="email" className="flex items-center gap-2 text-sm font-semibold text-charcoal-800">
          <Mail className="size-4 text-sage-600" aria-hidden="true" />
          البريد الإلكتروني
        </label>
        <input id="email" name="email" type="email" autoComplete="email" required dir="ltr" className={inputClasses} />
      </div>

      <div className="space-y-2">
        <label htmlFor="password" className="flex items-center gap-2 text-sm font-semibold text-charcoal-800">
          <LockKeyhole className="size-4 text-sage-600" aria-hidden="true" />
          كلمة المرور
        </label>
        <input id="password" name="password" type="password" autoComplete="current-password" required dir="ltr" className={inputClasses} />
      </div>

      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "جاري تسجيل الدخول…" : "تسجيل الدخول"}
      </Button>
    </form>
  );
}
