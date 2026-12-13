"use client";

import { Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { verificationStatusLabels } from "@/lib/labels";
import type { CategorySummary, DuaSummary, OccasionSummary } from "@/lib/types";

const snapshotUrl = "/api/offline-content";

const typeLabels = {
  quran: "من القرآن",
  sunnah: "من السنة",
  general: "دعاء عام",
} as const;

interface OfflineSnapshot {
  generatedAt: string;
  totalDuas: number;
  duas: DuaSummary[];
  categories: CategorySummary[];
  occasions: OccasionSummary[];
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

async function loadSnapshot(): Promise<OfflineSnapshot> {
  try {
    const freshResponse = await fetch(snapshotUrl, { cache: "no-store" });
    if (freshResponse.ok) return (await freshResponse.json()) as OfflineSnapshot;
  } catch { }

  if ("caches" in window) {
    const cachedResponse = await caches.match(snapshotUrl);
    if (cachedResponse?.ok) return (await cachedResponse.json()) as OfflineSnapshot;
  }

  throw new Error("Offline snapshot is not available");
}

export function OfflineLibrary() {
  const [snapshot, setSnapshot] = useState<OfflineSnapshot | null>(null);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    loadSnapshot()
      .then((data) => {
        if (cancelled) return;
        setSnapshot(data);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setFailed(true);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredDuas = useMemo(() => {
    if (!snapshot) return [];
    const normalizedQuery = normalizeArabic(query);
    if (!normalizedQuery) return snapshot.duas;

    return snapshot.duas.filter((dua) => {
      const searchable = normalizeArabic(`${dua.text} ${dua.source ?? ""} ${dua.sourceReference ?? ""} ${dua.categories.map((category) => category.name).join(" ")}`);
      return searchable.includes(normalizedQuery);
    });
  }, [query, snapshot]);

  const visibleDuas = filteredDuas.slice(0, 24);

  return (
    <section className="mt-10" aria-label="مكتبة الأدعية المحفوظة">
      <div className="rounded-4xl border border-sage-200 bg-white/85 p-4 shadow-soft sm:p-5">
        <label htmlFor="offline-search" className="mb-3 block text-sm font-bold text-charcoal-900">
          ابحث في الأدعية المحفوظة
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-charcoal-500" />
          <input
            id="offline-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="مثال: الرزق، الخوف، سورة البقرة…"
            className="w-full rounded-full border border-sage-200 bg-cream-50 py-3 pl-4 pr-11 text-charcoal-900 transition placeholder:text-charcoal-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-500"
          />
        </div>
        <p className="mt-3 text-sm text-charcoal-600">
          {loading ? "جاري قراءة النسخة المحفوظة…" : null}
          {!loading && snapshot ? `متاح الآن ${filteredDuas.length} من ${snapshot.totalDuas} دعاء محفوظ على هذا الجهاز.` : null}
          {!loading && failed ? "لم تكتمل النسخة المحفوظة بعد. افتح التطبيق مرة واحدة وأنت متصل بالإنترنت حتى يتم تجهيزها." : null}
        </p>
      </div>

      {visibleDuas.length ? (
        <div className="mt-6 columns-1 gap-5 sm:columns-2">
          {visibleDuas.map((dua) => (
            <article key={dua.id} className="mb-5 break-inside-avoid rounded-[1.75rem] border border-sage-200/80 bg-white p-5 shadow-soft">
              <div className="mb-4 flex flex-wrap gap-2">
                <span className="rounded-full bg-sage-100 px-3 py-1 text-xs font-bold text-sage-700">{typeLabels[dua.type]}</span>
                {dua.categories.slice(0, 2).map((category) => (
                  <span key={category.id} className="rounded-full bg-cream-200 px-3 py-1 text-xs font-semibold text-charcoal-700">
                    {category.name}
                  </span>
                ))}
              </div>
              <p className="font-quran text-xl leading-10 text-charcoal-900">{dua.text}</p>
              {dua.source || dua.sourceReference ? (
                <div className="mt-4 border-t border-sage-100 pt-3 text-sm leading-6 text-charcoal-600">
                  <p>{[dua.source, dua.sourceReference].filter(Boolean).join(" — ")}</p>
                  <p className="mt-1 font-semibold text-sage-700">
                    {verificationStatusLabels[dua.verificationStatus]}
                    {dua.hadithGrade ? ` — ${dua.hadithGrade}` : ""}
                  </p>
                  {dua.editorialNotes ? <p className="mt-2 text-charcoal-500">{dua.editorialNotes}</p> : null}
                </div>
              ) : null}
            </article>
          ))}
        </div>
      ) : null}

      {!loading && snapshot && !visibleDuas.length ? (
        <div className="mt-6 rounded-[1.75rem] border border-sage-200 bg-white p-8 text-center text-charcoal-600">
          لا توجد نتائج مطابقة في النسخة المحفوظة.
        </div>
      ) : null}
    </section>
  );
}
