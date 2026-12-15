import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../js/logik.js';
import { FIGUREN, figurSVG } from '../js/figuren.js';

test('20–24 Übungen, jeder Bereich vertreten, Schlüssel eindeutig', () => {
  assert.ok(L.UEBUNGEN.length >= 20 && L.UEBUNGEN.length <= 24, `${L.UEBUNGEN.length}`);
  for (const b of L.BEREICHE) assert.ok(L.UEBUNGEN.filter((u) => u.bereich === b).length >= 6, b);
  assert.equal(new Set(L.UEBUNGEN.map((u) => u.key)).size, L.UEBUNGEN.length);
});

test('Jede Übung hat eine Figur mit Animation', () => {
  for (const u of L.UEBUNGEN) {
    assert.ok(FIGUREN[u.key], `Figur fehlt: ${u.key}`);
    const svg = figurSVG(u.key);
    assert.match(svg, /^<svg class="figur"/, u.key);
    assert.match(svg, /@keyframes/, `keine Animation: ${u.key}`);
    assert.match(svg, /prefers-reduced-motion/, u.key);
    assert.ok(svg.length < 6000, `${u.key} zu groß (${svg.length})`);
    assert.ok(!/https?:\/\/(?!www\.w3\.org)/.test(svg), `externer Verweis: ${u.key}`);
  }
  assert.equal(Object.keys(FIGUREN).length, L.UEBUNGEN.length, 'Figur ohne Übung');
});

test('Ausgewogen: je Pause oben · mitte · unten', () => {
  let z = L.neuerZustand();
  for (let i = 0; i < 10; i++) {
    assert.deepEqual(L.uebungenFuer(z).map((u) => u.bereich), ['oben', 'mitte', 'unten']);
    z = L.dehnenErledigen(z, new Date(2026, 11, 15, 9 + i, 0));
  }
});

test('An einem Tag keine Wiederholung (bis 6 Pausen)', () => {
  let z = L.neuerZustand();
  z.dehnen.uebungIndex = 17;               // beliebiger Startpunkt
  const gesehen = [];
  for (let i = 0; i < 6; i++) {
    gesehen.push(...L.uebungenFuer(z).map((u) => u.key));
    z = L.dehnenErledigen(z, new Date(2026, 11, 15, 8 + i, 0));
  }
  assert.equal(new Set(gesehen).size, gesehen.length);
});

test('Alte Zählerstände (0..8) bleiben gültig und ausgewogen', () => {
  for (let alt = 0; alt <= 8; alt++) {
    let z = L.ergaenze({ dehnen: { uebungIndex: alt } });
    const gesehen = [];
    for (let i = 0; i < 6; i++) {
      const u = L.uebungenFuer(z);
      assert.deepEqual(u.map((x) => x.bereich), ['oben', 'mitte', 'unten']);
      gesehen.push(...u.map((x) => x.key));
      z = L.dehnenErledigen(z, new Date(2026, 11, 15, 8 + i, 0));
    }
    assert.equal(new Set(gesehen).size, gesehen.length, `Start ${alt}`);
  }
});
