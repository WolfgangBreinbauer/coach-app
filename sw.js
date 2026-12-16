// Service Worker: offline (App-Dateien im Cache) und Push-Empfang.
// Den Mitteilungstext baut er selbst aus dem lokalen Zustand (Satz-Nr., letzte Dehnpause).
importScripts('js/texte.js');

const VERSION = 'coach-v4';
const DATEIEN = [
  './', 'index.html', 'manifest.webmanifest', 'erinnerungen.json',
  'css/app.css', 'js/app.js', 'js/logik.js', 'js/texte.js', 'js/bausteine.js', 'js/konfig.js', 'js/figuren.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/badge-96.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((namen) => Promise.all(namen.filter((n) => n !== VERSION && n !== 'coach-zustand').map((n) => caches.delete(n))))
    .then(() => self.clients.claim()));
});

// Erst Cache (schnell, offline), im Hintergrund auffrischen.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(caches.open(VERSION).then(async (c) => {
    const treffer = await c.match(req, { ignoreSearch: true }) || (req.mode === 'navigate' ? await c.match('index.html') : null);
    const schluessel = new URL(req.url); schluessel.search = '';   // ?… nicht als eigene Einträge speichern
    const netz = fetch(req).then((r) => { if (r.ok) c.put(schluessel.href, r.clone()); return r; }).catch(() => null);
    if (treffer) { e.waitUntil(netz); return treffer; }
    return (await netz) || new Response('Offline', { status: 503 });
  }));
});

async function zustand() {
  try {
    const r = await (await caches.open('coach-zustand')).match('zustand.json');
    return r ? await r.json() : null;
  } catch { return null; }
}

self.addEventListener('push', (e) => {
  let daten = {};
  try { daten = e.data ? e.data.json() : {}; } catch { daten = {}; }
  // iOS verlangt zu jedem Push eine sichtbare Mitteilung – daher immer eine zeigen.
  e.waitUntil(zustand().then((z) => {
    const m = self.CoachTexte.mitteilung(daten.typ || 'test', z, new Date());
    return self.registration.showNotification(m.title, {
      body: m.body, tag: m.tag, icon: 'icons/icon-192.png', badge: 'icons/badge-96.png', data: { url: m.url },
    });
  }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  const zielName = url.split('#')[1] || 'start';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((liste) => {
    for (const c of liste) {
      if ('focus' in c) { c.postMessage({ ziel: zielName }); return c.focus(); }
    }
    return self.clients.openWindow(url);
  }));
});
