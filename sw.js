// Service worker: offline support + push notifications.
const CACHE = "union-app-v110";
const SHELL = ["./", "index.html", "css/app.css", "js/app.js", "js/config.js", "js/api-supabase.js", "vendor/supabase.js", "icons/icon-192.png", "icons/logo.png", "manifest.webmanifest"];
const SHELL_URLS = new Set(SHELL.map(p => new URL(p, self.registration.scope).href));

// Each release gets a new cache name. Installing it downloads every app file fresh in the
// background; the page then reloads once onto the new version (see app.js).
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(p => new Request(p, { cache: "reload" })))).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });

// App files open instantly from the phone's saved copy (no waiting on the network).
// Anything else on this site: network first, saved copy when offline.
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  if (url.pathname.includes("/videos/")) return; // videos stream straight from the network, never cached
  const key = e.request.mode === "navigate" ? new URL("index.html", self.registration.scope).href : url.origin + url.pathname;
  if (e.request.mode === "navigate" || SHELL_URLS.has(key)) {
    e.respondWith(caches.open(CACHE).then(c => c.match(key).then(hit => hit || fetch(e.request).then(r => { if (r.ok) c.put(key, r.clone()); return r; }))));
    return;
  }
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
    .catch(() => caches.match(e.request)));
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
