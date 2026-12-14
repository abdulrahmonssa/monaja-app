const CACHE_VERSION = "2026-12-14-azkar-v3";
const STATIC_CACHE = `munajat-static-${CACHE_VERSION}`;
const PAGE_CACHE = `munajat-pages-${CACHE_VERSION}`;
const DATA_CACHE = `munajat-data-${CACHE_VERSION}`;
const ALL_CACHES = [STATIC_CACHE, PAGE_CACHE, DATA_CACHE];

const AZKAR_ROUTES = [
  "/azkar/morning",
  "/azkar/evening",
  "/azkar/prayer",
  "/azkar/sleep",
  "/azkar/daily-life",
  "/azkar/distress",
  "/azkar/protection",
  "/azkar/people",
  "/azkar/weather",
  "/azkar/food",
  "/azkar/travel",
  "/azkar/hajj",
  "/azkar/tasbih",
];
const CORE_ROUTES = ["/", "/duas", "/azkar"].concat(AZKAR_ROUTES, ["/categories", "/occasions", "/dua-barriers", "/favorites", "/create", "/offline"]);
const STATIC_ASSETS = [
  "/icon.svg",
  "/apple-icon.png",
  "/manifest.webmanifest",
  "/brand/munajat-mark-192.png",
  "/brand/munajat-mark-512.png",
  "/brand/munajat-maskable-192.png",
  "/brand/munajat-maskable-512.png",
  "/backgrounds/beige/thumbnail.webp",
  "/backgrounds/beige/square.webp",
  "/backgrounds/beige/portrait.webp",
  "/backgrounds/beige/story.webp",
  "/backgrounds/green/thumbnail.webp",
  "/backgrounds/green/square.webp",
  "/backgrounds/green/portrait.webp",
  "/backgrounds/green/story.webp",
  "/backgrounds/lavender/thumbnail.webp",
  "/backgrounds/lavender/square.webp",
  "/backgrounds/lavender/portrait.webp",
  "/backgrounds/lavender/story.webp",
  "/backgrounds/ramadan/thumbnail.webp",
  "/backgrounds/ramadan/square.webp",
  "/backgrounds/ramadan/portrait.webp",
  "/backgrounds/ramadan/story.webp",
];

const OFFLINE_SNAPSHOT_URL = "/api/offline-content";
const PAGE_CACHE_LIMIT = 180;
const DATA_CACHE_LIMIT = 40;
const NETWORK_TIMEOUT_MS = 4000;

function cacheable(response) {
  return Boolean(response?.ok && ["basic", "cors", "default"].includes(response.type));
}

function isRscRequest(request, url) {
  return request.headers.get("RSC") === "1" || url.searchParams.has("_rsc");
}

function cacheKeyFor(request) {
  const url = new URL(request.url);
  if (!isRscRequest(request, url)) return request;
  url.searchParams.delete("_rsc");
  url.searchParams.set("__munajat_rsc", "1");
  return url.toString();
}

async function trimCache(cacheName, limit) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length <= limit) return;
  await Promise.all(keys.slice(0, keys.length - limit).map((key) => cache.delete(key)));
}

async function putInCache(cacheName, request, response, limit) {
  if (!cacheable(response)) return;
  const cache = await caches.open(cacheName);
  await cache.put(cacheKeyFor(request), response.clone());
  if (limit) await trimCache(cacheName, limit);
}

async function fetchWithTimeout(input, init = {}, timeoutMs = 7000) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(input, Object.assign({}, init, { signal: controller.signal }));
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchAndStore(path, cacheName, limit) {
  try {
    const request = new Request(path, { credentials: "same-origin" });
    const response = await fetchWithTimeout(request);
    await putInCache(cacheName, request, response, limit);
    return response.ok;
  } catch {
    return false;
  }
}

async function cacheStaticAssets() {
  const cache = await caches.open(STATIC_CACHE);
  await Promise.allSettled(STATIC_ASSETS.map((url) => cache.add(url)));
}

async function cacheNextRuntimeAssets() {
  const pageCache = await caches.open(PAGE_CACHE);
  const urls = new Set();

  for (const path of CORE_ROUTES) {
    const response = await pageCache.match(path);
    if (!response) continue;
    const html = await response.text();
    for (const match of html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+)"/g)) {
      urls.add(match[1].replace(/&amp;/g, "&"));
    }
  }

  const staticCache = await caches.open(STATIC_CACHE);
  await Promise.allSettled([...urls].map((url) => staticCache.add(url)));

  const stylesheetUrls = [...urls].filter((url) => url.includes(".css"));
  for (const stylesheetUrl of stylesheetUrls) {
    const stylesheet = await staticCache.match(stylesheetUrl);
    if (!stylesheet) continue;
    const css = await stylesheet.text();
    for (const match of css.matchAll(/url\(["']?(\/_next\/static\/[^)"']+)["']?\)/g)) {
      urls.add(match[1]);
    }
  }

  await Promise.allSettled([...urls].map((url) => staticCache.add(url)));
}

