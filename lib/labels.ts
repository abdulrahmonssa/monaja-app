import type { DuaType, VerificationStatus } from "@/lib/types";

export const duaTypeLabels: Record<DuaType, string> = {
  quran: "من القرآن",
  sunnah: "من السنة",
  general: "دعاء عام",
};

export const verificationStatusLabels: Record<VerificationStatus, string> = {
  unverified: "غير محقق",
  verified: "موثق",
  derived: "صيغة مستنبطة",
  weak: "ضعيف",
  unestablished: "غير ثابت",
  not_dua: "ليس دعاء مستقلًا",
  duplicate: "مكرر أو مدمج",
};
