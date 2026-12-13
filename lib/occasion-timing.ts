import {
  addUtcDays,
  formatGregorianDate,
  formatHijriDate,
  formatHijriDay,
  getHijriParts,
  islamicCalendarSupported,
  parseDateOnlyUtc,
  utcNoon,
} from "@/lib/islamic-calendar";

export interface OccasionTiming {
  statusLabel: string;
  hijriLabel: string;
  gregorianLabel: string | null;
  note: string;
  isCurrent: boolean;
  isManual: boolean;
}

interface OccasionDateSource {
  slug: string;
  startDate: string | null;
  endDate: string | null;
}

interface HijriOccurrenceRule {
  startMonth: number;
  startDay: number;
  endMonth: number;
  endDay: number | "endOfMonth";
  note?: string;
}

const moonSightingNote = "الحساب بحسب تقويم أم القرى وقد يختلف التثبت العملي باختلاف رؤية الهلال.";
const manualDateNote = "هذا موعد مخصص تم إدخاله من لوحة التحكم بدلًا من الحساب الهجري التلقائي.";

const hijriOccurrenceRules: Record<string, HijriOccurrenceRule> = {
  ramadan: {
    startMonth: 9,
    startDay: 1,
    endMonth: 9,
    endDay: "endOfMonth",
  },
  "last-ten-nights": {
    startMonth: 9,
    startDay: 21,
    endMonth: 9,
    endDay: "endOfMonth",
  },
  "laylat-al-qadr": {
    startMonth: 9,
    startDay: 21,
    endMonth: 9,
    endDay: "endOfMonth",
    note: "ليلة القدر لا تُجزم في ليلة واحدة؛ تُتحرى في الليالي الوترية من العشر الأواخر.",
  },
  arafah: {
    startMonth: 12,
    startDay: 9,
    endMonth: 12,
    endDay: 9,
  },
  "eid-al-adha": {
    startMonth: 12,
    startDay: 10,
    endMonth: 12,
    endDay: 13,
  },
  "eid-al-fitr": {
    startMonth: 10,
    startDay: 1,
    endMonth: 10,
    endDay: 1,
  },
};

function sameUtcDay(first: Date, second: Date) {
  return first.getTime() === second.getTime();
}

function formatRange(start: Date, end: Date, formatter: (date: Date) => string) {
  const startLabel = formatter(start);
  return sameUtcDay(start, end) ? startLabel : `${startLabel} — ${formatter(end)}`;
}

function formatHijriRange(start: Date, end: Date) {
  if (sameUtcDay(start, end)) return formatHijriDate(start);
  const startParts = getHijriParts(start);
  const endParts = getHijriParts(end);
  if (startParts.year === endParts.year && startParts.month === endParts.month) {
    return `${formatHijriDay(start)}–${formatHijriDate(end)}`;
  }
  return formatRange(start, end, formatHijriDate);
}

function formatDisplayRange(start: Date, end: Date) {
  return {
    hijri: formatHijriRange(start, end),
    gregorian: formatRange(start, end, formatGregorianDate),
  };
}

function resolveOccurrenceEnd(start: Date, rule: HijriOccurrenceRule) {
  if (rule.endDay === "endOfMonth") {
    let end = start;
    for (let offset = 1; offset <= 31; offset += 1) {
      const candidate = addUtcDays(start, offset);
      if (getHijriParts(candidate).month !== rule.endMonth) break;
      end = candidate;
    }
    return end;
  }

  for (let offset = 0; offset <= 40; offset += 1) {
    const candidate = addUtcDays(start, offset);
    const parts = getHijriParts(candidate);
    if (parts.month === rule.endMonth && parts.day === rule.endDay) return candidate;
  }

  return start;
}

function findHijriOccurrence(rule: HijriOccurrenceRule, referenceDate: Date) {
  const today = utcNoon(referenceDate);

  for (let offset = -40; offset < 400; offset += 1) {
    const start = addUtcDays(today, offset);
    const parts = getHijriParts(start);
    if (parts.month !== rule.startMonth || parts.day !== rule.startDay) continue;

    const end = resolveOccurrenceEnd(start, rule);
    if (end.getTime() >= today.getTime()) return { start, end };
  }

  return null;
}

function manualOccasionTiming(occasion: OccasionDateSource, today: Date): OccasionTiming | null {
  if (!occasion.startDate || !occasion.endDate) return null;

  const start = parseDateOnlyUtc(occasion.startDate);
  const end = parseDateOnlyUtc(occasion.endDate);
  if (!start || !end) return null;

  const isCurrent = start.getTime() <= today.getTime() && end.getTime() >= today.getTime();
  return {
    statusLabel: isCurrent ? "جارية الآن" : "الموعد القادم",
    hijriLabel: formatDisplayRange(start, end).hijri,
    gregorianLabel: formatDisplayRange(start, end).gregorian,
    note: manualDateNote,
    isCurrent,
    isManual: true,
  };
}

function fridayTiming(today: Date): OccasionTiming {
  const daysUntilFriday = (5 - today.getUTCDay() + 7) % 7;
  const nextFriday = addUtcDays(today, daysUntilFriday);
  const isCurrent = daysUntilFriday === 0;

  return {
    statusLabel: isCurrent ? "جارية اليوم" : "الموعد القادم",
    hijriLabel: `يتكرر كل جمعة — ${formatHijriDate(nextFriday)}`,
    gregorianLabel: formatGregorianDate(nextFriday),
    note: "يوم الجمعة مناسبة أسبوعية ولا يرتبط بتاريخ هجري ثابت.",
    isCurrent,
    isManual: false,
  };
}

export function getOccasionTiming(occasion: OccasionDateSource, referenceDate = new Date()): OccasionTiming | null {
  if (!islamicCalendarSupported()) return null;

  const today = utcNoon(referenceDate);
  const manualTiming = manualOccasionTiming(occasion, today);
  if (manualTiming) return manualTiming;

  if (occasion.slug === "friday") return fridayTiming(today);

  const rule = hijriOccurrenceRules[occasion.slug];
  if (!rule) return null;

  const occurrence = findHijriOccurrence(rule, today);
  if (!occurrence) return null;

  const isCurrent = occurrence.start.getTime() <= today.getTime() && occurrence.end.getTime() >= today.getTime();
  return {
    statusLabel: isCurrent ? "جارية الآن" : "الموعد القادم",
    hijriLabel: formatDisplayRange(occurrence.start, occurrence.end).hijri,
    gregorianLabel: formatDisplayRange(occurrence.start, occurrence.end).gregorian,
    note: rule.note ? `${rule.note} ${moonSightingNote}` : moonSightingNote,
    isCurrent,
    isManual: false,
  };
}
