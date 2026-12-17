import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../js/logik.js';
import { FIGUREN, figurSVG } from '../js/figuren.js';

test('20–24 Übungen, jeder Bereich vertreten, Schlüssel eindeutig', () => {
  assert.ok(L.UEBUNGEN.length >= 20 && L.UEBUNGEN.length <= 24, `${L.UEBUNGEN.length}`);
  for (const b of L.BEREICHE) assert.ok(L.UEBUNGEN.filter((u) => u.bereich === b).length >= 6, b);
  assert.equal(new Set(L.UEBUNGEN.map((u) => u.key)).size, L.UEBUNGEN.length);
});

test('Seitenwechsel (Halbzeit-Piep) genau bei den Übungen mit „je Seite“ im Bild', () => {
  const mitSeiten = L.UEBUNGEN.filter((u) => u.seiten).map((u) => u.key).sort();
  const imBild = Object.keys(FIGUREN).filter((k) => FIGUREN[k].text === 'je Seite').sort();
  assert.deepEqual(mitSeiten, imBild);
  assert.ok(L.UEBUNG_SEKUNDEN % 2 === 0, 'Halbzeit auf ganze Sekunde');
});

test('Jede Übung hat ein Übungsbild: Start blass, Ende kräftig, Pfeil oder Hinweis', () => {
  for (const u of L.UEBUNGEN) {
    assert.ok(FIGUREN[u.key], `Bild fehlt: ${u.key}`);
    const svg = figurSVG(u.key);
    assert.match(svg, /^<svg class="figur"/, u.key);
    assert.match(svg, /<g class="start">/, `Starthaltung fehlt: ${u.key}`);
    assert.match(svg, /<g class="ende">/, `Endhaltung fehlt: ${u.key}`);
    assert.ok(/class="pfeil"/.test(svg) || /class="etikett"/.test(svg), `kein Pfeil/Hinweis: ${u.key}`);
    assert.ok(!/NaN|undefined/.test(svg), `Rechenfehler: ${u.key}`);
    assert.ok(!/@keyframes|animation/.test(svg), `Standbild erwartet: ${u.key}`);
    assert.ok(svg.length < 6000, `${u.key} zu groß (${svg.length})`);
    assert.ok(!/https?:\/\/|<image|xlink:href/.test(svg), `externer Verweis/Bild: ${u.key}`);
  }
  assert.equal(Object.keys(FIGUREN).length, L.UEBUNGEN.length, 'Bild ohne Übung');
});

test('Start und Ende unterscheiden sich, nichts ragt über den Bildrand', () => {
  const zahlen = (s) => (s.match(/-?\d+(\.\d+)?/g) || []).map(Number);
  for (const key of Object.keys(FIGUREN)) {
    const svg = figurSVG(key);
    const start = svg.match(/<g class="start">(.*?)<\/g><g class="ende">/)[1];
    const ende = svg.match(/<g class="ende">(.*?)<\/g>(<path class="pfeil"|<text|<\/svg>)/)[1];
    assert.notEqual(start.replace(/class="(start|ende)"/g, ''), ende.replace(/class="(start|ende)"/g, ''), `Start = Ende: ${key}`);
    const punkte = [...svg.matchAll(/ d="([^"]+)"/g)].filter((m) => !/[a-z]/.test(m[1])).flatMap((m) => zahlen(m[1].replace(/[MLQZ]/g, ' ')));
    for (let i = 0; i + 1 < punkte.length; i += 2) {
      assert.ok(punkte[i] >= 6 && punkte[i] <= 114, `${key}: x ${punkte[i]} außerhalb`);
      assert.ok(punkte[i + 1] >= 8 && punkte[i + 1] <= 116, `${key}: y ${punkte[i + 1]} außerhalb`);
    }
  }
});

test('Pfeile: jeder Pfeil hat eine Spitze, doppelte zwei', () => {
  for (const [key, f] of Object.entries(FIGUREN)) {
    const svg = figurSVG(key);
    const pfeile = (svg.match(/class="pfeil"/g) || []).length;
    const spitzen = (svg.match(/class="spitze"/g) || []).length;
    const soll = (f.pfeile || []).reduce((n, p) => n + (p.doppelt ? 2 : 1), 0) + (key === 'augen' ? 2 : 0);
    assert.equal(pfeile, (f.pfeile || []).length + (key === 'augen' ? 1 : 0), key);
    assert.equal(spitzen, soll, key);
  }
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
