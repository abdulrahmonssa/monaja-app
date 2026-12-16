const CACHE_VERSION = "2026-12-16-backgrounds-v1";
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
const CORE_ROUTES = ["/offline", "/azkar"].concat(AZKAR_ROUTES, ["/dua-barriers", "/create", "/duas", "/categories", "/occasions", "/favorites", "/"]);
const BOOTSTRAP_ASSETS = [
  "/icon.svg",
  "/apple-icon.png",
  "/manifest.webmanifest",
  "/brand/munajat-mark-192.png",
  "/brand/munajat-mark-512.png",
  "/brand/munajat-maskable-192.png",
  "/brand/munajat-maskable-512.png",
];
const BACKGROUND_ASSETS = [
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
  "/backgrounds/sand/thumbnail.webp",
  "/backgrounds/sand/square.webp",
  "/backgrounds/sand/portrait.webp",
  "/backgrounds/sand/story.webp",
  "/backgrounds/olive/thumbnail.webp",
  "/backgrounds/olive/square.webp",
  "/backgrounds/olive/portrait.webp",
  "/backgrounds/olive/story.webp",
  "/backgrounds/rose/thumbnail.webp",
  "/backgrounds/rose/square.webp",
  "/backgrounds/rose/portrait.webp",
  "/backgrounds/rose/story.webp",
  "/backgrounds/sky/thumbnail.webp",
  "/backgrounds/sky/square.webp",
  "/backgrounds/sky/portrait.webp",
  "/backgrounds/sky/story.webp",
  "/backgrounds/mint/thumbnail.webp",
  "/backgrounds/mint/square.webp",
  "/backgrounds/mint/portrait.webp",
  "/backgrounds/mint/story.webp",
  "/backgrounds/amber/thumbnail.webp",
  "/backgrounds/amber/square.webp",
  "/backgrounds/amber/portrait.webp",
  "/backgrounds/amber/story.webp",
  "/backgrounds/dawn/thumbnail.webp",
  "/backgrounds/dawn/square.webp",
  "/backgrounds/dawn/portrait.webp",
  "/backgrounds/dawn/story.webp",
  "/backgrounds/night/thumbnail.webp",
  "/backgrounds/night/square.webp",
  "/backgrounds/night/portrait.webp",
  "/backgrounds/night/story.webp",
];
const STATIC_ASSETS = BOOTSTRAP_ASSETS.concat(BACKGROUND_ASSETS);

const OFFLINE_SNAPSHOT_URL = "/api/offline-content";
const PAGE_CACHE_LIMIT = 180;
const DATA_CACHE_LIMIT = 40;
const NETWORK_TIMEOUT_MS = 4000;
const PREFETCH_NETWORK_TIMEOUT_MS = 5000;
const CACHE_OPERATION_TIMEOUT_MS = 2500;
const INSTALL_BUDGET_MS = 6000;
const WARM_BUDGET_MS = 8000;
const PREFETCH_BUDGET_MS = 8000;

function withTimeout(promise, timeoutMs, fallbackValue) {
  let timeoutId;
  const timeoutPromise = new Promise((resolve) => {
    timeoutId = setTimeout(() => resolve(fallbackValue), timeoutMs);
  });

  return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timeoutId));
}

function cacheable(response) {
  return Boolean(response?.ok && ["basic", "cors", "default"].includes(response.type));
}

function isRscRequest(request, url) {
  return request.headers.get("RSC") === "1" || url.searchParams.has("_rsc");
}

function cacheKeyFor(request) {
  if (typeof request === "string") return request;
  const url = new URL(request.url);
  if (!isRscRequest(request, url)) return request;
  url.searchParams.delete("_rsc");
  url.searchParams.set("__munajat_rsc", "1");
  return url.toString();
}

async function matchCache(request) {
  return withTimeout(caches.match(cacheKeyFor(request)).catch(() => null), CACHE_OPERATION_TIMEOUT_MS, null);
}

async function trimCache(cacheName, limit) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length <= limit) return;
  await Promise.all(keys.slice(0, keys.length - limit).map((key) => cache.delete(key)));
}

async function putInCache(cacheName, request, response, limit) {
  if (!cacheable(response)) return false;

  return withTimeout(
    (async () => {
      try {
        const cache = await caches.open(cacheName);
        await cache.put(cacheKeyFor(request), response.clone());
        if (limit) await trimCache(cacheName, limit);
        return true;
      } catch {
        return false;
      }
    })(),
    CACHE_OPERATION_TIMEOUT_MS,
    false,
  ).catch(() => false);
}

async function fetchWithTimeout(input, init = {}, timeoutMs = PREFETCH_NETWORK_TIMEOUT_MS) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(input, Object.assign({}, init, { signal: controller.signal }));
  } finally {
    clearTimeout(timeout);
  }
}

