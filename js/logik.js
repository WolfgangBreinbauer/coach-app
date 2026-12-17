// Reine Logik ohne Browser-Zugriff – wird von der App und von den Tests (node --test) genutzt.

export const SPEICHER_SCHLUESSEL = 'coach.v1';
export const VERSION = 1;
export const MAX_SAETZE = 10;

export const SINNE = [
  { key: 'sehen', name: 'Sehen', ziel: 20, frage: 'Was siehst du, wenn es so weit ist? Farben, Licht, Menschen, Orte.' },
  { key: 'hoeren', name: 'Hören', ziel: 20, frage: 'Was hörst du? Stimmen, Worte, Geräusche, Stille.' },
  { key: 'fuehlen', name: 'Fühlen', ziel: 20, frage: 'Was spürst du? Im Körper, auf der Haut, im Bauch.' },
  { key: 'riechen', name: 'Riechen', ziel: 10, frage: 'Was riechst du? Luft, Raum, Menschen, Essen.' },
  { key: 'schmecken', name: 'Schmecken', ziel: 5, frage: 'Was schmeckst du? Ein Getränk, ein Essen, der Moment.' },
];

export const DAUER_MIN = 5;
export const DAUER_MAX = 20;

// Büro-taugliche Übungen (Stuhl, Wand, Tisch – kein Boden, kein Gerät). bereich: oben · mitte · unten.
// Jede Pause nimmt eine Übung je Bereich; figur = Schlüssel in js/figuren.js.
// seiten: true = zur Halbzeit Seite wechseln (kurzer Piep).
export const UEBUNGEN = [
  // oben: Nacken/Schulter · Brust · Hände · Augen
  { key: 'nacken', bereich: 'oben', seiten: true, name: 'Nacken seitlich', text: 'Aufrecht stehen, Ohr langsam Richtung Schulter sinken lassen, dann zur anderen Seite. Ruhig atmen.' },
  { key: 'kinn', bereich: 'oben', name: 'Kinn zur Brust', text: 'Kinn langsam Richtung Brust, Nacken lang werden lassen. Dann wieder aufrichten.' },
  { key: 'schulterheben', bereich: 'oben', name: 'Schultern heben', text: 'Schultern zu den Ohren ziehen, kurz halten, dann locker fallen lassen.' },
  { key: 'schultern', bereich: 'oben', name: 'Schultern kreisen', text: 'Schultern groß nach hinten kreisen, langsam und ohne Ruck.' },
  { key: 'brust', bereich: 'oben', name: 'Brust öffnen', text: 'Hände hinter dem Rücken verschränken, Arme leicht nach hinten, Brust nach vorn.' },
  { key: 'brustwand', bereich: 'oben', seiten: true, name: 'Brust an der Wand', text: 'Seitlich zur Wand, Hand auf Schulterhöhe an die Wand, Oberkörper sanft wegdrehen. 15 s je Seite.' },
  { key: 'handgelenk', bereich: 'oben', seiten: true, name: 'Handgelenke', text: 'Arm nach vorn, Finger mit der anderen Hand sanft zurückziehen. Dann umgekehrt.' },
  { key: 'faeuste', bereich: 'oben', name: 'Hände öffnen', text: 'Arme zur Seite, Hände fest zur Faust, dann weit öffnen und die Finger spreizen.' },
  { key: 'augen', bereich: 'oben', name: 'Augen entspannen', text: 'Weg vom Bildschirm: Blick langsam nach links und rechts, dann in die Ferne schauen.' },
  // mitte: Rücken/Wirbelsäule · Rumpf · leichte Kraft
  { key: 'seite', bereich: 'mitte', seiten: true, name: 'Seite strecken', text: 'Einen Arm über den Kopf, Oberkörper zur anderen Seite neigen. 15 s je Seite.' },
  { key: 'drehen', bereich: 'mitte', name: 'Oberkörper drehen', text: 'Hände vor die Brust, Oberkörper langsam nach links und rechts drehen. Becken bleibt ruhig.' },
  { key: 'ruecken', bereich: 'mitte', name: 'Rücken rund', text: 'Hände auf die Oberschenkel, Rücken rund machen und Kopf sinken lassen, dann wieder lang.' },
  { key: 'strecken', bereich: 'mitte', name: 'Ganz lang machen', text: 'Beide Arme über den Kopf, so lang wie möglich werden. Dann locker lassen.' },
  { key: 'tisch', bereich: 'mitte', name: 'Rücken lang am Tisch', text: 'Hände auf die Tischkante, Schritt zurück, Oberkörper sinkt, Rücken wird lang.' },
  { key: 'wandstuetz', bereich: 'mitte', name: 'Wandliegestütz', text: 'Hände schulterbreit an die Wand, Körper gerade, Arme langsam beugen und strecken.' },
  // unten: Hüfte · Beine/Waden · Gleichgewicht · leichte Kraft
  { key: 'huefte', bereich: 'unten', seiten: true, name: 'Hüfte vorn', text: 'Ausfallschritt, Becken sanft nach vorn schieben, Oberkörper aufrecht. 15 s je Seite.' },
  { key: 'kniebeuge', bereich: 'unten', name: 'Kniebeuge zum Stuhl', text: 'Vor den Stuhl stellen, Gesäß langsam Richtung Sitzfläche, kurz vorher wieder hoch.' },
  { key: 'waden', bereich: 'unten', seiten: true, name: 'Waden an der Wand', text: 'Hände an die Wand, ein Bein nach hinten, Ferse am Boden. 15 s je Seite.' },
  { key: 'wadenheben', bereich: 'unten', name: 'Wadenheben', text: 'An der Stuhllehne halten, langsam auf die Zehenspitzen und wieder ab.' },
  { key: 'oberschenkel', bereich: 'unten', seiten: true, name: 'Oberschenkel vorn', text: 'An der Wand halten, Ferse Richtung Gesäß ziehen, Knie zeigt nach unten. 15 s je Seite.' },
  { key: 'einbein', bereich: 'unten', seiten: true, name: 'Einbeinstand', text: 'Ein Knie anheben und ruhig stehen bleiben. Wer wackelt, hält sich am Tisch. Seite wechseln.' },
  { key: 'beinpendel', bereich: 'unten', seiten: true, name: 'Bein pendeln', text: 'An der Stuhllehne halten, ein Bein locker vor und zurück schwingen. Seite wechseln.' },
  { key: 'hueftkreisen', bereich: 'unten', name: 'Hüfte kreisen', text: 'Hände an die Hüfte, Becken langsam kreisen, beide Richtungen.' },
];
export const BEREICHE = ['oben', 'mitte', 'unten'];
export const UEBUNGEN_JE_PAUSE = BEREICHE.length;
export const SICHERHEITSHINWEIS = 'Sanft bewegen, nicht in den Schmerz. Bei Beschwerden lass die Übung aus.';
export const UEBUNG_SEKUNDEN = 30;

