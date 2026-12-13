"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import type { FormState } from "@/lib/form-state";
import { createAdminSession, destroyAdminSession } from "@/server/auth/session";
import { hashPassword, verifyPassword } from "@/server/auth/password";
import { getDb } from "@/server/db";
import { admins } from "@/server/db/schema";

const maxFailedAttempts = 5;
const lockDurationMs = 15 * 60 * 1000;
const dummyPasswordHash = hashPassword("invalid-password");

export async function loginAction(_previousState: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "");
  const safeNext = next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin";

  if (!email || !password) {
    return { message: "أدخل البريد الإلكتروني وكلمة المرور." };
  }

  const db = getDb();
  const [admin] = await db.select().from(admins).where(eq(admins.email, email)).limit(1);
  const now = new Date();

  if (admin?.lockedUntil && admin.lockedUntil > now) {
    return { message: "هذا الحساب مقفل مؤقتًا بسبب محاولات دخول متكررة. حاول بعد قليل." };
  }

  const passwordIsValid = verifyPassword(admin?.passwordHash ?? dummyPasswordHash, password);

  if (!admin || !admin.isActive || !passwordIsValid) {
    if (admin) {
      const failedAttempts = admin.failedLoginAttempts + 1;
      await db
        .update(admins)
        .set({
          failedLoginAttempts: failedAttempts,
          lockedUntil: failedAttempts >= maxFailedAttempts ? new Date(Date.now() + lockDurationMs) : null,
          updatedAt: now,
        })
        .where(eq(admins.id, admin.id));
    }

    return { message: "بيانات الدخول غير صحيحة." };
  }

  await db
    .update(admins)
    .set({ failedLoginAttempts: 0, lockedUntil: null, lastLoginAt: now, updatedAt: now })
    .where(eq(admins.id, admin.id));

  await createAdminSession(admin.id);
  redirect(safeNext);
}

export async function logoutAction() {
  await destroyAdminSession();
  redirect("/admin/login");
}
