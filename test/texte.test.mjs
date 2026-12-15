import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../js/texte.js';
const T = globalThis.CoachTexte;

test('Abend: Satz-Nr. im Titel, rückwärts im Text', () => {
  const m = T.mitteilung('abend', { abend: { hatSaetze: true, erledigt: false, heuteNr: 4, richtung: 'rueckwaerts' } });
  assert.equal(m.title, 'Zeit für deinen Satz, heute Nr. 4');
  assert.match(m.body, /rückwärts/);
  assert.equal(m.url, './#abend');
});

test('Abend: schon erledigt / noch keine Sätze', () => {
  assert.match(T.abend({ abend: { hatSaetze: true, erledigt: true, morgenNr: 5 } }).body, /Nr\. 5/);
  assert.match(T.abend({ abend: { hatSaetze: false } }).body, /zehn Sätze/);
  assert.match(T.abend(null).body, /zehn Sätze/);
});

test('Dehnen: Sitzdauer seit Arbeitsbeginn bzw. letzter Pause', () => {
  const jetzt = new Date(2026, 11, 15, 10, 30);
  assert.match(T.dehnen({ dehnen: { arbeitsbeginn: '08:00' } }, jetzt).body, /seit gut 2 Stunden/);
  const letzte = new Date(2026, 11, 15, 9, 45).toISOString();
  assert.match(T.dehnen({ dehnen: { arbeitsbeginn: '08:00', letzte } }, jetzt).body, /seit 45 Minuten/);
  const gestern = new Date(2026, 11, 14, 16, 0).toISOString();
  assert.match(T.dehnen({ dehnen: { arbeitsbeginn: '08:00', letzte: gestern } }, jetzt).body, /gut 2 Stunden/);
  assert.equal(T.dehnen({ dehnen: { arbeitsbeginn: '10:20' } }, jetzt).title, 'Dehnpause');
});

test('Dauertexte', () => {
  assert.equal(T.dauerText(30), '30 Minuten');
  assert.equal(T.dauerText(60), 'gut einer Stunde');
  assert.equal(T.dauerText(120), '2 Stunden');
  assert.equal(T.dauerText(170), 'fast 3 Stunden');
});

test('Test-Mitteilung', () => {
  assert.equal(T.mitteilung('test').tag, 'test');
});
