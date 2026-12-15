// Service Worker in einer Sandbox: Push → Mitteilung mit Text aus dem lokalen Spiegel; Klick → App öffnen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

function sandbox(spiegel) {
  const handler = {}; const gezeigt = []; const geoeffnet = []; const nachrichten = [];
  const ctx = {
    console, URL, Response, Promise, JSON, Date,
    caches: {
      open: async (name) => ({ match: async (k) => (name === 'coach-zustand' && k === 'zustand.json' && spiegel ? { json: async () => spiegel } : undefined) }),
      keys: async () => [],
    },
    clients: { matchAll: async () => [], openWindow: async (u) => geoeffnet.push(u), claim: async () => {} },
    location: { origin: 'https://example.org' },
  };
  ctx.self = ctx;
  ctx.registration = { scope: 'https://example.org/coach-app/', showNotification: async (t, o) => gezeigt.push({ t, o }) };
  ctx.addEventListener = (typ, f) => { handler[typ] = f; };
  ctx.importScripts = (p) => vm.runInContext(readFileSync(new URL('../' + p, import.meta.url), 'utf8'), ctx);
  ctx.skipWaiting = () => {};
  vm.createContext(ctx);
  vm.runInContext(readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), ctx);
  const ausloesen = async (typ, ereignis) => { let w; handler[typ]({ ...ereignis, waitUntil: (p) => { w = p; } }); await w; };
  return { handler, gezeigt, geoeffnet, nachrichten, ausloesen };
}

const heute = new Date();
const d = `${heute.getFullYear()}-${String(heute.getMonth() + 1).padStart(2, '0')}-${String(heute.getDate()).padStart(2, '0')}`;

test('Push „abend“ zeigt Satz-Nr. aus dem Spiegel', async () => {
  const s = sandbox({ datum: d, abend: { hatSaetze: true, erledigt: false, heuteNr: 6, richtung: 'vorwaerts', morgenNr: 7 }, dehnen: {} });
  await s.ausloesen('push', { data: { json: () => ({ typ: 'abend', zeit: '21:30' }) } });
  assert.equal(s.gezeigt.length, 1);
  assert.equal(s.gezeigt[0].t, 'Zeit für deinen Satz, heute Nr. 6');
  assert.equal(s.gezeigt[0].o.data.url, './#abend');
});

test('Push ohne Spiegel oder kaputter Inhalt → trotzdem eine Mitteilung (iOS-Pflicht)', async () => {
  const s = sandbox(null);
  await s.ausloesen('push', { data: { json: () => { throw new Error('kaputt'); } } });
  assert.equal(s.gezeigt.length, 1);
  const s2 = sandbox(null);
  await s2.ausloesen('push', { data: { json: () => ({ typ: 'dehnen' }) } });
  assert.match(s2.gezeigt[0].o.body, /Übungen/);
});

test('Klick auf Mitteilung öffnet die passende Ansicht', async () => {
  const s = sandbox(null);
  await s.ausloesen('notificationclick', { notification: { close() {}, data: { url: './#dehnen' } } });
  assert.deepEqual(s.geoeffnet, ['https://example.org/coach-app/#dehnen']);
});
