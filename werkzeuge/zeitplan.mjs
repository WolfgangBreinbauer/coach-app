// Ortszeiten (erinnerungen.json) <-> cron-Zeilen (UTC) für GitHub Actions.
// GitHub-cron kennt nur UTC. Je Ortszeit gibt es zwei Zeilen (Winterzeit +1 h, Sommerzeit +2 h);
// beim Lauf entscheidet zustaendig(), welche Zeile heute gilt.
//
//   node werkzeuge/zeitplan.mjs            cron-Block im Workflow neu schreiben
//   node werkzeuge/zeitplan.mjs --pruefen  Exit 1, wenn Workflow und erinnerungen.json abweichen
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const WURZEL = join(dirname(fileURLToPath(import.meta.url)), '..');
export const WORKFLOW = join(WURZEL, '.github', 'workflows', 'erinnerungen.yml');
export const KONFIG = join(WURZEL, 'erinnerungen.json');
const ANFANG = '# >>> zeitplan (erzeugt von werkzeuge/zeitplan.mjs – nicht von Hand ändern)';
const ENDE = '# <<< zeitplan';
export const MAX_VERSPAETUNG_MIN = 120;   // ältere Läufe schicken nichts mehr (Erinnerung wäre sinnlos)
const TAGE = { taeglich: [0, 1, 2, 3, 4, 5, 6], 'mo-fr': [1, 2, 3, 4, 5], 'sa-so': [0, 6] };

export function ladeKonfig(pfad = KONFIG) {
  const k = JSON.parse(readFileSync(pfad, 'utf8'));
  for (const e of k.erinnerungen) {
    if (!['abend', 'dehnen'].includes(e.typ)) throw new Error(`Unbekannter Typ: ${e.typ}`);
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(e.zeit)) throw new Error(`Zeit ungültig: ${e.zeit}`);
    if (!TAGE[e.tage]) throw new Error(`Tage ungültig: ${e.tage} (taeglich | mo-fr | sa-so)`);
  }
  return k;
}

function cronFuer(zeit, versatzStunden) {
  const [h, m] = zeit.split(':').map(Number);
  const utc = (h - versatzStunden + 24) % 24;
  return `${m} ${utc} * * *`;
}

// Alle cron-Zeilen, sortiert und ohne Doppelte.
export function cronZeilen(konfig) {
  const s = new Set();
  for (const e of konfig.erinnerungen) for (const v of [1, 2]) s.add(cronFuer(e.zeit, v));
  return [...s].sort((a, b) => {
    const [am, ah] = a.split(' ').map(Number); const [bm, bh] = b.split(' ').map(Number);
    return ah - bh || am - bm;
  });
}

// Versatz der Zeitzone zu UTC in Stunden und Wochentag (0 = So) zu einem Zeitpunkt.
export function ortsDaten(zeitpunkt, zeitzone) {
  const f = new Intl.DateTimeFormat('en-US', { timeZone: zeitzone, hourCycle: 'h23', year: 'numeric', month: 'numeric',
    day: 'numeric', hour: 'numeric', minute: 'numeric', weekday: 'short' });
  const t = Object.fromEntries(f.formatToParts(zeitpunkt).map((p) => [p.type, p.value]));
  const lokal = Date.UTC(+t.year, +t.month - 1, +t.day, +t.hour, +t.minute);
  const utc = Math.floor(zeitpunkt.getTime() / 60000) * 60000;
  const versatz = Math.round((lokal - utc) / 3600000);
  const wtag = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(t.weekday);
  return { versatz, wtag, zeit: `${String(t.hour).padStart(2, '0')}:${String(t.minute).padStart(2, '0')}` };
}

// Welche Erinnerungen gehören zu diesem geplanten Lauf?
// schedule = github.event.schedule (z. B. "30 20 * * *"), jetzt = Startzeit des Laufs.
export function zustaendig(konfig, schedule, jetzt = new Date()) {
  const [m, h] = schedule.trim().split(/\s+/).map(Number);
  const geplant = new Date(Date.UTC(jetzt.getUTCFullYear(), jetzt.getUTCMonth(), jetzt.getUTCDate(), h, m));
  if (geplant > jetzt) geplant.setUTCDate(geplant.getUTCDate() - 1);   // Lauf nach Mitternacht UTC verspätet
  const verspaetungMin = Math.round((jetzt - geplant) / 60000);
  const ort = ortsDaten(geplant, konfig.zeitzone);
  const treffer = konfig.erinnerungen.filter((e) => cronFuer(e.zeit, ort.versatz) === schedule.trim()
    && e.zeit === ort.zeit && TAGE[e.tage].includes(ort.wtag));
  return { treffer, verspaetungMin, zuSpaet: verspaetungMin > MAX_VERSPAETUNG_MIN, ort };
}

export function workflowBlock(konfig) {
  const zeilen = cronZeilen(konfig).map((c) => `    - cron: '${c}'`);
  return [`    ${ANFANG}`, ...zeilen, `    ${ENDE}`].join('\n');
}

export function workflowMitBlock(text, konfig) {
  const a = text.indexOf(ANFANG); const e = text.indexOf(ENDE);
  if (a < 0 || e < 0) throw new Error('Marken im Workflow fehlen.');
  const start = text.lastIndexOf('\n', a) + 1;
  const ende = e + ENDE.length;
  return text.slice(0, start) + workflowBlock(konfig) + text.slice(ende);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const konfig = ladeKonfig();
  const alt = readFileSync(WORKFLOW, 'utf8');
  const neu = workflowMitBlock(alt, konfig);
  if (process.argv.includes('--pruefen')) {
    if (alt !== neu) { console.error('Zeitplan veraltet: node werkzeuge/zeitplan.mjs ausführen.'); process.exit(1); }
    console.log(`Zeitplan aktuell (${cronZeilen(konfig).length} cron-Zeilen).`);
  } else {
    writeFileSync(WORKFLOW, neu);
    console.log(`Workflow geschrieben: ${cronZeilen(konfig).length} cron-Zeilen.`);
  }
}
