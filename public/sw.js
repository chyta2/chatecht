// ChatEcht service worker: makes the site work offline and receives WhatsApp
// exports shared from the Android share menu. It never sends chat data anywhere:
// a shared file is kept in this phone's cache only until the page has read it.
const CACHE = "chatecht-v29";
const SHARE = "chatecht-share";
const FILES = ["/", "/tipps/", "/faq/", "/karte/", "/datenschutz/", "/impressum/", "/de/", "/de/karte/", "/vendor/jszip.min.js", "/engine.js", "/favicon.svg",
  "/apple-touch-icon.png", "/icon-192.png", "/icon-512.png", "/manifest.webmanifest"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== SHARE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  if (e.request.method === "POST" && url.pathname === "/share-target") {
    e.respondWith((async () => {
      const form = await e.request.formData();
      const file = form.get("chat");
      if (file && typeof file !== "string") {
        const c = await caches.open(SHARE);
        await c.put("/shared-file", new Response(file, { headers: { "X-Name": encodeURIComponent(file.name || "chat.txt") } }));
      }
      return Response.redirect("/?shared=1", 303);
    })());
    return;
  }
  if (e.request.method !== "GET") return;
  // Network first (so updates arrive), cached copy when offline.
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok && res.type === "basic") { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r
    // Offline and not saved: send page visits to the start page (its links are relative, so it must load at "/"), fail everything else.
    || (e.request.mode === "navigate" ? Response.redirect("/", 302) : Response.error()))));
});
