// Welche Erinnerung ist gerade fällig? (Ortszeiten aus erinnerungen.json)
//
// Ein externer Wecker (cron-job.org) startet den Workflow alle 30 Minuten mit typ=auto
// (siehe docs/EINRICHTEN.md). Der Lauf prüft hier, ob jetzt eine Erinnerung dran ist.
// GitHubs eigener Zeitplan (on: schedule) startete Läufe stundenlang zu spät und wird nicht mehr benutzt.
//
//   node werkzeuge/zeitplan.mjs   erinnerungen.json prüfen und die Zeiten auflisten
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const WURZEL = join(dirname(fileURLToPath(import.meta.url)), '..');
export const KONFIG = join(WURZEL, 'erinnerungen.json');
export const RASTER_MIN = 30;           // Wecker-Takt: Zeiten nur zur vollen oder halben Stunde
export const FRUEH_MIN = 3;             // Wecker darf so viel zu früh kommen
export const SPAET_MIN = 14;            // … und so viel zu spät; danach gilt die Erinnerung als verpasst
export const TAGE = { taeglich: [0, 1, 2, 3, 4, 5, 6], 'mo-fr': [1, 2, 3, 4, 5], 'sa-so': [0, 6] };

export function pruefeKonfig(k) {
  if (!k?.zeitzone || !Array.isArray(k.erinnerungen)) throw new Error('erinnerungen.json: zeitzone und erinnerungen nötig.');
  for (const e of k.erinnerungen) {
    if (!['abend', 'dehnen'].includes(e.typ)) throw new Error(`Unbekannter Typ: ${e.typ}`);
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(e.zeit)) throw new Error(`Zeit ungültig: ${e.zeit}`);
    if (Number(e.zeit.slice(3)) % RASTER_MIN) throw new Error(`Zeit ${e.zeit}: nur :00 oder :30 (Wecker-Takt ${RASTER_MIN} min).`);
    if (!TAGE[e.tage]) throw new Error(`Tage ungültig: ${e.tage} (taeglich | mo-fr | sa-so)`);
  }
  return k;
}

export function ladeKonfig(pfad = KONFIG) {
  return pruefeKonfig(JSON.parse(readFileSync(pfad, 'utf8')));
}

// Ortszeit (Minuten seit Mitternacht), Versatz zu UTC und Wochentag (0 = So) zu einem Zeitpunkt.
export function ortsDaten(zeitpunkt, zeitzone) {
  const f = new Intl.DateTimeFormat('en-US', { timeZone: zeitzone, hourCycle: 'h23', year: 'numeric', month: 'numeric',
    day: 'numeric', hour: 'numeric', minute: 'numeric', weekday: 'short' });
  const t = Object.fromEntries(f.formatToParts(zeitpunkt).map((p) => [p.type, p.value]));
  const lokal = Date.UTC(+t.year, +t.month - 1, +t.day, +t.hour, +t.minute);
  const utc = Math.floor(zeitpunkt.getTime() / 60000) * 60000;
  const versatz = Math.round((lokal - utc) / 3600000);
  const wtag = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(t.weekday);
  const minuten = +t.hour * 60 + +t.minute;
  return { versatz, wtag, minuten, zeit: `${String(t.hour).padStart(2, '0')}:${String(t.minute).padStart(2, '0')}` };
}

const minutenVon = (zeit) => Number(zeit.slice(0, 2)) * 60 + Number(zeit.slice(3));

// Erinnerungen, die zum Zeitpunkt „jetzt“ fällig sind: Sollzeit liegt höchstens FRUEH_MIN vor
// und höchstens SPAET_MIN hinter jetzt, am richtigen Wochentag (der Tag der Sollzeit zählt).
export function faellig(konfig, jetzt = new Date()) {
  const ort = ortsDaten(jetzt, konfig.zeitzone);
  const treffer = [];
  for (const e of konfig.erinnerungen) {
    let diff = ort.minuten - minutenVon(e.zeit);           // > 0: Wecker kommt nach der Sollzeit
    let tag = 0;                                            // Tag der Sollzeit relativ zu heute
    if (diff > 720) { diff -= 1440; tag = 1; }              // Sollzeit kurz nach Mitternacht, Wecker davor
    else if (diff < -720) { diff += 1440; tag = -1; }       // Sollzeit kurz vor Mitternacht, Wecker danach
    if (diff < -FRUEH_MIN || diff > SPAET_MIN) continue;
    if (!TAGE[e.tage].includes((ort.wtag + tag + 7) % 7)) continue;
    treffer.push({ typ: e.typ, zeit: e.zeit, abweichungMin: diff });
  }
  return { treffer, ort };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try {
    const k = ladeKonfig();
    console.log(`erinnerungen.json gültig (${k.zeitzone}):`);
    for (const e of k.erinnerungen) console.log(`  ${e.zeit}  ${e.tage.padEnd(8)} ${e.typ}`);
  } catch (e) { console.error(e.message); process.exit(1); }
}