// ---------- Datum ----------
export function datumText(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function tagDavor(datum) {
  const [j, m, t] = datum.split('-').map(Number);
  return datumText(new Date(j, m - 1, t - 1));
}

export function uhrzeit(d = new Date()) {
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

// ---------- Zustand ----------
export function neuerZustand() {
  return {
    version: VERSION,
    saetze: [],          // [{ text, seit }]  – Index = Nr. - 1
    erfuellt: [],        // [{ text, seit, erfuelltAm }]
    abend: { naechster: 0, runde: 0, zweiterAbend: false, dauerMin: 10, ton: true },
    tagebuch: [],        // [{ datum, nr, richtung, text }]
    verlauf: { abend: {}, dehnen: {} },   // abend: { datum: { nr, richtung } }, dehnen: { datum: ['10:31', …] }
    dehnen: { arbeitsbeginn: '08:00', letzte: null, uebungIndex: 0, hinweisGesehen: false },
  };
}

// Ergänzt fehlende Felder (ältere Sicherungen, Teilstände).
export function ergaenze(z) {
  const n = neuerZustand();
  const out = { ...n, ...(z || {}) };
  out.abend = { ...n.abend, ...(z?.abend || {}) };
  out.dehnen = { ...n.dehnen, ...(z?.dehnen || {}) };
  out.verlauf = { abend: { ...(z?.verlauf?.abend || {}) }, dehnen: { ...(z?.verlauf?.dehnen || {}) } };
  out.saetze = Array.isArray(z?.saetze) ? z.saetze.slice(0, MAX_SAETZE) : [];
  out.erfuellt = Array.isArray(z?.erfuellt) ? z.erfuellt : [];
  out.tagebuch = Array.isArray(z?.tagebuch) ? z.tagebuch : [];
  out.abend.dauerMin = klemme(Number(out.abend.dauerMin) || 10, DAUER_MIN, DAUER_MAX);
  if (out.saetze.length && out.abend.naechster >= out.saetze.length) out.abend.naechster = 0;
  out.version = VERSION;
  return out;
}

function klemme(x, a, b) { return Math.min(b, Math.max(a, x)); }

// ---------- Abendübung ----------
export function sinneFuer(richtung) {
  return richtung === 'rueckwaerts' ? [...SINNE].reverse() : [...SINNE];
}

// Teilt die gewählte Dauer im Verhältnis der Zielzahlen auf (Sekunden, auf 5 s gerundet, mind. 20 s).
export function zeitAufteilung(dauerMin, sinne = SINNE) {
  const gesamt = klemme(dauerMin, DAUER_MIN, DAUER_MAX) * 60;
  const summe = sinne.reduce((s, x) => s + x.ziel, 0);
  return sinne.map((x) => Math.max(20, Math.round((gesamt * x.ziel) / summe / 5) * 5));
}

function richtungAus(z) {
  return z.abend.zweiterAbend && z.abend.runde === 1 ? 'rueckwaerts' : 'vorwaerts';
}

// Welcher Satz ist als Nächstes dran (unabhängig vom Datum)?
export function aktuellerSatz(z) {
  if (!z.saetze.length) return null;
  const i = z.abend.naechster % z.saetze.length;
  return { nr: i + 1, text: z.saetze[i].text, richtung: richtungAus(z) };
}

function weiterschalten(abend, anzahl) {
  const a = { ...abend };
  if (a.zweiterAbend && a.runde === 0) {
    a.runde = 1;
  } else {
    a.runde = 0;
    a.naechster = anzahl ? (a.naechster + 1) % anzahl : 0;
  }
  return a;
}

export function abendErledigt(z, datum) {
  return Boolean(z.verlauf.abend[datum]);
}

// Heute: offener oder erledigter Satz; morgen: der danach.
export function abendUeberblick(z, datum) {
  if (!z.saetze.length) return { heute: null, morgen: null, erledigt: false };
  const erledigt = abendErledigt(z, datum);
  const jetzt = aktuellerSatz(z);
  if (erledigt) {
    const v = z.verlauf.abend[datum];
    return { heute: { nr: v.nr, text: z.saetze[v.nr - 1]?.text || '', richtung: v.richtung }, morgen: jetzt, erledigt };
  }
  const nach = { ...z, abend: weiterschalten(z.abend, z.saetze.length) };
  return { heute: jetzt, morgen: aktuellerSatz(nach), erledigt };
}

export function abendAbschliessen(z, datum, tagebuchText = '') {
  const s = aktuellerSatz(z);
  if (!s) return z;
  const neu = structuredClone(z);
  const text = (tagebuchText || '').trim();
  if (text) neu.tagebuch.push({ datum, nr: s.nr, richtung: s.richtung, text });
  if (abendErledigt(z, datum)) return neu;   // zweites Mal am selben Tag: nur Tagebuch, Rotation bleibt
  neu.verlauf.abend[datum] = { nr: s.nr, richtung: s.richtung };
  neu.abend = weiterschalten(z.abend, z.saetze.length);
  return neu;
}

// Tage in Folge mit erledigter Abendübung; zählt bis gestern, wenn heute noch offen ist.
export function tageInFolge(verlaufAbend, heute) {
  let tag = verlaufAbend[heute] ? heute : tagDavor(heute);
  let n = 0;
  while (verlaufAbend[tag]) { n++; tag = tagDavor(tag); }
  return n;
}

export function satzErfuellen(z, index, neuerText, datum) {
  const neu = structuredClone(z);
  const alt = neu.saetze[index];
  if (!alt) return z;
  neu.erfuellt.push({ text: alt.text, seit: alt.seit, erfuelltAm: datum });
  const t = (neuerText || '').trim();
  if (t) neu.saetze[index] = { text: t, seit: datum };
  else {
    neu.saetze.splice(index, 1);
    if (neu.abend.naechster > index) neu.abend.naechster--;
    if (neu.abend.naechster >= neu.saetze.length) neu.abend.naechster = 0;
  }
  return neu;
}

export function saetzeSetzen(z, texte, datum) {
  const neu = structuredClone(z);
  const alt = z.saetze;
  neu.saetze = texte.map((t) => t.trim()).filter(Boolean).slice(0, MAX_SAETZE)
    .map((t, i) => (alt[i] && alt[i].text === t ? alt[i] : { text: t, seit: datum }));
  // Rotation bleibt beim selben Satz, auch wenn davor ein Feld geleert wurde.
  const aktuell = alt[z.abend.naechster]?.text;
  const pos = aktuell === undefined ? -1 : neu.saetze.findIndex((s) => s.text === aktuell);
  if (pos >= 0) neu.abend.naechster = pos;
  else if (neu.abend.naechster >= neu.saetze.length) neu.abend.naechster = 0;
  return neu;
}

// ---------- Dehnpausen ----------
// Je Pause eine Übung aus oben · mitte · unten. Der Zähler (Pausen insgesamt) dreht jede Bereichsliste weiter,
// so wiederholt sich an einem Tag nichts, solange es weniger Pausen als Übungen je Bereich gibt.
export function uebungenFuer(z) {
  const n = Math.max(0, Number(z.dehnen.uebungIndex) || 0);
  return BEREICHE.map((b) => {
    const liste = UEBUNGEN.filter((u) => u.bereich === b);
    return liste[n % liste.length];
  });
}

export function dehnenErledigen(z, jetzt = new Date()) {
  const neu = structuredClone(z);
  const d = datumText(jetzt);
  neu.verlauf.dehnen[d] = [...(neu.verlauf.dehnen[d] || []), uhrzeit(jetzt)];
  neu.dehnen.letzte = jetzt.toISOString();
  neu.dehnen.uebungIndex = (Number(z.dehnen.uebungIndex) || 0) + 1;   // Zähler der erledigten Pausen
  return neu;
}

export function dehnenHeute(z, datum) {
  return (z.verlauf.dehnen[datum] || []).length;
}

// ---------- Service-Worker-Spiegel ----------
// Nur das, was die Mitteilung braucht – keine Satztexte.
export function swZustand(z, jetzt = new Date()) {
  const d = datumText(jetzt);
  const u = abendUeberblick(z, d);
  return {
    datum: d,
    abend: { hatSaetze: z.saetze.length > 0, erledigt: u.erledigt, heuteNr: u.heute?.nr ?? null,
      richtung: u.heute?.richtung ?? 'vorwaerts', morgenNr: u.morgen?.nr ?? null, morgenRichtung: u.morgen?.richtung ?? 'vorwaerts' },
    dehnen: { letzte: z.dehnen.letzte, arbeitsbeginn: z.dehnen.arbeitsbeginn, heute: dehnenHeute(z, d) },
  };
}

// ---------- Sicherung ----------
export function sicherungErstellen(z, jetzt = new Date()) {
  return { app: 'coach', art: 'sicherung', erstellt: jetzt.toISOString(), zustand: z };
}

export function sicherungLesen(text) {
  let obj;
  try { obj = JSON.parse(text); } catch { throw new Error('Datei ist kein gültiges JSON.'); }
  if (!obj || obj.app !== 'coach' || obj.art !== 'sicherung' || typeof obj.zustand !== 'object') {
    throw new Error('Das ist keine Coach-Sicherung.');
  }
  const z = obj.zustand;
  if (!Array.isArray(z.saetze) || !Array.isArray(z.tagebuch)) throw new Error('Sicherung ist unvollständig.');
  if (z.saetze.some((s) => typeof s?.text !== 'string')) throw new Error('Sicherung enthält ungültige Sätze.');
  return ergaenze(z);
}
