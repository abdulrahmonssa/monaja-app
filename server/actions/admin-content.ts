"use server";

import { and, count, eq, inArray, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { FormState } from "@/lib/form-state";
import type { DuaType, VerificationStatus } from "@/lib/types";
import { requireAdmin } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { categories, duaCategories, duaOccasions, duas, occasions } from "@/server/db/schema";

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const duaTypes: DuaType[] = ["quran", "sunnah", "general"];
const verificationStatuses: VerificationStatus[] = ["unverified", "verified", "derived", "weak", "unestablished", "not_dua", "duplicate"];
const publishableStatuses: VerificationStatus[] = ["verified", "derived"];

function textValue(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function optionalText(formData: FormData, key: string) {
  const value = textValue(formData, key);
  return value || null;
}

function addFieldError(fieldErrors: Record<string, string[]>, field: string, message: string) {
  fieldErrors[field] = [...(fieldErrors[field] ?? []), message];
}

function revalidateContent() {
  revalidatePath("/");
  revalidatePath("/duas");
  revalidatePath("/categories");
  revalidatePath("/occasions");
  revalidatePath("/offline");
  revalidatePath("/api/offline-content");
  revalidatePath("/admin");
  revalidatePath("/admin/duas");
  revalidatePath("/admin/categories");
  revalidatePath("/admin/occasions");
}

function validateDuaForm(formData: FormData) {
  const fieldErrors: Record<string, string[]> = {};
  const text = textValue(formData, "text");
  const slug = textValue(formData, "slug").toLowerCase();
  const type = textValue(formData, "type") as DuaType;
  const verificationStatus = textValue(formData, "verificationStatus") as VerificationStatus;
  const repeatCount = Number.parseInt(textValue(formData, "repeatCount") || "1", 10);
  const published = formData.get("published") === "on";
  const featured = formData.get("featured") === "on";
  const source = optionalText(formData, "source");
  const sourceReference = optionalText(formData, "sourceReference");
  const hadithGrade = optionalText(formData, "hadithGrade");
  const gradingAuthority = optionalText(formData, "gradingAuthority");
  const editorialNotes = optionalText(formData, "editorialNotes");

  if (text.length < 5) addFieldError(fieldErrors, "text", "نص الدعاء مطلوب ويجب ألا يقل عن خمسة أحرف.");
  if (!slugPattern.test(slug)) addFieldError(fieldErrors, "slug", "استخدم رابطًا لاتينيًا صغيرًا بصيغة مثل laylat-al-qadr-dua.");
  if (slug.length > 220) addFieldError(fieldErrors, "slug", "الرابط المختصر طويل جدًا.");
  if (source && source.length > 220) addFieldError(fieldErrors, "source", "اسم المصدر طويل جدًا.");
  if (sourceReference && sourceReference.length > 220) addFieldError(fieldErrors, "sourceReference", "المرجع التفصيلي طويل جدًا.");
  if (hadithGrade && hadithGrade.length > 100) addFieldError(fieldErrors, "hadithGrade", "درجة الحديث طويلة جدًا.");
  if (gradingAuthority && gradingAuthority.length > 180) addFieldError(fieldErrors, "gradingAuthority", "جهة التخريج طويلة جدًا.");
  if (!duaTypes.includes(type)) addFieldError(fieldErrors, "type", "اختر نوع الدعاء.");
  if (!verificationStatuses.includes(verificationStatus)) addFieldError(fieldErrors, "verificationStatus", "اختر حالة توثيق صحيحة.");
  if (!Number.isInteger(repeatCount) || repeatCount < 1 || repeatCount > 100) addFieldError(fieldErrors, "repeatCount", "عدد التكرار يجب أن يكون بين 1 و100.");

  if (published && !publishableStatuses.includes(verificationStatus)) {
    addFieldError(fieldErrors, "published", "لا يمكن نشر إلا السجلات الموثقة أو الصيغ المستنبطة الموسومة.");
  }

  if (published && type === "quran" && (!source || !sourceReference)) {
    addFieldError(fieldErrors, "source", "أدخل المصدر والمرجع للنص القرآني قبل النشر.");
  }

  if (published && type === "sunnah") {
    if (!source || !sourceReference) addFieldError(fieldErrors, "source", "أدخل المصدر والمرجع الحديثي قبل النشر.");
    if (!hadithGrade) addFieldError(fieldErrors, "hadithGrade", "أدخل درجة الحديث قبل نشر دعاء من السنة.");
    if (!gradingAuthority) addFieldError(fieldErrors, "gradingAuthority", "أدخل جهة التخريج أو التصحيح قبل النشر.");
  }

  if (verificationStatus === "derived" && !editorialNotes) {
    addFieldError(fieldErrors, "editorialNotes", "اشرح في الملاحظات أن الصيغة مستنبطة وليست لفظًا ثابتًا.");
  }

  const categoryIds = [...new Set(formData.getAll("categoryIds").map(String).filter(Boolean))];
  const occasionIds = [...new Set(formData.getAll("occasionIds").map(String).filter(Boolean))];

  for (const id of categoryIds) {
    if (!uuidPattern.test(id)) addFieldError(fieldErrors, "categoryIds", "يوجد تصنيف غير صالح في الطلب.");
  }
  for (const id of occasionIds) {
    if (!uuidPattern.test(id)) addFieldError(fieldErrors, "occasionIds", "توجد مناسبة غير صالحة في الطلب.");
  }

  return {
    fieldErrors,
    input: {
      text,
      slug,
      type,
      verificationStatus,
      repeatCount,
      published,
      featured,
      source,
      sourceReference,
      hadithGrade,
      gradingAuthority,
      editorialNotes,
      categoryIds,
      occasionIds,
    },
  };
}

async function validateTaxonomyIds(input: { categoryIds: string[]; occasionIds: string[] }, fieldErrors: Record<string, string[]>) {
  const db = getDb();

  if (input.categoryIds.length) {
    const rows = await db.select({ id: categories.id }).from(categories).where(inArray(categories.id, input.categoryIds));
    if (rows.length !== input.categoryIds.length) addFieldError(fieldErrors, "categoryIds", "بعض التصنيفات المحددة غير موجودة.");
  }

  if (input.occasionIds.length) {
    const rows = await db.select({ id: occasions.id }).from(occasions).where(inArray(occasions.id, input.occasionIds));
    if (rows.length !== input.occasionIds.length) addFieldError(fieldErrors, "occasionIds", "بعض المناسبات المحددة غير موجودة.");
  }
}

export async function saveDuaAction(_previousState: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();

  const id = textValue(formData, "id");
  const { input, fieldErrors } = validateDuaForm(formData);

  if (id && !uuidPattern.test(id)) {
    return { message: "معرّف الدعاء غير صالح." };
  }

  await validateTaxonomyIds(input, fieldErrors);
  if (Object.keys(fieldErrors).length) {
    return { message: "راجع الحقول المطلوبة قبل الحفظ.", fieldErrors };
  }

  const db = getDb();
  const duplicateConditions = [eq(duas.slug, input.slug)];
  if (id) duplicateConditions.push(ne(duas.id, id));
  const [duplicate] = await db.select({ id: duas.id }).from(duas).where(and(...duplicateConditions)).limit(1);

  if (duplicate) {
    return { message: "رابط الدعاء مستخدم بالفعل.", fieldErrors: { slug: ["اختر رابطًا مختصرًا مختلفًا."] } };
  }

  try {
    await db.transaction(async (tx) => {
      let duaId = id;
      const values = {
        text: input.text,
        slug: input.slug,
        type: input.type,
        verificationStatus: input.verificationStatus,
        repeatCount: input.repeatCount,
        published: input.published,
        featured: input.featured,
        source: input.source,
        sourceReference: input.sourceReference,
        hadithGrade: input.hadithGrade,
        gradingAuthority: input.gradingAuthority,
        editorialNotes: input.editorialNotes,
        updatedAt: new Date(),
      };

      if (duaId) {
        await tx.update(duas).set(values).where(eq(duas.id, duaId));
      } else {
        const [created] = await tx.insert(duas).values({ ...values, externalId: null }).returning({ id: duas.id });
        duaId = created.id;
      }

      await tx.delete(duaCategories).where(eq(duaCategories.duaId, duaId));
      await tx.delete(duaOccasions).where(eq(duaOccasions.duaId, duaId));

      if (input.categoryIds.length) {
        await tx.insert(duaCategories).values(input.categoryIds.map((categoryId) => ({ duaId, categoryId })));
      }

      if (input.occasionIds.length) {
        await tx.insert(duaOccasions).values(input.occasionIds.map((occasionId) => ({ duaId, occasionId })));
      }
    });
  } catch (error) {
    console.error("Failed to save dua", error);
    return { message: "تعذر حفظ الدعاء. تأكد من البيانات ثم حاول مرة أخرى." };
  }

  revalidateContent();
  redirect(id ? `/admin/duas/${id}?saved=1` : "/admin/duas?saved=1");
}

export async function deleteDuaAction(_previousState: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();

  const id = textValue(formData, "id");
  const confirmed = formData.get("confirm") === "yes";

  if (!uuidPattern.test(id)) return { message: "معرّف الدعاء غير صالح." };
  if (!confirmed) return { message: "فعّل تأكيد الحذف قبل متابعة هذه العملية." };

  try {
    await getDb().delete(duas).where(eq(duas.id, id));
  } catch (error) {
    console.error("Failed to delete dua", error);
    return { message: "تعذر حذف الدعاء." };
  }

  revalidateContent();
  redirect("/admin/duas?deleted=1");
}

function validateTaxonomyForm(formData: FormData) {
  const fieldErrors: Record<string, string[]> = {};
  const kind = textValue(formData, "kind");
  const name = textValue(formData, "name");
  const slug = textValue(formData, "slug").toLowerCase();
  const description = optionalText(formData, "description");
  const icon = optionalText(formData, "icon");
  const startDate = optionalText(formData, "startDate");
  const endDate = optionalText(formData, "endDate");

  if (kind !== "category" && kind !== "occasion") addFieldError(fieldErrors, "kind", "نوع التصنيف غير صالح.");
  if (name.length < 2) addFieldError(fieldErrors, "name", "الاسم مطلوب.");
  if (name.length > 160) addFieldError(fieldErrors, "name", "الاسم طويل جدًا.");
  if (!slugPattern.test(slug)) addFieldError(fieldErrors, "slug", "استخدم رابطًا لاتينيًا صغيرًا مثل morning-adhkar.");
  if (slug.length > 180) addFieldError(fieldErrors, "slug", "الرابط المختصر طويل جدًا.");
  if (icon && icon.length > 80) addFieldError(fieldErrors, "icon", "اسم الأيقونة طويل جدًا.");

  if (kind === "occasion") {
    if (startDate && !datePattern.test(startDate)) addFieldError(fieldErrors, "startDate", "صيغة تاريخ البداية غير صحيحة.");
    if (endDate && !datePattern.test(endDate)) addFieldError(fieldErrors, "endDate", "صيغة تاريخ النهاية غير صحيحة.");
    if ((startDate && !endDate) || (!startDate && endDate)) {
      addFieldError(fieldErrors, "endDate", "أدخل تاريخي البداية والنهاية معًا أو اتركهما فارغين للحساب التلقائي.");
    }
    if (startDate && endDate && endDate < startDate) addFieldError(fieldErrors, "endDate", "تاريخ النهاية يجب ألا يسبق تاريخ البداية.");
  }

  return { fieldErrors, input: { kind, name, slug, description, icon, startDate, endDate } };
}

export async function saveTaxonomyAction(_previousState: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();

  const id = textValue(formData, "id");
  const { input, fieldErrors } = validateTaxonomyForm(formData);

  if (id && !uuidPattern.test(id)) return { message: "المعرّف غير صالح." };
  if (Object.keys(fieldErrors).length) return { message: "راجع الحقول المطلوبة قبل الحفظ.", fieldErrors };

  const db = getDb();
  const table = input.kind === "category" ? categories : occasions;
  const duplicateConditions = [eq(table.slug, input.slug)];
  if (id) duplicateConditions.push(ne(table.id, id));
  const [duplicate] = await db.select({ id: table.id }).from(table).where(and(...duplicateConditions)).limit(1);

  if (duplicate) {
    return { message: "الرابط المختصر مستخدم بالفعل.", fieldErrors: { slug: ["اختر رابطًا مختلفًا."] } };
  }

  try {
    if (input.kind === "category") {
      const values = { name: input.name, slug: input.slug, description: input.description, icon: input.icon };
      if (id) await db.update(categories).set(values).where(eq(categories.id, id));
      else await db.insert(categories).values(values);
    } else {
      const values = { name: input.name, slug: input.slug, description: input.description, startDate: input.startDate, endDate: input.endDate };
      if (id) await db.update(occasions).set(values).where(eq(occasions.id, id));
      else await db.insert(occasions).values(values);
    }
  } catch (error) {
    console.error("Failed to save taxonomy", error);
    return { message: "تعذر حفظ السجل. حاول مرة أخرى." };
  }

  revalidateContent();
  redirect(input.kind === "category" ? `/admin/categories${id ? `/${id}` : ""}?saved=1` : `/admin/occasions${id ? `/${id}` : ""}?saved=1`);
}

export async function deleteTaxonomyAction(_previousState: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();

  const kind = textValue(formData, "kind");
  const id = textValue(formData, "id");
  const confirmed = formData.get("confirm") === "yes";

  if (kind !== "category" && kind !== "occasion") return { message: "نوع السجل غير صالح." };
  if (!uuidPattern.test(id)) return { message: "المعرّف غير صالح." };
  if (!confirmed) return { message: "فعّل تأكيد الحذف قبل متابعة هذه العملية." };

  const db = getDb();

  try {
    if (kind === "category") {
      const [linked] = await db.select({ value: count() }).from(duaCategories).where(eq(duaCategories.categoryId, id));
      if ((linked?.value ?? 0) > 0) return { message: "لا يمكن حذف التصنيف وهو مرتبط بأدعية. أزل الارتباطات أولًا." };
      await db.delete(categories).where(eq(categories.id, id));
    } else {
      const [linked] = await db.select({ value: count() }).from(duaOccasions).where(eq(duaOccasions.occasionId, id));
      if ((linked?.value ?? 0) > 0) return { message: "لا يمكن حذف المناسبة وهي مرتبطة بأدعية. أزل الارتباطات أولًا." };
      await db.delete(occasions).where(eq(occasions.id, id));
    }
  } catch (error) {
    console.error("Failed to delete taxonomy", error);
    return { message: "تعذر حذف السجل." };
  }

  revalidateContent();
  redirect(kind === "category" ? "/admin/categories?deleted=1" : "/admin/occasions?deleted=1");
}