async function batchSettled(items, batchSize, mapper) {
  const results = [];
  for (let index = 0; index < items.length; index += batchSize) {
    results.push(...(await Promise.allSettled(items.slice(index, index + batchSize).map(mapper))));
  }
  return results;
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

function cacheBootstrapAssets() {
  return batchSettled(BOOTSTRAP_ASSETS, 7, (path) => fetchAndStore(path, STATIC_CACHE));
}

async function cacheStaticAssets() {
  const cache = await caches.open(STATIC_CACHE);
  const missingAssets = [];
  for (const path of STATIC_ASSETS) {
    if (!(await cache.match(path))) missingAssets.push(path);
  }
  return batchSettled(missingAssets, 7, (path) => fetchAndStore(path, STATIC_CACHE));
}

async function cacheNextRuntimeAssets(paths = CORE_ROUTES) {
  const pageCache = await caches.open(PAGE_CACHE);
  const urls = new Set();

  for (const path of paths) {
    const response = await pageCache.match(path);
    if (!response) continue;
    const html = await response.text();
    for (const match of html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+)"/g)) {
      urls.add(match[1].replace(/&amp;/g, "&"));
    }
  }

  await batchSettled([...urls], 6, (url) => fetchAndStore(url, STATIC_CACHE));

  const staticCache = await caches.open(STATIC_CACHE);
  const stylesheetUrls = [...urls].filter((url) => url.includes(".css"));
  for (const stylesheetUrl of stylesheetUrls) {
    const stylesheet = await staticCache.match(stylesheetUrl);
    if (!stylesheet) continue;
    const css = await stylesheet.text();
    for (const match of css.matchAll(/url\(["']?(\/_next\/static\/[^)"']+)["']?\)/g)) {
      urls.add(match[1]);
    }
  }

  await batchSettled([...urls], 6, (url) => fetchAndStore(url, STATIC_CACHE));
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
        if (url.pathname.startsWith("/categories/") || url.pathname.startsWith("/occasions/")) {
          paths.add(url.pathname);
        }
      } catch {}
    }

    await batchSettled([...paths].slice(0, 40), 4, (path) => fetchAndStore(path, PAGE_CACHE, PAGE_CACHE_LIMIT));
  } catch {}
}

async function prefetchOfflineData() {
  await fetchAndStore(OFFLINE_SNAPSHOT_URL, DATA_CACHE, DATA_CACHE_LIMIT);
}

async function bootstrapOfflineCache() {
  await Promise.allSettled([
    fetchAndStore("/offline", PAGE_CACHE, PAGE_CACHE_LIMIT),
    prefetchOfflineData(),
    cacheBootstrapAssets(),
  ]);
  await cacheNextRuntimeAssets(["/offline"]);
}

async function prefetchCore() {
  await batchSettled(CORE_ROUTES, 6, (path) => fetchAndStore(path, PAGE_CACHE, PAGE_CACHE_LIMIT));
  await cacheNextRuntimeAssets();
  await Promise.allSettled([cacheStaticAssets(), prefetchOfflineData(), cacheDiscoveryPages()]);
}

async function networkFirst(request, cacheName, event, timeoutMs = NETWORK_TIMEOUT_MS) {
  const networkPromise = fetchWithTimeout(request, {}, timeoutMs).catch(() => null);
  if (event) {
    event.waitUntil(
      networkPromise.then((response) =>
        response ? putInCache(cacheName, request, response, cacheName === PAGE_CACHE ? PAGE_CACHE_LIMIT : DATA_CACHE_LIMIT) : false,
      ),
    );
  }

  let timeoutId;
  const timeoutPromise = new Promise((resolve) => {
    timeoutId = setTimeout(() => resolve(null), timeoutMs);
  });

  const response = await Promise.race([networkPromise, timeoutPromise]);
  clearTimeout(timeoutId);
  if (response) return response;

  const cached = await matchCache(request);
  if (cached) return cached;

  if (request.mode === "navigate") {
    return (await matchCache("/offline")) || (await matchCache("/")) || Response.error();
  }

  return Response.error();
}

async function cacheFirst(request, event) {
  const cached = await matchCache(request);
  if (cached) return cached;

  const networkPromise = fetchWithTimeout(request, {}, NETWORK_TIMEOUT_MS).catch(() => null);
  if (event) {
    event.waitUntil(networkPromise.then((response) => (response ? putInCache(STATIC_CACHE, request, response) : false)));
  }

  return (await networkPromise) || Response.error();
}

function validPrefetchPaths(value) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value)]
    .filter((path) => typeof path === "string" && path.startsWith("/") && !path.startsWith("//") && !path.startsWith("/admin"))
    .slice(0, 16);
}

async function prefetchPaths(paths) {
  await batchSettled(paths, 4, (path) => {
    const cacheName = path === OFFLINE_SNAPSHOT_URL ? DATA_CACHE : PAGE_CACHE;
    const limit = cacheName === DATA_CACHE ? DATA_CACHE_LIMIT : PAGE_CACHE_LIMIT;
    return fetchAndStore(path, cacheName, limit);
  });
}

let coreWarmPromise = null;
function warmCoreOfflineCache() {
  if (!coreWarmPromise) {
    coreWarmPromise = prefetchCore().catch(() => false);
  }
  return coreWarmPromise;
}
self.addEventListener("install", (event) => {
  event.waitUntil(withTimeout(bootstrapOfflineCache().catch(() => false), INSTALL_BUDGET_MS, false));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    Promise.all([
      caches
        .keys()
        .then((keys) => Promise.all(keys.filter((key) => key.startsWith("munajat-") && !ALL_CACHES.includes(key)).map((key) => caches.delete(key))))
        .catch(() => undefined),
      self.clients.claim(),
    ]),
  );
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") {
    event.waitUntil(self.skipWaiting());
    return;
  }

  if (event.data?.type === "WARM_CORE") {
    event.waitUntil(withTimeout(warmCoreOfflineCache(), WARM_BUDGET_MS, false));
    return;
  }

  if (event.data?.type === "PREFETCH_URLS") {
    event.waitUntil(withTimeout(prefetchPaths(validPrefetchPaths(event.data.urls)), PREFETCH_BUDGET_MS, false));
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

  if (isLocal && url.pathname === "/sw.js") return;

  if (isPrayerApi || isLocalApi) {
    event.respondWith(networkFirst(request, DATA_CACHE, event));
    return;
  }

  if (!isLocal) return;

  if (isDocument || isRsc) {
    event.respondWith(networkFirst(request, PAGE_CACHE, event));
    return;
  }

  if (isStaticAsset) {
    event.respondWith(cacheFirst(request, event));
    return;
  }

  event.respondWith(networkFirst(request, PAGE_CACHE, event));
});
