"use client";

import { Check, ChevronDown, Plus, RotateCcw, Search, Undo2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import type { AzkarEntry, AzkarGroupSummary, AzkarSection } from "@/lib/types";
import { cn } from "@/lib/utils";

const storageKey = "munajat-azkar-progress-v1";

interface StoredZikrProgress {
  count: number;
  date: string;
}

type StoredProgress = Record<string, StoredZikrProgress>;
type Counts = Record<string, number>;

function todayKey() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function readStoredProgress(): StoredProgress {
  try {
    const rawValue = window.localStorage.getItem(storageKey);
    if (!rawValue) return {};
    const parsed = JSON.parse(rawValue) as StoredProgress;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function persistGroupProgress(entries: AzkarEntry[], counts: Counts) {
  try {
    const stored = readStoredProgress();
    const date = todayKey();
    for (const entry of entries) {
      stored[entry.id] = { count: counts[entry.id] ?? 0, date };
    }
    window.localStorage.setItem(storageKey, JSON.stringify(stored));
  } catch { }
}

function normalizeArabic(value: string) {
  return value
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/\u0640/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[ً-ٰٟۖ-ۭ]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .toLowerCase();
}

function repetitionLabel(count: number) {
  if (count === 1) return "مرة واحدة";
  if (count === 2) return "مرتان";
  if (count >= 3 && count <= 10) return `${count} مرات`;
  return `${count} مرة`;
}

function completedRepetitions(entries: AzkarEntry[], counts: Counts) {
  return entries.reduce((total, entry) => total + Math.min(counts[entry.id] ?? 0, entry.repeatCount), 0);
}

function ProgressTrack({ value, label }: { value: number; label: string }) {
  const percentage = Math.max(0, Math.min(100, value));

  return (
    <div className="relative h-2.5 overflow-hidden rounded-full bg-sage-100" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(percentage)} aria-label={label}>
      <div className="absolute inset-y-0 right-0 rounded-full bg-sage-600 transition-all" style={{ width: `${percentage}%` }} />
    </div>
  );
}

interface ZikrCardProps {
  entry: AzkarEntry;
  count: number;
  onIncrement: () => void;
  onDecrement: () => void;
  onReset: () => void;
}

function ZikrCard({ entry, count, onIncrement, onDecrement, onReset }: ZikrCardProps) {
  const completed = count >= entry.repeatCount;
  const progress = (Math.min(count, entry.repeatCount) / entry.repeatCount) * 100;
  const zikrDescription = `الذكر رقم ${entry.sectionOrder} في باب ${entry.sectionTitle}`;

  return (
    <article className={cn("flex h-full flex-col gap-5 rounded-[1.75rem] border bg-white/90 p-5 shadow-soft transition", completed ? "border-sage-500/70" : "border-sage-200/80")}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-cream-200 px-3 py-1 text-xs font-bold text-charcoal-700">{repetitionLabel(entry.repeatCount)}</span>
        {completed ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-sage-100 px-3 py-1 text-xs font-bold text-sage-700">
            <Check className="size-3.5" aria-hidden="true" />
            اكتمل
          </span>
        ) : null}
      </div>

      <p className="flex-1 whitespace-pre-line font-naskh text-2xl leading-[2.1] text-charcoal-900">{entry.text}</p>

      <div className="space-y-3 border-t border-sage-100 pt-4">
        <div className="flex items-center justify-between gap-3 text-sm font-semibold">
          <span className="text-charcoal-600">التقدم</span>
          <span className={completed ? "text-sage-700" : "text-charcoal-800"}>{Math.min(count, entry.repeatCount)} من {entry.repeatCount}</span>
        </div>
        <ProgressTrack value={progress} label={`تقدم ${zikrDescription}`} />
        <div className="grid grid-cols-[1fr_auto_auto] gap-2">
          <Button type="button" onClick={onIncrement} disabled={completed} className="min-h-11" aria-label={`تسجيل تكرار ${zikrDescription}`}>
            {completed ? <Check className="size-4" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />}
            {completed ? "اكتمل الذكر" : entry.repeatCount === 1 ? "تمت القراءة" : "سجّل تكرارًا"}
          </Button>
          <Button type="button" variant="secondary" onClick={onDecrement} disabled={count === 0} className="min-h-11 px-3" aria-label={`التراجع عن آخر تكرار ${zikrDescription}`}>
            <Undo2 className="size-4" aria-hidden="true" />
            تراجع
          </Button>
          <Button type="button" variant="ghost" onClick={onReset} disabled={count === 0} className="min-h-11 px-3" aria-label={`إعادة عداد ${zikrDescription}`}>
            <RotateCcw className="size-4" aria-hidden="true" />
            إعادة
          </Button>
        </div>
      </div>
    </article>
  );
}

interface AzkarGroupExperienceProps {
  group: AzkarGroupSummary;
  sections: AzkarSection[];
}

export function AzkarGroupExperience({ group, sections }: AzkarGroupExperienceProps) {
  const allEntries = useMemo(() => sections.flatMap((section) => section.entries), [sections]);
  const totalRepetitions = useMemo(() => allEntries.reduce((total, entry) => total + entry.repeatCount, 0), [allEntries]);
  const zeroCounts = useMemo(() => Object.fromEntries(allEntries.map((entry) => [entry.id, 0])), [allEntries]);
  const [counts, setCounts] = useState<Counts>(zeroCounts);
  const [storageReady, setStorageReady] = useState(false);
  const [query, setQuery] = useState("");
  const [closedSections, setClosedSections] = useState<Record<string, boolean>>(() => Object.fromEntries(sections.slice(1).map((section) => [section.title, true])));

  useEffect(() => {
    const stored = readStoredProgress();
    const today = todayKey();
    const restored = Object.fromEntries(
      allEntries.map((entry) => {
        const item = stored[entry.id];
        return [entry.id, item?.date === today ? Math.max(0, Math.min(item.count, entry.repeatCount)) : 0];
      }),
    );
    // oxlint-disable-next-line react/set-state-in-effect
    setCounts(restored);
    setStorageReady(true);
  }, [allEntries]);

  useEffect(() => {
    if (!storageReady) return;
    persistGroupProgress(allEntries, counts);
  }, [allEntries, counts, storageReady]);

  const normalizedQuery = normalizeArabic(query);
  const visibleSections = useMemo(() => {
    if (!normalizedQuery) return sections;

    return sections
      .map((section) => ({
        ...section,
        entries: section.entries.filter((entry) => normalizeArabic(`${entry.text} ${entry.sectionTitle}`).includes(normalizedQuery)),
      }))
      .filter((section) => section.entries.length > 0);
  }, [normalizedQuery, sections]);

  const visibleEntries = visibleSections.flatMap((section) => section.entries);
  const completedEntries = allEntries.filter((entry) => (counts[entry.id] ?? 0) >= entry.repeatCount).length;
  const finishedRepetitions = completedRepetitions(allEntries, counts);
  const overallProgress = totalRepetitions ? (finishedRepetitions / totalRepetitions) * 100 : 0;

  function updateCount(entry: AzkarEntry, updater: (current: number) => number) {
    setCounts((current) => ({
      ...current,
      [entry.id]: Math.max(0, Math.min(entry.repeatCount, updater(current[entry.id] ?? 0))),
    }));
  }

  function resetGroup() {
    setCounts(zeroCounts);
  }

  return (
    <div className="space-y-6">
      <div className="rounded-4xl border border-sage-200/90 bg-cream-50/95 p-4 shadow-soft backdrop-blur-md sm:p-5">
        <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr_auto] lg:items-center">
          <div className="relative">
            <Search className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-charcoal-500" />
            <label htmlFor="azkar-search" className="sr-only">ابحث داخل {group.name}</label>
            <input
              id="azkar-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="ابحث في نص الذكر أو اسم الباب…"
              className="w-full rounded-full border border-sage-200 bg-white py-3 pl-4 pr-11 text-charcoal-900 transition placeholder:text-charcoal-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-500"
            />
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold">
              <span className="text-charcoal-700">اكتمل {completedEntries} من {allEntries.length} ذكرًا</span>
              <span className="text-sage-700">{finishedRepetitions} من {totalRepetitions} تكرارًا</span>
            </div>
            <ProgressTrack value={overallProgress} label={`التقدم الكامل في ${group.name}`} />
          </div>

          <Button type="button" variant="outline" onClick={resetGroup} disabled={finishedRepetitions === 0} className="justify-self-start lg:justify-self-end">
            <RotateCcw className="size-4" aria-hidden="true" />
            تصفير التقدم
          </Button>
        </div>
        <p className="mt-3 text-xs leading-5 text-charcoal-600">يُحفظ التقدم على هذا الجهاز فقط، ويُصفَّر تلقائيًا مع بداية يوم جديد حتى يبقى ورد اليوم واضحًا.</p>
      </div>

      {normalizedQuery ? (
        <p className="text-sm font-semibold text-charcoal-700">عدد نتائج البحث: {visibleEntries.length}</p>
      ) : null}

      {visibleSections.length ? visibleSections.map((section, sectionIndex) => {
        const isOpen = Boolean(normalizedQuery) || !closedSections[section.title];
        const sectionRepetitions = section.entries.reduce((total, entry) => total + entry.repeatCount, 0);
        const sectionFinished = completedRepetitions(section.entries, counts);
        const sectionProgress = sectionRepetitions ? (sectionFinished / sectionRepetitions) * 100 : 0;

        return (
          <section key={section.title} className="overflow-hidden rounded-4xl border border-sage-200/80 bg-white/55 shadow-sm">
            <button
              type="button"
              className="flex w-full flex-col gap-3 p-5 text-right transition hover:bg-sage-100/50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] sm:p-6"
              aria-expanded={isOpen}
              aria-controls={`azkar-section-${sectionIndex}`}
              onClick={() => setClosedSections((current) => ({ ...current, [section.title]: !current[section.title] }))}
            >
              <span className="flex flex-wrap items-center gap-3">
                <span className="flex-1 text-xl font-bold text-charcoal-900 sm:text-2xl">{section.title}</span>
                <span className="rounded-full bg-cream-200 px-3 py-1 text-xs font-bold text-charcoal-700">الأذكار: {section.entries.length}</span>
                <ChevronDown className={cn("size-5 text-sage-700 transition", isOpen ? "rotate-180" : "")} aria-hidden="true" />
              </span>
              <span className="grid gap-2 sm:grid-cols-[1fr_auto] sm:items-center">
                <ProgressTrack value={sectionProgress} label={`تقدم باب ${section.title}`} />
                <span className="text-sm font-semibold text-sage-700">{sectionFinished} من {sectionRepetitions}</span>
              </span>
            </button>

            {isOpen ? (
              <div id={`azkar-section-${sectionIndex}`} className="grid gap-5 border-t border-sage-100 p-4 sm:p-5 xl:grid-cols-2">
                {section.entries.map((entry) => (
                  <ZikrCard
                    key={entry.id}
                    entry={entry}
                    count={counts[entry.id] ?? 0}
                    onIncrement={() => updateCount(entry, (current) => current + 1)}
                    onDecrement={() => updateCount(entry, (current) => current - 1)}
                    onReset={() => updateCount(entry, () => 0)}
                  />
                ))}
              </div>
            ) : null}
          </section>
        );
      }) : (
        <div className="rounded-4xl border border-sage-200 bg-white/80 p-8 text-center text-charcoal-600">
          لا توجد أذكار مطابقة لبحثك داخل هذا القسم.
        </div>
      )}
    </div>
  );
}