async function cacheDiscoveryPages() {
  try {
    const response = await fetchWithTimeout("/sitemap.xml", { cache: "no-store" });
    if (!response.ok) return;
    const xml = await response.text();
    const paths = new Set();

    for (const match of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
      try {
        const url = new URL(match[1]);
        if (url.pathname.startsWith("/categories/") || url.pathname.startsWith("/occasions/") || url.pathname.startsWith("/azkar/")) {
          paths.add(url.pathname);
        }
      } catch {}
    }

    await Promise.allSettled([...paths].slice(0, 40).map((path) => fetchAndStore(path, PAGE_CACHE, PAGE_CACHE_LIMIT)));
  } catch {}
}

async function prefetchOfflineData() {
  await fetchAndStore(OFFLINE_SNAPSHOT_URL, DATA_CACHE, DATA_CACHE_LIMIT);
}

async function prefetchCore() {
  await cacheStaticAssets();
  await Promise.allSettled([
    ...CORE_ROUTES.map((path) => fetchAndStore(path, PAGE_CACHE, PAGE_CACHE_LIMIT)),
    prefetchOfflineData(),
    cacheDiscoveryPages(),
  ]);
  await cacheNextRuntimeAssets();
}

async function networkFirst(request, cacheName, timeoutMs = NETWORK_TIMEOUT_MS) {
  const networkPromise = fetch(request)
    .then(async (response) => {
      await putInCache(cacheName, request, response, cacheName === PAGE_CACHE ? PAGE_CACHE_LIMIT : DATA_CACHE_LIMIT);
      return response;
    })
    .catch(() => null);

  let timeoutId;
  const timeoutPromise = new Promise((resolve) => {
    timeoutId = setTimeout(() => resolve(null), timeoutMs);
  });

  const response = await Promise.race([networkPromise, timeoutPromise]);
  clearTimeout(timeoutId);
  if (response) return response;

  const cached = await caches.match(cacheKeyFor(request));
  if (cached) return cached;

  if (request.mode === "navigate") {
    return (await caches.match("/offline")) || (await caches.match("/")) || Response.error();
  }

  return Response.error();
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;

  const response = await fetch(request);
  await putInCache(STATIC_CACHE, request, response);
  return response;
}

function validPrefetchPaths(value) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value)]
    .filter((path) => typeof path === "string" && path.startsWith("/") && !path.startsWith("//") && !path.startsWith("/admin"))
    .slice(0, 12);
}

async function prefetchPaths(paths) {
  await Promise.allSettled(
    paths.map((path) => {
      const cacheName = path === OFFLINE_SNAPSHOT_URL ? DATA_CACHE : PAGE_CACHE;
      const limit = cacheName === DATA_CACHE ? DATA_CACHE_LIMIT : PAGE_CACHE_LIMIT;
      return fetchAndStore(path, cacheName, limit);
    }),
  );
}

self.addEventListener("install", (event) => {
  event.waitUntil(prefetchCore());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith("munajat-") && !ALL_CACHES.includes(key)).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") {
    event.waitUntil(self.skipWaiting());
    return;
  }

  if (event.data?.type === "PREFETCH_URLS") {
    event.waitUntil(prefetchPaths(validPrefetchPaths(event.data.urls)));
  }
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  const isLocal = url.origin === self.location.origin;
  const isPrayerApi = url.origin === "https://api.aladhan.com";
  const isDocument = request.mode === "navigate";
  const isRsc = isRscRequest(request, url);
  const isLocalApi = isLocal && url.pathname.startsWith("/api/");
  const isStaticAsset =
    isLocal &&
    (url.pathname.startsWith("/_next/static/") ||
      url.pathname.startsWith("/brand/") ||
      url.pathname.startsWith("/backgrounds/") ||
      ["/icon.svg", "/apple-icon.png", "/manifest.webmanifest", "/favicon.ico"].includes(url.pathname));

  if (isPrayerApi || isLocalApi) {
    event.respondWith(networkFirst(request, DATA_CACHE));
    return;
  }

  if (!isLocal) return;

  if (isDocument || isRsc) {
    event.respondWith(networkFirst(request, PAGE_CACHE));
    return;
  }

  if (isStaticAsset) {
    event.respondWith(cacheFirst(request));
    return;
  }

  event.respondWith(networkFirst(request, PAGE_CACHE));
});
