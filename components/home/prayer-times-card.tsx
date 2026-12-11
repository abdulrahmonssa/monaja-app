"use client";

import { LocateFixed, MapPin, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";

const prayerNames = [
  ["Fajr", "الفجر"],
  ["Dhuhr", "الظهر"],
  ["Asr", "العصر"],
  ["Maghrib", "المغرب"],
  ["Isha", "العشاء"],
] as const;

type Timings = Record<(typeof prayerNames)[number][0], string>;

interface PrayerCache {
  date: string;
  label: string;
  timings: Timings;
}

const cacheKey = "munajat-prayer-times";

function arabicDigits(value: string) {
  return value.replace(/\d/g, (digit) => "٠١٢٣٤٥٦٧٨٩"[Number(digit)]);
}

function formatTime(value: string) {
  const [rawHour, minute] = value.split(":").map(Number);
  const suffix = rawHour >= 12 ? "م" : "ص";
  const hour = rawHour % 12 || 12;
  return arabicDigits(`${hour}:${String(minute).padStart(2, "0")} ${suffix}`);
}

function minutes(value: string) {
  const [hour, minute] = value.split(":").map(Number);
  return hour * 60 + minute;
}

function findNextPrayer(timings: Timings) {
  const now = new Date();
  const current = now.getHours() * 60 + now.getMinutes();
  return prayerNames.find(([key]) => minutes(timings[key]) > current)?.[0] ?? "Fajr";
}

export function PrayerTimesCard() {
  const [data, setData] = useState<PrayerCache | null>(null);
  const [nextPrayer, setNextPrayer] = useState<(typeof prayerNames)[number][0] | null>(null);
  const [status, setStatus] = useState("جاري تحميل المواقيت…");
  const [isLocating, setIsLocating] = useState(false);

  async function loadTimings(query: string, label: string) {
    const response = await fetch(`https://api.aladhan.com/v1/${query}`);
    if (!response.ok) throw new Error("Prayer times request failed");
    const json = await response.json();
    const next = {
      date: json.data.date.gregorian.date,
      label,
      timings: Object.fromEntries(prayerNames.map(([key]) => [key, json.data.timings[key].slice(0, 5)])) as Timings,
    };
    localStorage.setItem(cacheKey, JSON.stringify(next));
    setData(next);
    setNextPrayer(findNextPrayer(next.timings));
    setStatus("محدث اليوم");
  }

  useEffect(() => {
    let cached: PrayerCache | null = null;
    try {
      const stored = localStorage.getItem(cacheKey);
      cached = stored ? (JSON.parse(stored) as PrayerCache) : null;
    } catch {
      cached = null;
    }

    if (cached) {
      // oxlint-disable-next-line react/set-state-in-effect
      setData(cached);
      setNextPrayer(findNextPrayer(cached.timings));
      setStatus("معروضة من آخر تحميل — تعمل دون اتصال");
    }

    loadTimings("timingsByCity?city=Cairo&country=Egypt&method=5", "القاهرة، مصر").catch(() => {
      setStatus((current) => (cached ? current : "تعذر تحديث المواقيت الآن"));
    });
  }, []);

  function useLocation() {
    if (!navigator.geolocation) {
      setStatus("المتصفح لا يدعم تحديد الموقع");
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const timestamp = Math.floor(Date.now() / 1000);
        loadTimings(`timings/${timestamp}?latitude=${coords.latitude}&longitude=${coords.longitude}&method=5`, "حسب موقعك الحالي")
          .catch(() => setStatus("تعذر تحديث المواقيت حسب الموقع"))
          .finally(() => setIsLocating(false));
      },
      () => {
        setIsLocating(false);
        setStatus("لم يتم السماح بالموقع — تظهر مواقيت القاهرة");
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 },
    );
  }

  return (
    <section className="rounded-[2rem] border border-sage-200 bg-white/90 p-5 shadow-[0_24px_70px_rgb(75_93_69/0.16)] backdrop-blur sm:p-6" aria-label="مواقيت الصلاة">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-sage-700">مواقيت الصلاة</p>
          <h2 className="text-xl font-bold text-charcoal-900">صلاتك في يومك</h2>
        </div>
        <button type="button" onClick={useLocation} className="inline-flex items-center gap-2 rounded-full bg-sage-600 px-4 py-2 text-sm font-semibold text-cream-50 transition hover:bg-sage-700">
          {isLocating ? <RefreshCw className="size-4 animate-spin" /> : <LocateFixed className="size-4" />}
          استخدم موقعي
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {data ? prayerNames.map(([key, label]) => (
          <div key={key} className={`rounded-3xl border p-4 text-center ${nextPrayer === key ? "border-sage-500 bg-sage-100" : "border-sage-200/70 bg-cream-100/55"}`}>
            <p className="text-sm font-semibold text-charcoal-600">{label}</p>
            <p className="mt-2 text-xl font-bold text-charcoal-900">{formatTime(data.timings[key])}</p>
          </div>
        )) : <p className="col-span-full py-6 text-center text-charcoal-600">{status}</p>}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-charcoal-600">
        <MapPin className="size-4 text-sage-600" />
        <span>{data?.label ?? "القاهرة، مصر"}</span>
        <span aria-hidden="true">•</span>
        <span>{status}</span>
      </div>
    </section>
  );
}
