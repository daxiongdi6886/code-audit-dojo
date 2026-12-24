const CACHE_VERSION = "code-audit-dojo-v1.3.0";
const PRECACHE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icons/icon.svg",
  "./css/style.css",
  "./js/dictionary.js",
  "./js/questions.js",
  "./js/lessons.js",
  "./js/app.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) =>
      Promise.all(
        PRECACHE_ASSETS.map((url) =>
          fetch(new Request(url, { cache: "reload" }))
            .then((res) => (res.ok ? cache.put(url, res) : null))
            .catch(() => null)
        )
      )
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_VERSION)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

// 瞬开优先 + 后台静默拉新（Stale-While-Revalidate）：
// 1. 打开 App 时立刻从本地缓存 0 延迟秒出界面，彻底消除跨海连 GitHub 的白屏等待；
// 2. 同时在后台悄悄拉取最新版写回缓存，若发现内容变化则通知页面弹出刷新横条。
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const reqUrl = new URL(event.request.url);
  if (reqUrl.origin !== self.location.origin) return;

  // version.json 永远直连网络检测最新版本，绝对不走本地缓存
  if (reqUrl.pathname.endsWith("/version.json")) {
    return;
  }

  event.respondWith(
    caches.open(CACHE_VERSION).then(async (cache) => {
      const cached = await cache.match(event.request, { ignoreSearch: true });

      const networkPromise = fetch(new Request(event.request, { cache: "no-cache" }))
        .then(async (networkRes) => {
          if (networkRes && networkRes.ok) {
            const clone = networkRes.clone();
            let changed = false;
            if (cached) {
              const oldEtag = cached.headers.get("etag");
              const newEtag = networkRes.headers.get("etag");
              const oldLen = cached.headers.get("content-length");
              const newLen = networkRes.headers.get("content-length");
              if ((oldEtag && newEtag && oldEtag !== newEtag) || (oldLen && newLen && oldLen !== newLen)) {
                changed = true;
              }
            }
            await cache.put(event.request, clone);
            if (changed) {
              const clients = await self.clients.matchAll({ type: "window" });
              clients.forEach((client) => client.postMessage({ type: "DOJO_CONTENT_UPDATED" }));
            }
          }
          return networkRes;
        })
        .catch(() => cached || cache.match("./index.html"));

      return cached || networkPromise;
    })
  );
});
