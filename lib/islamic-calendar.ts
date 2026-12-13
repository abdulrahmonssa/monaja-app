export interface HijriDateParts {
  day: number;
  month: number;
  year: number;
}

const islamicCalendars = ["islamic-umalqura", "islamic"] as const;

function createIslamicFormatter(baseLocale: string, options: Intl.DateTimeFormatOptions) {
  for (const calendar of islamicCalendars) {
    try {
      const formatter = new Intl.DateTimeFormat(`${baseLocale}-u-ca-${calendar}`, options);
      if (formatter.resolvedOptions().calendar === calendar) return formatter;
    } catch {
    }
  }

  return null;
}

const numericHijriFormatter = createIslamicFormatter("en", {
  day: "numeric",
  month: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

const arabicHijriFormatter = createIslamicFormatter("ar-SA", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const arabicHijriDayFormatter = createIslamicFormatter("ar-SA", {
  day: "numeric",
  timeZone: "UTC",
});

const arabicGregorianFormatter = new Intl.DateTimeFormat("ar-SA", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export function islamicCalendarSupported() {
  return Boolean(numericHijriFormatter && arabicHijriFormatter);
}

export function getHijriParts(date: Date): HijriDateParts {
  if (!numericHijriFormatter) throw new Error("Islamic calendar formatting is not supported in this runtime.");

  const parts = numericHijriFormatter.formatToParts(date);
  const values = Object.fromEntries(parts.filter((part) => part.type !== "literal").map((part) => [part.type, part.value]));
  return {
    day: Number.parseInt(values.day ?? "0", 10),
    month: Number.parseInt(values.month ?? "0", 10),
    year: Number.parseInt(values.year ?? "0", 10),
  };
}

export function formatHijriDate(date: Date) {
  if (!arabicHijriFormatter) throw new Error("Islamic calendar formatting is not supported in this runtime.");
  return arabicHijriFormatter.format(date);
}

export function formatHijriDay(date: Date) {
  if (!arabicHijriDayFormatter) throw new Error("Islamic calendar formatting is not supported in this runtime.");
  return arabicHijriDayFormatter.format(date);
}

export function formatGregorianDate(date: Date) {
  return arabicGregorianFormatter.format(date);
}

export function utcNoon(date: Date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 12));
}

export function addUtcDays(date: Date, days: number) {
  const next = new Date(date.getTime());
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

export function parseDateOnlyUtc(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return null;
  const date = new Date(Date.UTC(year, month - 1, day, 12));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day ? date : null;
}
