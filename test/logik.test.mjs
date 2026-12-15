import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../js/logik.js';

const mitSaetzen = (n, opt = {}) => {
  let z = L.neuerZustand();
  z = L.saetzeSetzen(z, Array.from({ length: n }, (_, i) => `Beispielsatz ${i + 1}`), '2026-12-01');
  z.abend = { ...z.abend, ...opt };
  return z;
};

test('Rotation 1→10, dann von vorn', () => {
  let z = mitSaetzen(10);
  const nrn = [];
  for (let t = 1; t <= 12; t++) {
    const d = `2026-12-${String(t).padStart(2, '0')}`;
    nrn.push(L.abendUeberblick(z, d).heute.nr);
    z = L.abendAbschliessen(z, d, '');
  }
  assert.deepEqual(nrn, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 1, 2]);
});

test('Zweiter Abend: gleicher Satz, Sinne rückwärts', () => {
  let z = mitSaetzen(3, { zweiterAbend: true });
  const folge = [];
  for (let t = 1; t <= 4; t++) {
    const d = `2026-12-0${t}`;
    const h = L.abendUeberblick(z, d).heute;
    folge.push(`${h.nr}${h.richtung[0]}`);
    z = L.abendAbschliessen(z, d, 'x');
  }
  assert.deepEqual(folge, ['1v', '1r', '2v', '2r']);
  assert.equal(L.sinneFuer('rueckwaerts')[0].key, 'schmecken');
  assert.equal(L.sinneFuer('vorwaerts')[0].key, 'sehen');
});

test('Zweimal am selben Tag schaltet nicht doppelt weiter, Tagebuch bleibt', () => {
  let z = mitSaetzen(5);
  z = L.abendAbschliessen(z, '2026-12-15', 'Erstes');
  z = L.abendAbschliessen(z, '2026-12-15', 'Zweites');
  assert.equal(L.aktuellerSatz(z).nr, 2);
  assert.equal(z.tagebuch.length, 2);
});

test('Überblick: heute offen → morgen der nächste; erledigt → morgen = aktueller', () => {
  let z = mitSaetzen(4);
  let u = L.abendUeberblick(z, '2026-12-15');
  assert.deepEqual([u.heute.nr, u.morgen.nr, u.erledigt], [1, 2, false]);
  z = L.abendAbschliessen(z, '2026-12-15');
  u = L.abendUeberblick(z, '2026-12-15');
  assert.deepEqual([u.heute.nr, u.morgen.nr, u.erledigt], [1, 2, true]);
});

test('Tage in Folge', () => {
  const v = { '2026-12-13': {}, '2026-12-14': {}, '2026-12-15': {}, '2026-12-10': {} };
  assert.equal(L.tageInFolge(v, '2026-12-15'), 3);
  assert.equal(L.tageInFolge(v, '2026-12-16'), 3);  // heute noch offen: zählt bis gestern
  assert.equal(L.tageInFolge(v, '2026-12-17'), 0);
  assert.equal(L.tageInFolge({ '2026-02-28': {}, '2026-03-01': {} }, '2026-03-01'), 2); // Monatswechsel
});

test('Zeitaufteilung folgt den Zielzahlen und der Dauer', () => {
  const s = L.zeitAufteilung(15);
  assert.equal(s.length, 5);
  assert.equal(s[0], s[1]);
  assert.ok(s[0] > s[3] && s[3] > s[4]);
  const summe = s.reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(summe - 900) <= 25, `Summe ${summe}`);
  assert.ok(L.zeitAufteilung(1).every((x) => x >= 20));        // wird auf 5 min geklemmt
  assert.ok(L.zeitAufteilung(99).reduce((a, b) => a + b) <= 1225);
});

test('Satz erfüllt: ins Archiv, neuer an gleicher Stelle; ohne neuen wird gekürzt', () => {
  let z = mitSaetzen(3);
  z = L.satzErfuellen(z, 1, 'Neuer Satz', '2026-12-15');
  assert.equal(z.saetze[1].text, 'Neuer Satz');
  assert.equal(z.erfuellt[0].text, 'Beispielsatz 2');
  z.abend.naechster = 2;
  z = L.satzErfuellen(z, 0, '', '2026-12-16');
  assert.equal(z.saetze.length, 2);
  assert.equal(z.abend.naechster, 1);
  assert.equal(L.aktuellerSatz(z).text, 'Beispielsatz 3');
});

test('Dehnpause: 3 Übungen, Wechsel nach Erledigt, Zähler je Tag', () => {
  let z = L.neuerZustand();
  const a = L.uebungenFuer(z).map((u) => u.key);
  assert.equal(a.length, 3);
  z = L.dehnenErledigen(z, new Date(2026, 11, 15, 10, 35));
  const b = L.uebungenFuer(z).map((u) => u.key);
  assert.notDeepEqual(a, b);
  assert.equal(L.dehnenHeute(z, '2026-12-15'), 1);
  assert.deepEqual(z.verlauf.dehnen['2026-12-15'], ['10:35']);
});

test('Sicherung: hin und zurück, fremde Dateien abgelehnt', () => {
  let z = mitSaetzen(2);
  z = L.abendAbschliessen(z, '2026-12-15', 'Gut gelaufen');
  const text = JSON.stringify(L.sicherungErstellen(z));
  const zurueck = L.sicherungLesen(text);
  assert.deepEqual(zurueck, L.ergaenze(z));
  assert.throws(() => L.sicherungLesen('{"a":1}'), /keine Coach-Sicherung/);
  assert.throws(() => L.sicherungLesen('kein json'), /JSON/);
});

test('SW-Spiegel enthält keine Satztexte', () => {
  let z = mitSaetzen(3);
  const s = L.swZustand(z, new Date(2026, 11, 15, 21, 0));
  assert.equal(s.abend.heuteNr, 1);
  assert.ok(!JSON.stringify(s).includes('Beispielsatz'));
});

test('ergaenze repariert Teilstände', () => {
  const z = L.ergaenze({ saetze: [{ text: 'a' }], abend: { naechster: 7, dauerMin: 99 } });
  assert.equal(z.abend.naechster, 0);
  assert.equal(z.abend.dauerMin, 20);
  assert.deepEqual(z.verlauf, { abend: {}, dehnen: {} });
});

test('Feld vor dem aktuellen Satz geleert: Rotation bleibt beim selben Satz', () => {
  let z = mitSaetzen(4);
  z.abend.naechster = 2;                     // Beispielsatz 3 ist dran
  z = L.saetzeSetzen(z, ['Beispielsatz 1', '', 'Beispielsatz 3', 'Beispielsatz 4'], '2026-12-15');
  assert.equal(L.aktuellerSatz(z).text, 'Beispielsatz 3');
});
