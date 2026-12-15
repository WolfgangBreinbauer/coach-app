// Attrappe eines Push-Dienstes (wie web.push.apple.com) für Tests ohne Veröffentlichung:
// - erzeugt ein Push-Abo wie ein Browser (Schlüssel p256dh + auth),
// - nimmt den Versand per HTTP an, prüft die VAPID-Unterschrift
// - und entschlüsselt den Inhalt nach RFC 8291 (aes128gcm).
import { createServer } from 'node:http';
import crypto from 'node:crypto';

function hmac(key, data) { return crypto.createHmac('sha256', key).update(data).digest(); }

export function abonnentErzeugen() {
  const ecdh = crypto.createECDH('prime256v1');
  ecdh.generateKeys();
  const auth = crypto.randomBytes(16);
  return { ecdh, auth, p256dh: ecdh.getPublicKey().toString('base64url'), authText: auth.toString('base64url') };
}

export function entschluesseln(body, abonnent) {
  const salt = body.subarray(0, 16);
  const idlen = body[20];
  const absender = body.subarray(21, 21 + idlen);
  const daten = body.subarray(21 + idlen);
  const uaPublic = abonnent.ecdh.getPublicKey();
  const geheim = abonnent.ecdh.computeSecret(absender);
  const prkKey = hmac(abonnent.auth, geheim);
  const ikm = hmac(prkKey, Buffer.concat([Buffer.from('WebPush: info\0'), uaPublic, absender, Buffer.from([1])]));
  const prk = hmac(salt, ikm);
  const cek = hmac(prk, Buffer.from('Content-Encoding: aes128gcm\0\x01')).subarray(0, 16);
  const nonce = hmac(prk, Buffer.from('Content-Encoding: nonce\0\x01')).subarray(0, 12);
  const d = crypto.createDecipheriv('aes-128-gcm', cek, nonce);
  d.setAuthTag(daten.subarray(daten.length - 16));
  let klar = Buffer.concat([d.update(daten.subarray(0, daten.length - 16)), d.final()]);
  let ende = klar.length - 1;
  while (ende >= 0 && klar[ende] === 0) ende--;
  if (klar[ende] !== 2) throw new Error('Padding-Trenner fehlt');
  return klar.subarray(0, ende).toString('utf8');
}

// Prüft "Authorization: vapid t=<JWT>, k=<öffentlicher Schlüssel>" gegen den erwarteten Schlüssel.
export function vapidPruefen(kopf, erwarteterSchluessel, erwartetesZiel) {
  const m = /^vapid t=([^,]+),\s*k=(.+)$/.exec(kopf || '');
  if (!m) throw new Error('VAPID-Kopf fehlt oder falsches Format');
  const [jwt, k] = [m[1], m[2].trim()];
  if (k !== erwarteterSchluessel) throw new Error('VAPID: öffentlicher Schlüssel passt nicht zur App (js/konfig.js)');
  const [kopfTeil, inhalt, sig] = jwt.split('.');
  const roh = Buffer.from(k, 'base64url');
  const key = crypto.createPublicKey({ format: 'jwk', key: { kty: 'EC', crv: 'P-256',
    x: roh.subarray(1, 33).toString('base64url'), y: roh.subarray(33, 65).toString('base64url') } });
  const ok = crypto.verify('sha256', Buffer.from(`${kopfTeil}.${inhalt}`), { key, dsaEncoding: 'ieee-p1363' }, Buffer.from(sig, 'base64url'));
  if (!ok) throw new Error('VAPID-Unterschrift ungültig: privater Schlüssel (Secret) passt nicht zum öffentlichen');
  const claims = JSON.parse(Buffer.from(inhalt, 'base64url').toString());
  if (erwartetesZiel && claims.aud !== erwartetesZiel) throw new Error(`VAPID aud falsch: ${claims.aud}`);
  if (!/^(mailto:|https:)/.test(claims.sub || '')) throw new Error('VAPID sub muss mailto: oder https: sein');
  if (claims.exp * 1000 - Date.now() > 24 * 3600 * 1000) throw new Error('VAPID exp länger als 24 h');
  return claims;
}

// Startet die Attrappe; status = HTTP-Antwort (201 wie Apple, 410 = Abo abgelaufen).
export async function attrappeStarten({ oeffentlicherSchluessel, status = 201 } = {}) {
  const abonnent = abonnentErzeugen();
  const empfangen = [];
  const server = createServer((req, res) => {
    const teile = [];
    req.on('data', (c) => teile.push(c));
    req.on('end', () => {
      const body = Buffer.concat(teile);
      const eintrag = { kopf: req.headers, fehler: null, inhalt: null, claims: null };
      try {
        const ziel = `http://${req.headers.host}`;
        eintrag.claims = vapidPruefen(req.headers.authorization, oeffentlicherSchluessel, ziel);
        if (req.headers['content-encoding'] !== 'aes128gcm') throw new Error('Content-Encoding muss aes128gcm sein');
        if (!req.headers.ttl) throw new Error('TTL fehlt');
        eintrag.inhalt = entschluesseln(body, abonnent);
      } catch (e) { eintrag.fehler = e.message; }
      empfangen.push(eintrag);
      res.writeHead(eintrag.fehler ? 400 : status).end(eintrag.fehler || '');
    });
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const abo = { endpoint: `http://127.0.0.1:${port}/push/abc`, keys: { p256dh: abonnent.p256dh, auth: abonnent.authText } };
  return { abo, empfangen, stoppen: () => new Promise((r) => server.close(r)) };
}
