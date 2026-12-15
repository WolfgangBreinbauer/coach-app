import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { attrappeStarten } from '../werkzeuge/attrappe.mjs';
import { versenden, aboLesen } from '../werkzeuge/senden.mjs';

function schluessel() {
  const e = crypto.createECDH('prime256v1'); e.generateKeys();
  return { oeffentlich: e.getPublicKey().toString('base64url'), privat: e.getPrivateKey().toString('base64url') };
}

test('Versand an Attrappe: VAPID gültig, Inhalt entschlüsselt', async () => {
  const s = schluessel();
  const a = await attrappeStarten({ oeffentlicherSchluessel: s.oeffentlich });
  try {
    const r = await versenden({ abos: [a.abo], typ: 'abend', zeit: '21:30', ...s, subject: 'https://example.org/' });
    assert.equal(r[0].ok, true, r[0].hinweis);
    assert.equal(r[0].status, 201);
    assert.equal(a.empfangen[0].fehler, null);
    assert.deepEqual(JSON.parse(a.empfangen[0].inhalt), { typ: 'abend', zeit: '21:30' });
    assert.equal(a.empfangen[0].kopf.ttl, '7200');
    assert.equal(a.empfangen[0].kopf.urgency, 'high');
  } finally { await a.stoppen(); }
});

test('Falscher privater Schlüssel wird erkannt', async () => {
  const s = schluessel(); const falsch = schluessel();
  const a = await attrappeStarten({ oeffentlicherSchluessel: s.oeffentlich });
  try {
    const r = await versenden({ abos: [a.abo], typ: 'test', oeffentlich: falsch.oeffentlich, privat: falsch.privat, subject: 'https://example.org/' });
    assert.equal(r[0].ok, false);
    assert.match(a.empfangen[0].fehler, /passt nicht/);
  } finally { await a.stoppen(); }
});

test('Abo abgelaufen (410) → verständlicher Hinweis', async () => {
  const s = schluessel();
  const a = await attrappeStarten({ oeffentlicherSchluessel: s.oeffentlich, status: 410 });
  try {
    const r = await versenden({ abos: [a.abo], typ: 'dehnen', ...s, subject: 'https://example.org/' });
    assert.equal(r[0].ok, false);
    assert.match(r[0].hinweis, /PUSH_ABO ersetzen/);
  } finally { await a.stoppen(); }
});

test('PUSH_ABO lesen: einzeln, Liste, leer, kaputt', () => {
  const abo = { endpoint: 'https://web.push.apple.com/x', keys: { p256dh: 'a', auth: 'b' } };
  assert.equal(aboLesen(JSON.stringify(abo)).length, 1);
  assert.equal(aboLesen(JSON.stringify([abo, abo])).length, 2);
  assert.equal(aboLesen('').length, 0);
  assert.throws(() => aboLesen('{'), /kein gültiges JSON/);
  assert.throws(() => aboLesen('{"endpoint":"x"}'), /unvollständig/);
});
