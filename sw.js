const APP = "pranzo-v7", CDN = "pranzo-cdn-v1";
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(APP).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== APP && k !== CDN).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
const swr = async (req, name) => {
  const c = await caches.open(name), hit = await c.match(req);
  const net = fetch(req).then(r => { if (r && (r.ok || r.type === "opaque")) c.put(req, r.clone()); return r; }).catch(() => hit);
  return hit || net;
};
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET") return;
  if (u.hostname === "www.gstatic.com" && u.pathname.startsWith("/firebasejs/")) { // versione fissa: cache-first
    e.respondWith(caches.open(CDN).then(async c => (await c.match(r)) || fetch(r).then(x => { if (x.ok) c.put(r, x.clone()); return x; }))); return;
  }
  if (u.hostname === "fonts.googleapis.com" || u.hostname === "fonts.gstatic.com") { e.respondWith(swr(r, CDN)); return; }
  if (u.origin === location.origin && !u.pathname.startsWith("/__/")) e.respondWith(swr(r, APP).then(x => x || caches.match("./index.html")));
});
