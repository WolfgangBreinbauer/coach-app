// Bausteine der Startseite. Ein neuer Baustein (Wasser, Feierabend, Wochenrückblick …):
// 1. hier einen Eintrag mit karte() anlegen,
// 2. bei Bedarf eine Ansicht in app.js (ANSICHTEN) und einen Mitteilungstext in texte.js,
// 3. für Erinnerungen den Typ in erinnerungen.json + werkzeuge/zeitplan.mjs (ladeKonfig) zulassen.
import * as L from './logik.js';

export const BAUSTEINE = [
  {
    key: 'abend',
    karte({ z, datum, esc }) {
      if (!z.saetze.length) {
        return `<section class="karte abend">
          <div class="kopf"><h2>Abendübung</h2><span class="marke offen">einrichten</span></div>
          <p>Trag zuerst deine Sätze ein (bis zu zehn). Sie bleiben nur auf diesem Gerät.</p>
          <a class="knopf haupt" href="#saetze">Sätze eintragen</a></section>`;
      }
      const u = L.abendUeberblick(z, datum);
      const rueck = u.heute.richtung === 'rueckwaerts' ? ' · Sinne rückwärts' : '';
      return `<section class="karte abend">
        <div class="kopf"><h2>Abendübung</h2>
          <span class="marke ${u.erledigt ? 'ok' : 'offen'}">${u.erledigt ? '✓ erledigt' : 'offen'}</span></div>
        <p class="leise klein">Heute Satz Nr. ${u.heute.nr}${rueck}</p>
        <p class="satz">„${esc(u.heute.text)}“</p>
        ${u.erledigt
          ? `<a class="knopf breit" href="#abend">Noch einmal</a>`
          : `<a class="knopf haupt" href="#abend">Jetzt starten</a>`}
      </section>`;
    },
  },
  {
    key: 'dehnen',
    karte({ z, datum, zeiten }) {
      const n = L.dehnenHeute(z, datum);
      const soll = zeiten.length || 3;
      const naechste = naechsteZeit(zeiten);
      return `<section class="karte dehnen">
        <div class="kopf"><h2>Dehnpausen</h2><span class="marke ${n >= soll ? 'ok' : ''}">${n} von ${soll}</span></div>
        <p class="leise klein">${naechste ? `Nächste Erinnerung ${naechste}` : 'Für heute keine Erinnerung mehr'}</p>
        <a class="knopf haupt gruen" href="#dehnen">Dehnpause jetzt</a>
      </section>`;
    },
  },
];

function naechsteZeit(zeiten, jetzt = new Date()) {
  const wtag = jetzt.getDay();
  if (wtag === 0 || wtag === 6) return null;
  const hm = L.uhrzeit(jetzt);
  return zeiten.find((t) => t > hm) || null;
}
