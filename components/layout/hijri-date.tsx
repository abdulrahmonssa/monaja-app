"use client";

import { useSyncExternalStore } from "react";
import { formatHijriDate, islamicCalendarSupported } from "@/lib/islamic-calendar";

const unavailableLabel = "التقويم الهجري غير مدعوم في هذا المتصفح";
const loadingLabel = "جاري تحديد التاريخ الهجري…";

function subscribe(callback: () => void) {
  const interval = window.setInterval(callback, 30 * 60 * 1000);
  window.addEventListener("focus", callback);
  return () => {
    window.clearInterval(interval);
    window.removeEventListener("focus", callback);
  };
}

function getSnapshot() {
  if (!islamicCalendarSupported()) return unavailableLabel;
  return formatHijriDate(new Date());
}

function getServerSnapshot() {
  return "";
}

export function HijriDate() {
  const value = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return <span className="font-semibold text-charcoal-700">{value || loadingLabel}</span>;
}
