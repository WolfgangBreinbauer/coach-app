// Versand der Erinnerungen per Web-Push (läuft in GitHub Actions).
//
// Umgebung:
//   VAPID_PRIVATE_KEY  Secret, privater VAPID-Schlüssel (öffentlicher: js/konfig.js)
//   PUSH_ABO           Secret, Push-Abo aus der App (JSON; mehrere Geräte: JSON-Liste)
//   EVENT_SCHEDULE     github.event.schedule – bei geplanten Läufen
//   TYP                abend | dehnen | test – bei Handstart (workflow_dispatch)
//
//   node werkzeuge/senden.mjs              geplanter Lauf oder Handstart
//   node werkzeuge/senden.mjs --selbsttest Versand an die Attrappe mit dem echten Secret (keine Mitteilung am iPhone)
//
// Der Inhalt ist nur { typ, zeit }. Den Text baut der Service Worker am iPhone selbst
// (er kennt die Satz-Nr.); so verlässt nichts Persönliches das Gerät.
import webpush from 'web-push';
import { VAPID_PUBLIC_KEY, VAPID_SUBJECT } from '../js/konfig.js';
import { ladeKonfig, zustaendig } from './zeitplan.mjs';
import { attrappeStarten } from './attrappe.mjs';
import { fileURLToPath } from 'node:url';

const TTL = { abend: 2 * 3600, dehnen: 3600, test: 600 };

export function aboLesen(text) {
  if (!text || !text.trim()) return [];
  let x;
  try { x = JSON.parse(text); } catch { throw new Error('PUSH_ABO ist kein gültiges JSON (Text aus der App ganz kopieren).'); }
  const liste = Array.isArray(x) ? x : [x];
  for (const a of liste) {
    if (!a?.endpoint || !a?.keys?.p256dh || !a?.keys?.auth) throw new Error('PUSH_ABO unvollständig (endpoint/keys fehlen).');
  }
  return liste;
}

function host(url) { try { return new URL(url).host; } catch { return '?'; } }

export async function versenden({ abos, typ, zeit = '', privat, oeffentlich = VAPID_PUBLIC_KEY, subject = VAPID_SUBJECT }) {
  const inhalt = JSON.stringify({ typ, zeit });
  const ergebnisse = [];
  for (const abo of abos) {
    try {
      // web-push baut Verschlüsselung und VAPID-Kopf; gesendet wird mit fetch (auch http für die Attrappe).
      const d = webpush.generateRequestDetails(abo, inhalt, {
        vapidDetails: { subject, publicKey: oeffentlich, privateKey: privat },
        TTL: TTL[typ] ?? 600, urgency: 'high', topic: `coach-${typ}`,
      });
      const r = await fetch(d.endpoint, { method: d.method, headers: d.headers, body: d.body, signal: AbortSignal.timeout(20000) });
      if (r.status < 200 || r.status > 299) {
        const e = new Error(`Push-Dienst antwortet ${r.status}: ${(await r.text()).slice(0, 200)}`);
        e.statusCode = r.status;
        throw e;
      }
      ergebnisse.push({ host: host(abo.endpoint), ok: true, status: r.status });
    } catch (e) {
      const status = e.statusCode ?? 0;
      const hinweis = status === 404 || status === 410
        ? 'Abo abgelaufen: in der App „Mitteilungen einschalten“ erneut tippen und Secret PUSH_ABO ersetzen.'
        : status === 403 ? 'VAPID abgelehnt: passt VAPID_PRIVATE_KEY zum Schlüssel in js/konfig.js?' : e.message;
      ergebnisse.push({ host: host(abo.endpoint), ok: false, status, hinweis });
    }
  }
  return ergebnisse;
}

async function selbsttest(privat) {
  const a = await attrappeStarten({ oeffentlicherSchluessel: VAPID_PUBLIC_KEY });
  try {
    const r = await versenden({ abos: [a.abo], typ: 'test', zeit: 'selbsttest', privat });
    const e = a.empfangen[0];
    if (!r[0].ok || !e || e.fehler) throw new Error(`Selbsttest fehlgeschlagen: ${e?.fehler || r[0].hinweis}`);
    const inhalt = JSON.parse(e.inhalt);
    if (inhalt.typ !== 'test') throw new Error('Selbsttest: Inhalt falsch');
    console.log(`Selbsttest grün: VAPID-Unterschrift passt zu js/konfig.js, Inhalt entschlüsselt (${e.inhalt}), sub=${e.claims.sub}`);
  } finally { await a.stoppen(); }
}

async function main() {
  const privat = process.env.VAPID_PRIVATE_KEY;
  if (!privat) { console.error('VAPID_PRIVATE_KEY fehlt (GitHub-Secret).'); process.exit(1); }
  if (process.argv.includes('--selbsttest')) return selbsttest(privat);

  let auftraege = [];
  if (process.env.TYP) {
    auftraege = [{ typ: process.env.TYP, zeit: 'hand' }];
  } else if (process.env.EVENT_SCHEDULE) {
    const z = zustaendig(ladeKonfig(), process.env.EVENT_SCHEDULE);
    console.log(`Lauf für "${process.env.EVENT_SCHEDULE}" – Ortszeit ${z.ort.zeit} (UTC+${z.ort.versatz}), verspätet ${z.verspaetungMin} min`);
    if (!z.treffer.length) { console.log('Nicht zuständig (andere Jahreszeit oder anderer Wochentag) – nichts zu tun.'); return; }
    if (z.zuSpaet) { console.log('Zu spät gestartet – Erinnerung wäre sinnlos, nichts gesendet.'); return; }
    auftraege = z.treffer.map((t) => ({ typ: t.typ, zeit: t.zeit }));
  } else {
    console.error('Weder EVENT_SCHEDULE noch TYP gesetzt.'); process.exit(1);
  }

  const abos = aboLesen(process.env.PUSH_ABO);
  if (!abos.length) { console.log('::warning::Noch kein Push-Abo (Secret PUSH_ABO) – siehe docs/EINRICHTEN.md.'); return; }

  let fehler = 0;
  for (const a of auftraege) {
    for (const r of await versenden({ abos, ...a, privat })) {
      console.log(`${a.typ} ${a.zeit} → ${r.host}: ${r.ok ? 'zugestellt (' + r.status + ')' : 'FEHLER ' + r.status + ' – ' + r.hinweis}`);
      if (!r.ok) fehler++;
    }
  }
  if (fehler) process.exit(1);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main().catch((e) => { console.error(e.message); process.exit(1); });
}
