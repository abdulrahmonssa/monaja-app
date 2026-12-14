"use client";

import { RefreshCw, WifiOff } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const precachedRoutes = new Set(["/", "/duas", "/azkar", "/categories", "/occasions", "/dua-barriers", "/favorites", "/create", "/offline"]);

function subscribeToOnlineState(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

function getOnlineSnapshot() {
  return navigator.onLine;
}

function getServerOnlineSnapshot() {
  return true;
}

export function ServiceWorkerRegister() {
  const pathname = usePathname();
  const registrationRef = useRef<ServiceWorkerRegistration | null>(null);
  const reloadOnControllerChangeRef = useRef(false);
  const [updateReady, setUpdateReady] = useState(false);
  const isOnline = useSyncExternalStore(subscribeToOnlineState, getOnlineSnapshot, getServerOnlineSnapshot);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;

    let reloading = false;
    const reloadAfterActivation = () => {
      if (!reloadOnControllerChangeRef.current || reloading) return;
      reloading = true;
      window.location.reload();
    };
    const handleControllerChange = () => {
      navigator.serviceWorker.controller?.postMessage({ type: "WARM_CORE" });
      reloadAfterActivation();
    };

    const watchInstallingWorker = (worker: ServiceWorker | null) => {
      if (!worker) return;
      worker.addEventListener("statechange", () => {
        if (worker.state === "installed" && navigator.serviceWorker.controller) {
          setUpdateReady(true);
        }
      });
    };

    let stopUpdateChecks: () => void = () => undefined;

    navigator.serviceWorker.addEventListener("controllerchange", handleControllerChange);
    navigator.serviceWorker
      .register("/sw.js", { updateViaCache: "none" })
      .then((registration) => {
        registrationRef.current = registration;
        if (registration.waiting) setUpdateReady(true);
        watchInstallingWorker(registration.installing);
        registration.addEventListener("updatefound", () => watchInstallingWorker(registration.installing));

        const checkForUpdate = () => {
          if (!navigator.onLine || document.visibilityState !== "visible") return;
          registration.update().catch(() => undefined);
        };
        const updateInterval = window.setInterval(checkForUpdate, 30 * 60 * 1000);
        document.addEventListener("visibilitychange", checkForUpdate);
        window.addEventListener("online", checkForUpdate);
        stopUpdateChecks = () => {
          window.clearInterval(updateInterval);
          document.removeEventListener("visibilitychange", checkForUpdate);
          window.removeEventListener("online", checkForUpdate);
        };
      })
      .catch(() => undefined);

    return () => {
      stopUpdateChecks();
      navigator.serviceWorker.removeEventListener("controllerchange", handleControllerChange);
    };
  }, []);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;

    const timeout = window.setTimeout(() => {
      const controller = navigator.serviceWorker.controller;
      if (!controller) return;

      const urls = new Set<string>([pathname, "/api/offline-content"]);
      const addLinks = (root: ParentNode) => {
        root.querySelectorAll<HTMLAnchorElement>("a[href^='/']").forEach((anchor) => {
          const href = anchor.getAttribute("href");
          if (!href || href.startsWith("//") || href.startsWith("/admin")) return;
          const path = new URL(href, window.location.origin).pathname;
          if (!precachedRoutes.has(path)) urls.add(path);
        });
      };

      addLinks(document.querySelector("main") ?? document);
      if (document.querySelector("main")) addLinks(document);

      controller.postMessage({ type: "PREFETCH_URLS", urls: [...urls].slice(0, 12) });
    }, 1400);

    return () => window.clearTimeout(timeout);
  }, [pathname]);

  function applyUpdate() {
    const waitingWorker = registrationRef.current?.waiting;
    if (waitingWorker) {
      reloadOnControllerChangeRef.current = true;
      waitingWorker.postMessage({ type: "SKIP_WAITING" });
    } else {
      window.location.reload();
    }
  }

  if (isOnline && !updateReady) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-70 mx-auto flex w-full max-w-md flex-col gap-2 px-4">
      {!isOnline ? (
        <div role="status" className="pointer-events-auto flex items-start gap-3 rounded-3xl border border-sage-200 bg-white/95 p-4 shadow-[0_18px_50px_rgb(75_93_69/0.20)] backdrop-blur">
          <span className="mt-0.5 rounded-2xl bg-sage-100 p-2 text-sage-700">
            <WifiOff className="size-4" />
          </span>
          <span>
            <span className="block text-sm font-bold text-charcoal-900">أنت الآن دون اتصال</span>
            <span className="mt-1 block text-sm leading-6 text-charcoal-600">سيظهر المحتوى المحفوظ على جهازك، وسيتم التحديث تلقائيًا عند عودة الاتصال.</span>
          </span>
        </div>
      ) : null}

      {updateReady ? (
        <div role="status" className="pointer-events-auto flex items-center justify-between gap-3 rounded-3xl border border-sage-200 bg-charcoal-900 p-3 ps-4 text-cream-50 shadow-[0_18px_50px_rgb(42_44_39/0.28)]">
          <span className="text-sm font-semibold">يتوفر تحديث جديد لمناجاة</span>
          <button type="button" onClick={applyUpdate} className="inline-flex shrink-0 items-center gap-2 rounded-full bg-cream-50 px-4 py-2 text-sm font-bold text-charcoal-900 transition hover:bg-cream-100">
            <RefreshCw className="size-4" />
            تحديث الآن
          </button>
        </div>
      ) : null}
    </div>
  );
}
