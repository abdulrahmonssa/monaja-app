"use server";

import { and, eq, isNull, ne } from "drizzle-orm";
import type { FormState } from "@/lib/form-state";
import { hashPassword, verifyPassword } from "@/server/auth/password";
import { requireAdmin } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { admins, adminSessions } from "@/server/db/schema";

function textValue(formData: FormData, key: string) {
  return String(formData.get(key) ?? "");
}

export async function changePasswordAction(_previousState: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const currentPassword = textValue(formData, "currentPassword");
  const newPassword = textValue(formData, "newPassword");
  const confirmation = textValue(formData, "confirmPassword");
  const fieldErrors: Record<string, string[]> = {};

  if (!currentPassword) fieldErrors.currentPassword = ["أدخل كلمة المرور الحالية."];
  if (newPassword.length < 12) fieldErrors.newPassword = [...(fieldErrors.newPassword ?? []), "كلمة المرور الجديدة يجب ألا تقل عن 12 حرفًا."];
  if (newPassword.toLowerCase() === admin.email.toLowerCase()) fieldErrors.newPassword = [...(fieldErrors.newPassword ?? []), "لا تستخدم البريد الإلكتروني نفسه ككلمة مرور."];
  if (newPassword === currentPassword) fieldErrors.newPassword = [...(fieldErrors.newPassword ?? []), "اختر كلمة مرور مختلفة عن الحالية."];
  if (newPassword !== confirmation) fieldErrors.confirmPassword = ["تأكيد كلمة المرور غير متطابق."];

  if (Object.keys(fieldErrors).length) {
    return { message: "راجع متطلبات كلمة المرور قبل الحفظ.", fieldErrors };
  }

  const db = getDb();
  const [storedAdmin] = await db.select({ passwordHash: admins.passwordHash }).from(admins).where(eq(admins.id, admin.id)).limit(1);
  if (!storedAdmin || !verifyPassword(storedAdmin.passwordHash, currentPassword)) {
    return { message: "تعذر تحديث كلمة المرور.", fieldErrors: { currentPassword: ["كلمة المرور الحالية غير صحيحة."] } };
  }

  const now = new Date();
  await db.update(admins).set({
    passwordHash: hashPassword(newPassword),
    failedLoginAttempts: 0,
    lockedUntil: null,
    updatedAt: now,
  }).where(eq(admins.id, admin.id));

  await db.update(adminSessions).set({ revokedAt: now }).where(and(
    eq(adminSessions.adminId, admin.id),
    ne(adminSessions.id, admin.sessionId),
    isNull(adminSessions.revokedAt),
  ));

  return { tone: "success", message: "تم تحديث كلمة المرور وإبطال الجلسات الأخرى بنجاح." };
}
