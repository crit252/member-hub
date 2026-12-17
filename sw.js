// Service worker: offline support + push notifications.
const CACHE = "union-app-v79";
const SHELL = ["./", "index.html", "css/app.css", "js/app.js", "js/config.js", "js/api-demo.js", "js/api-supabase.js", "vendor/supabase.js", "vendor/qrcode.js", "icons/icon-192.png", "icons/logo.png", "manifest.webmanifest"];

self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(() => {})); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });

// Network first (so updates show up right away), fall back to cache when offline.
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  // Skip the browser's own short-term cache so a new release shows up on the next open.
  const fresh = e.request.mode === "navigate" ? new Request(url.href, { cache: "no-cache", credentials: "same-origin" }) : new Request(e.request, { cache: "no-cache" });
  e.respondWith(fetch(fresh).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match("index.html"))));
});

self.addEventListener("push", e => {
  let d = {}; try { d = e.data.json(); } catch { d = { title: "New update", body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || "Union update", {
    body: d.body || "", icon: "icons/icon-192.png", badge: "icons/icon-192.png", data: { url: d.url || "#/home" }, tag: d.tag
  }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const target = new URL(self.registration.scope).href + (e.notification.data?.url || "#/home");
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    for (const c of list) { if ("focus" in c) { c.navigate(target); return c.focus(); } }
    return self.clients.openWindow(target);
  }));
});
