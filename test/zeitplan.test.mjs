import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { faellig, ladeKonfig, pruefeKonfig, SPAET_MIN, FRUEH_MIN, RASTER_MIN } from '../werkzeuge/zeitplan.mjs';

const k = ladeKonfig();
const typen = (jetzt, konfig = k) => faellig(konfig, new Date(jetzt)).treffer.map((t) => `${t.typ} ${t.zeit}`);

test('Winter (UTC+1): Wecker zur Sollzeit trifft genau eine Erinnerung', () => {
  assert.deepEqual(typen('2026-12-15T07:00:20Z'), ['dehnen 08:00']);    // Di 08:00
  assert.deepEqual(typen('2026-12-15T17:00:40Z'), ['dehnen 18:00']);    // Di 18:00
  assert.deepEqual(typen('2026-12-15T20:30:10Z'), ['abend 21:30']);     // Di 21:30
});

test('Sommer (UTC+2): dieselben Ortszeiten', () => {
  assert.deepEqual(typen('2026-07-14T06:00:30Z'), ['dehnen 08:00']);    // Di 08:00 MESZ
  assert.deepEqual(typen('2026-07-14T19:30:30Z'), ['abend 21:30']);
  assert.deepEqual(typen('2026-07-14T07:00:30Z'), []);                  // 09:00 – nichts
});

test('Zwischen den Zeiten nichts, Dehnen nur Mo–Fr, Abend täglich', () => {
  assert.deepEqual(typen('2026-12-15T07:30:00Z'), []);                  // Di 08:30
  assert.deepEqual(typen('2026-12-19T09:00:00Z'), []);                  // Sa 10:00
  assert.deepEqual(typen('2026-12-20T20:30:00Z'), ['abend 21:30']);     // So 21:30
});

test('Jeder 30-min-Takt eines Tages trifft jede Erinnerung genau einmal', () => {
  for (const tag of ['2026-12-15', '2026-07-14', '2026-12-19']) {
    const gesehen = [];
    for (let i = 0; i < 48; i++) gesehen.push(...typen(new Date(Date.parse(`${tag}T00:00:30Z`) + i * 30 * 60000 - 2 * 3600000)));
    const wtag = new Date(`${tag}T12:00:00Z`).getUTCDay();
    const soll = k.erinnerungen.filter((e) => e.tage === 'taeglich' || (e.tage === 'mo-fr' && wtag >= 1 && wtag <= 5))
      .map((e) => `${e.typ} ${e.zeit}`).sort();
    assert.deepEqual(gesehen.sort(), soll, tag);
  }
});

test('Wecker etwas zu früh oder zu spät: noch gültig; viel zu spät: verpasst', () => {
  assert.deepEqual(typen(new Date(Date.parse('2026-12-15T07:00:00Z') - FRUEH_MIN * 60000)), ['dehnen 08:00']);
  assert.deepEqual(typen(new Date(Date.parse('2026-12-15T07:00:00Z') + SPAET_MIN * 60000)), ['dehnen 08:00']);
  assert.deepEqual(typen(new Date(Date.parse('2026-12-15T07:00:00Z') + (SPAET_MIN + 1) * 60000)), []);
  assert.ok(FRUEH_MIN + SPAET_MIN < RASTER_MIN, 'Fenster kleiner als der Takt → nie doppelt');
});

test('Mitternacht: Sollzeit 00:00 zählt für den neuen Tag', () => {
  const nur = (tage) => ({ ...k, erinnerungen: [{ typ: 'dehnen', zeit: '00:00', tage }] });
  assert.equal(typen('2026-12-14T22:58:00Z', nur('mo-fr')).length, 1);  // So 23:58 → Mo 00:00
  assert.equal(typen('2026-12-19T22:58:00Z', nur('mo-fr')).length, 0);  // Fr 23:58 → Sa 00:00
  assert.equal(typen('2026-12-19T23:05:00Z', nur('sa-so')).length, 1);  // Sa 00:05
});

test('Ungültige Zeiten werden abgelehnt', () => {
  const mit = (zeit) => () => pruefeKonfig({ zeitzone: 'Europe/Vienna', erinnerungen: [{ typ: 'abend', zeit, tage: 'taeglich' }] });
  assert.throws(mit('25:00'), /Zeit ungültig/);
  assert.throws(mit('08:10'), /nur :00 oder :30/);
  assert.doesNotThrow(mit('08:30'));
});

test('Workflow: kein GitHub-Zeitplan mehr, Wecker-Typ auto vorhanden', () => {
  const wf = readFileSync(new URL('../.github/workflows/erinnerungen.yml', import.meta.url), 'utf8');
  assert.ok(!/^\s*schedule:/m.test(wf), 'on: schedule entfernt');
  assert.match(wf, /options: \[[^\]]*\bauto\b/);
});
