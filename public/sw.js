// Kutti Kili service worker: app shell cache so the app opens offline.
const CACHE = "kili-shell-v6";
const REMIND = "kili-reminders";
const SHELL = ["/", "/onboarding", "/today", "/help", "/calm", "/calm/breathe", "/calm/ground", "/settings", "/privacy", "/manifest.webmanifest", "/icons/icon-192.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== REMIND).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;

  // Pages: network first, fall back to cache when offline.
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match("/"))),
    );
    return;
  }

  // Static assets: cache first.
  if (/\/_next\/static\/|\/icons\/|\/kili\/|\/village\/|\/sound\/|\/shop\/|\.woff2$/.test(req.url)) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
            return res;
          }),
      ),
    );
  }
});

/* ---------- Kili's reminders (Phase 7) ----------
 * The app saves the next two days' plan in Cache Storage. When the browser wakes us
 * (periodic background sync on installed apps), show what is due: at most 2 a day,
 * nothing older than 3 hours, never the same one twice.
 */
const PLAN = "/__kili/plan.json";
const SHOWN = "/__kili/shown.json";
const MAX_PER_DAY = 2;
const GRACE = 3 * 60 * 60 * 1000;

async function readJson(path, fallback) {
  const c = await caches.open(REMIND);
  const r = await c.match(path);
  return r ? r.json() : fallback;
}

async function showDue() {
  const plan = await readJson(PLAN, []);
  const shown = await readJson(SHOWN, []);
  const now = Date.now();
  const perDay = {};
  shown.forEach((id) => { const d = id.split(":")[0]; perDay[d] = (perDay[d] || 0) + 1; });
  const fresh = [];
  for (const r of plan) {
    if (r.at > now || now - r.at > GRACE || shown.includes(r.id)) continue;
    if ((perDay[r.date] || 0) >= MAX_PER_DAY) continue;
    perDay[r.date] = (perDay[r.date] || 0) + 1;
    fresh.push(r);
  }
  for (const r of fresh) {
    await self.registration.showNotification(r.title, {
      body: r.body, tag: r.id, icon: "/icons/icon-192.png", badge: "/icons/icon-192.png", data: { url: r.url },
    });
  }
  if (fresh.length) {
    const c = await caches.open(REMIND);
    await c.put(SHOWN, new Response(JSON.stringify([...shown, ...fresh.map((r) => r.id)].slice(-20))));
  }
}

self.addEventListener("periodicsync", (event) => {
  if (event.tag === "kili-reminders") event.waitUntil(showDue());
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/today";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        if ("focus" in c) return c.navigate(url).then((w) => (w || c).focus());
      }
      return self.clients.openWindow(url);
    }),
  );
});
