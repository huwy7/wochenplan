// Zuerst das Netz, ohne Empfang die zuletzt geladene Fassung
const C = "wochenplan-4", D = ["./", "index.html", "src/app.js", "src/logik.js", "src/zutaten.js", "src/zuordnung.js", "src/rezepte.js", "src/rezepte2.js", "src/anpassen.js", "daten/produkte.json", "icon-180.png", "manifest.webmanifest"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(D))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("wochenplan") && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  const kurz = new Promise((_, r) => setTimeout(r, 4000));
  const netz = fetch(e.request).then(async r => { if (r.ok) (await caches.open(C)).put(e.request, r.clone()); return r; });
  e.respondWith(Promise.race([netz, kurz]).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || netz));
});
