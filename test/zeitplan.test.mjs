import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cronZeilen, zustaendig, ladeKonfig, workflowMitBlock, WORKFLOW } from '../werkzeuge/zeitplan.mjs';

const k = ladeKonfig();

test('Je Ortszeit zwei cron-Zeilen (Winter/Sommer)', () => {
  assert.equal(cronZeilen(k).length, k.erinnerungen.length * 2);
  assert.ok(cronZeilen(k).includes('30 20 * * *'));   // 21:30 MEZ
  assert.ok(cronZeilen(k).includes('30 19 * * *'));   // 21:30 MESZ
});

test('Winter: nur die +1-Zeile ist zuständig', () => {
  const jetzt = new Date('2026-12-15T20:41:00Z');      // Dienstag, 21:41 Ortszeit, 11 min verspätet
  const a = zustaendig(k, '30 20 * * *', jetzt);
  assert.deepEqual(a.treffer.map((t) => t.typ), ['abend']);
  assert.equal(a.verspaetungMin, 11);
  const b = zustaendig(k, '30 19 * * *', new Date('2026-12-15T19:35:00Z'));
  assert.equal(b.treffer.length, 0);
});

test('Sommer: +2-Zeile zuständig', () => {
  const a = zustaendig(k, '30 19 * * *', new Date('2026-07-14T19:40:00Z'));
  assert.deepEqual(a.treffer.map((t) => t.typ), ['abend']);
  assert.equal(zustaendig(k, '30 20 * * *', new Date('2026-07-14T20:31:00Z')).treffer.length, 0);
});

test('Dehnen nur Mo–Fr', () => {
  assert.equal(zustaendig(k, '0 9 * * *', new Date('2026-12-15T09:01:00Z')).treffer[0].typ, 'dehnen'); // Di 10:00
  assert.equal(zustaendig(k, '0 9 * * *', new Date('2026-12-19T09:01:00Z')).treffer.length, 0);        // Sa
});

test('Stark verspätet → zuSpaet', () => {
  assert.equal(zustaendig(k, '30 9 * * *', new Date('2026-12-15T12:00:00Z')).zuSpaet, true);
});

test('Verspätung über Mitternacht UTC', () => {
  const a = zustaendig({ ...k, erinnerungen: [{ typ: 'abend', zeit: '00:50', tage: 'taeglich' }] },
    '50 23 * * *', new Date('2026-12-16T00:20:00Z'));
  assert.equal(a.treffer.length, 1);
  assert.equal(a.verspaetungMin, 30);
});

test('Workflow ist auf Stand von erinnerungen.json', () => {
  const text = readFileSync(WORKFLOW, 'utf8');
  assert.equal(workflowMitBlock(text, k), text);
});

test('Ungültige Zeit wird abgelehnt', async () => {
  const { writeFileSync, mkdtempSync } = await import('node:fs');
  const { join } = await import('node:path');
  const { tmpdir } = await import('node:os');
  const p = join(mkdtempSync(join(tmpdir(), 'coach-')), 'e.json');
  writeFileSync(p, JSON.stringify({ zeitzone: 'Europe/Vienna', erinnerungen: [{ typ: 'abend', zeit: '25:00', tage: 'taeglich' }] }));
  assert.throws(() => ladeKonfig(p), /Zeit ungültig/);
});
