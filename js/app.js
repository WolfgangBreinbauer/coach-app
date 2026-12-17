// Coach – Oberfläche. Daten nur in diesem Browser (localStorage); Spiegel für den Service Worker in der Cache-API.
import * as L from './logik.js';
import { BAUSTEINE } from './bausteine.js';
import { VAPID_PUBLIC_KEY } from './konfig.js';
import { figurSVG } from './figuren.js';

const T = globalThis.CoachTexte;
const app = document.getElementById('app');
const SPAETER_MIN = 20;

let z = laden();
let zeiten = { dehnen: ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00'], abend: '21:30' };
let ablauf = null;        // laufende Abendübung oder Dehnpause
let uhr = null;           // laufender Zeitgeber
let wache = null;         // Wake Lock
let audio = null;
let aboText = '';
let spaeterId = null;

// ---------- Speicher ----------
function laden() {
  try { return L.ergaenze(JSON.parse(localStorage.getItem(L.SPEICHER_SCHLUESSEL) || 'null')); }
  catch { return L.neuerZustand(); }
}
function speichern(neu) {
  z = neu;
  localStorage.setItem(L.SPEICHER_SCHLUESSEL, JSON.stringify(z));
  spiegeln();
}
async function spiegeln() {
  if (!('caches' in window)) return;
  try {
    const c = await caches.open('coach-zustand');
    await c.put('zustand.json', new Response(JSON.stringify(L.swZustand(z)), { headers: { 'content-type': 'application/json' } }));
  } catch { /* privat-Modus o. Ä. */ }
}

// ---------- Hilfen ----------
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const heute = () => L.datumText(new Date());
const tageText = (n) => `${n} ${n === 1 ? 'Tag' : 'Tage'}`;
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.max(0, s % 60)).padStart(2, '0')}`;
const istIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const istInstalliert = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

function hinweis(text, ms = 3500) {
  const h = document.getElementById('hinweis');
  h.textContent = text; h.hidden = false;
  clearTimeout(hinweis.t); hinweis.t = setTimeout(() => { h.hidden = true; }, ms);
}
function gruss() {
  const h = new Date().getHours();
  return h < 11 ? 'Guten Morgen' : h < 17 ? 'Servus' : 'Guten Abend';
}
function datumLang(d = new Date()) {
  return d.toLocaleDateString('de-AT', { weekday: 'long', day: 'numeric', month: 'long' });
}
function datumKurz(s) {
  const [j, m, t] = s.split('-').map(Number);
  return new Date(j, m - 1, t).toLocaleDateString('de-AT', { weekday: 'short', day: 'numeric', month: 'numeric', year: 'numeric' });
}

// ---------- Ton & Wachhalten ----------
function tonBereit() {
  try { audio ??= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch { audio = null; }
}
function gong(dauer = 3) {   // dauer 0.6 = kurzer Piep (Seitenwechsel)
  if (!z.abend.ton || !audio) return;
  const t = audio.currentTime;
  for (const [f, laut] of [[432, 0.22], [648, 0.08]]) {
    const o = audio.createOscillator(); const g = audio.createGain();
    o.type = 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(laut, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + dauer + 0.1);
  }
}
async function wachHalten() {
  try { if ('wakeLock' in navigator && !wache) { wache = await navigator.wakeLock.request('screen'); wache.addEventListener('release', () => { wache = null; }); } } catch { /* egal */ }
}
function wacheFrei() { try { wache?.release(); } catch { /* egal */ } wache = null; }

// ---------- Zeitgeber ----------
const UMFANG = 2 * Math.PI * 45;
function ringHTML(sek, gruen = false, zaehlerText = '', klein = false) {
  return `<button class="ring${gruen ? ' gruen' : ''}${klein ? ' klein' : ''}" data-aktion="zaehlen" aria-label="${gruen ? 'Zeitgeber' : 'Tippen zählt ein Detail'}">
    <svg viewBox="0 0 100 100" aria-hidden="true"><circle class="bahn" cx="50" cy="50" r="45"/>
    <circle class="lauf" cx="50" cy="50" r="45" stroke-dasharray="${UMFANG.toFixed(2)}" stroke-dashoffset="0"/></svg>
    <span class="innen"><span class="zeit">${mmss(sek)}</span><span class="zaehler">${zaehlerText}</span></span></button>`;
}
function uhrStarten(sek, beiEnde, beiHalb) {
  uhrStoppen();
  uhr = { gesamt: sek, rest: sek, ende: Date.now() + sek * 1000, pause: false, fertig: false, beiEnde, beiHalb };
  uhr.id = setInterval(uhrTick, 250);
  uhrTick();
}
function uhrTick() {
  if (!uhr || uhr.pause) return;
  uhr.rest = Math.max(0, Math.ceil((uhr.ende - Date.now()) / 1000));
  const zeit = app.querySelector('.ring .zeit'); const lauf = app.querySelector('.ring .lauf');
  if (zeit) zeit.textContent = uhr.rest ? mmss(uhr.rest) : '✓';
  if (lauf) lauf.setAttribute('stroke-dashoffset', (UMFANG * (1 - uhr.rest / uhr.gesamt)).toFixed(2));
  if (uhr.beiHalb && uhr.rest && uhr.rest <= uhr.gesamt / 2) {
    const f = uhr.beiHalb; uhr.beiHalb = null; gong(0.6); f();
  }
  if (!uhr.rest && !uhr.fertig) {
    uhr.fertig = true; clearInterval(uhr.id);
    app.querySelector('.ring')?.classList.add('fertig');
    app.querySelector('[data-aktion="pause"]')?.setAttribute('disabled', '');
    gong(); uhr.beiEnde?.();
  }
}
function uhrPause() {
  if (!uhr || uhr.fertig) return;
  uhr.pause = !uhr.pause;
  if (uhr.pause) uhr.rest = Math.max(0, Math.ceil((uhr.ende - Date.now()) / 1000));
  else uhr.ende = Date.now() + uhr.rest * 1000;
  const b = app.querySelector('[data-aktion="pause"]'); if (b) b.textContent = uhr.pause ? 'Weiter laufen' : 'Pause';
}
function uhrStoppen() { if (uhr) clearInterval(uhr.id); uhr = null; }

// ---------- Ansichten ----------
function ansichtStart() {
  const d = heute();
  const ctx = { z, datum: d, esc, zeiten: zeiten.dehnen };
  const u = L.abendUeberblick(z, d);
  const folge = L.tageInFolge(z.verlauf.abend, d);
  const pushFehlt = !('Notification' in window) || Notification.permission !== 'granted';
  return `
    <p class="datum">${esc(datumLang())}</p>
    <h1>${gruss()}</h1>
    <div class="zahlen">
      <div class="zahl"><b>${folge}</b><span>${folge === 1 ? 'Tag' : 'Tage'} in Folge</span></div>
      <div class="zahl"><b>${u.morgen ? 'Nr. ' + u.morgen.nr : '–'}</b><span>morgen dran${u.morgen?.richtung === 'rueckwaerts' ? ' (rückwärts)' : ''}</span></div>
    </div>
    ${BAUSTEINE.map((b) => b.karte(ctx)).join('')}
    ${pushFehlt ? `<section class="karte"><h2>Mitteilungen</h2>
      <p class="leise">Noch nicht eingeschaltet – ohne sie erinnert dich der Coach nicht.</p>
      <a class="knopf breit" href="#einstellungen">Einrichten</a></section>` : ''}`;
}

function ansichtAbend() {
  const a = ablauf;
  if (!z.saetze.length) {
    return `<h1>Abendübung</h1><p>Noch keine Sätze eingetragen.</p><a class="knopf haupt" href="#saetze">Sätze eintragen</a>`;
  }
  const zurueck = `<div class="oben"><a class="link" href="#start">‹ Zurück</a>${punkte(a)}<span style="width:60px"></span></div>`;
  if (a.schritt === 'intro') {
    const rueck = a.satz.richtung === 'rueckwaerts';
    return `<div class="ablauf">${zurueck}
      <div class="mitte">
        <p class="leise">Abendübung · Satz Nr. ${a.satz.nr}${rueck ? ' · Sinne rückwärts' : ''}</p>
        <h1>Nimm dir ${a.dauer} Minuten.</h1>
        <p class="leise">${a.sinne.map((s) => `${s.name} ${s.ziel}`).join(' · ')}</p>
        <label for="dauer">Dauer: <b id="dauer-text">${a.dauer} min</b></label>
        <input id="dauer" type="range" min="${L.DAUER_MIN}" max="${L.DAUER_MAX}" step="1" value="${a.dauer}" data-eingabe="dauer">
      </div>
      <div class="unten"><button class="haupt" data-aktion="abend-satz">Los geht's</button></div></div>`;
  }
  if (a.schritt === 'satz') {
    return `<div class="ablauf">${zurueck}
      <div class="mitte"><p class="leise">Lies deinen Satz langsam. Dann Augen zu.</p>
        <p class="satz gross">„${esc(a.satz.text)}“</p>
        <p class="leise klein">Nicht aufsagen – erleben, als wäre es schon so.</p></div>
      <div class="unten"><button class="haupt" data-aktion="abend-sinn">Bereit – ${a.sinne[0].name}</button></div></div>`;
  }
  if (a.schritt === 'sinn') {
    const s = a.sinne[a.i];
    const letzter = a.i === a.sinne.length - 1;
    return `<div class="ablauf">${zurueck}
      <div class="mitte">
        <p class="sinn-name">${s.name}</p>
        <p class="ziel">${s.ziel} Details</p>
        <p class="frage">${s.frage}</p>
        ${ringHTML(a.sekunden[a.i], false, `${a.zaehler} / ${s.ziel} · tippen zählt`)}
      </div>
      <div class="unten reihe">
        <button data-aktion="pause">Pause</button>
        <button class="haupt" data-aktion="abend-weiter">${letzter ? 'Zum Tagebuch' : 'Weiter – ' + a.sinne[a.i + 1].name}</button>
      </div></div>`;
  }
  if (a.schritt === 'tagebuch') {
    return `<div class="ablauf">${zurueck}
      <div class="mitte" style="text-align:left">
        <h1>Erfolgstagebuch</h1>
        <label for="erfolg">Was ist dir heute gelungen?</label>
        <textarea id="erfolg" class="gross" placeholder="Auch Kleines zählt.">${esc(a.entwurf || '')}</textarea>
      </div>
      <div class="unten"><button class="haupt" data-aktion="abend-fertig">Speichern & fertig</button>
        <button class="link breit" data-aktion="abend-fertig" data-ohne="1">Ohne Eintrag abschließen</button></div></div>`;
  }
  const u = L.abendUeberblick(z, heute());
  return `<div class="ablauf"><div class="mitte">
      <p class="sinn-name">✓</p><h1>Erledigt. Gut gemacht.</h1>
      <p class="leise">${tageText(L.tageInFolge(z.verlauf.abend, heute()))} in Folge · morgen Satz Nr. ${u.morgen?.nr ?? '–'}</p></div>
    <div class="unten"><a class="knopf haupt" href="#start">Zur Startseite</a></div></div>`;
}

function punkte(a) {
  if (!a || a.schritt === 'intro' || a.schritt === 'fertig') return '';
  const n = a.art === 'abend' ? a.sinne.length + 1 : a.uebungen.length;
  const pos = a.art === 'abend' ? (a.schritt === 'satz' ? -1 : a.schritt === 'tagebuch' ? a.sinne.length : a.i) : a.i;
  return `<div class="punkte${a.art === 'dehnen' ? ' gruen' : ''}">${Array.from({ length: n }, (_, k) => `<i class="${k <= pos ? 'an' : ''}"></i>`).join('')}</div>`;
}

function ansichtDehnen() {
  const a = ablauf;
  const zurueck = `<div class="oben"><a class="link" href="#start">‹ Zurück</a>${punkte(a)}<span style="width:60px"></span></div>`;
  if (a.schritt === 'intro') {
    const min = T.sitzMinuten(z.dehnen, new Date());
    return `<div class="ablauf">${zurueck}
      <div class="mitte">
        <p class="leise">Dehnpause</p>
        <h1>${min >= 20 ? `Du sitzt seit ${T.dauerText(min)}.` : 'Kurz raus aus dem Sessel.'}</h1>
        <p>So, jetzt aufstehen: 3 Übungen, je 30 Sekunden.</p>
        <p class="leise">${a.uebungen.map((u) => esc(u.name)).join(' · ')}</p>
        ${z.dehnen.hinweisGesehen ? '' : `<p class="karte klein">${L.SICHERHEITSHINWEIS}</p>`}
      </div>
      <div class="unten"><button class="haupt gruen" data-aktion="dehnen-los">Los – 3 × 30 s</button>
        <button class="breit" style="margin-top:10px" data-aktion="dehnen-spaeter">Später erinnern (${SPAETER_MIN} min)</button></div></div>`;
  }
  if (a.schritt === 'uebung') {
    const u = a.uebungen[a.i];
    const letzte = a.i === a.uebungen.length - 1;
    // Erst lesen (bereit), dann läuft die Zeit: Start per Knopf oder Tipp auf den Ring.
    const unten = a.laeuft
      ? `<div class="unten reihe"><button data-aktion="pause">Pause</button>
        <button class="haupt gruen" data-aktion="dehnen-weiter">${letzte ? 'Fertig' : 'Nächste Übung'}</button></div>`
      : `<div class="unten"><button class="haupt gruen" data-aktion="dehnen-start">Start – ${L.UEBUNG_SEKUNDEN} s</button></div>`;
    return `<div class="ablauf">${zurueck}
      <div class="mitte">
        <p class="leise">Übung ${a.i + 1} von ${a.uebungen.length}${a.laeuft ? '' : ' · erst lesen, dann Start'}</p>
        <div class="figur-rahmen">${figurSVG(u.key)}</div>
        <p class="sinn-name klein">${esc(u.name)}</p>
        <p class="frage">${esc(u.text)}</p>
        ${ringHTML(L.UEBUNG_SEKUNDEN, true, u.seiten ? 'Halbzeit: Seite wechseln' : '', true)}
      </div>
      ${unten}</div>`;
  }
  return `<div class="ablauf"><div class="mitte">
      <p class="sinn-name">✓</p><h1>Passt. Weiter geht's.</h1>
      <p class="leise">Heute ${L.dehnenHeute(z, heute())} Dehnpause${L.dehnenHeute(z, heute()) === 1 ? '' : 'n'}.</p></div>
    <div class="unten"><a class="knopf haupt gruen" href="#start">Zur Startseite</a></div></div>`;
}

function sicherungKarte() {
  const zuletzt = z.letzteSicherung ? new Date(z.letzteSicherung) : null;
  const tage = zuletzt ? Math.floor((Date.now() - zuletzt) / 86400000) : null;
  return `<section class="karte"><h2>Sicherung</h2>
    <p class="leise klein">Alles liegt nur auf diesem Gerät. ${zuletzt
      ? `Letzte Sicherung: ${tage === 0 ? 'heute' : tage === 1 ? 'gestern' : `vor ${tage} Tagen`}.`
      : 'Noch keine Sicherung.'} Speichere sie z. B. in „Dateien“ (iCloud).</p>
    <div class="reihe"><button data-aktion="sicherung">Sicherung speichern</button>
      <label class="knopf" style="margin:0;color:var(--text)">Wiederherstellen
        <input type="file" accept="application/json,.json" data-eingabe="wiederherstellen" hidden></label></div></section>`;
}

function ansichtTagebuch() {
  const eintraege = [...z.tagebuch].reverse();
  return `<h1>Erfolgstagebuch</h1>
    <p class="leise">${z.tagebuch.length} ${z.tagebuch.length === 1 ? 'Eintrag' : 'Einträge'}</p>
    ${sicherungKarte()}
    ${eintraege.length ? eintraege.map((e) => `<div class="tagebuch-eintrag">
      <div class="wann">${esc(datumKurz(e.datum))} · Satz Nr. ${e.nr}${e.richtung === 'rueckwaerts' ? ' · rückwärts' : ''}</div>
      <p>${esc(e.text)}</p></div>`).join('')
      : '<p class="leise">Noch leer. Nach der Abendübung schreibst du hier hinein, was dir gelungen ist.</p>'}`;
}

function ansichtSaetze() {
  const felder = Array.from({ length: L.MAX_SAETZE }, (_, i) => {
    const s = z.saetze[i];
    return `<div class="satzfeld"><span class="nr">${i + 1}</span>
      <textarea data-satz="${i}" rows="2" placeholder="${i === 0 ? 'z. B. Ich gehe jeden Morgen gern in den Tag.' : ''}">${esc(s?.text || '')}</textarea>
      ${s ? `<div class="aktion"><button class="link" data-aktion="erfuellt" data-i="${i}">✓ erfüllt – ersetzen</button></div>` : ''}</div>`;
  }).join('');
  return `<h1>Deine Sätze</h1>
    <p class="leise">Bis zu zehn, positiv und in der Gegenwart. Die Nummer bestimmt die Reihenfolge. Die Sätze bleiben nur auf diesem Gerät.</p>
    <div class="saetze-liste">${felder}</div>
    <button class="haupt" data-aktion="saetze-speichern">Speichern</button>
    ${z.erfuellt.length ? `<h3>Erfüllt</h3>${[...z.erfuellt].reverse().map((e) => `<div class="tagebuch-eintrag">
      <div class="wann">erfüllt am ${esc(datumKurz(e.erfuelltAm))}</div><p>${esc(e.text)}</p></div>`).join('')}` : ''}`;
}

function ansichtEinstellungen() {
  const kannPush = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const erlaubnis = 'Notification' in window ? Notification.permission : 'nicht verfügbar';
  let push;
  if (!kannPush) {
    push = istIOS && !istInstalliert
      ? '<p>Am iPhone gehen Mitteilungen nur aus der installierten App: in Safari <b>Teilen → Zum Home-Bildschirm</b>, dann die App vom Home-Bildschirm öffnen.</p>'
      : '<p class="leise">Dieser Browser kann keine Push-Mitteilungen.</p>';
  } else {
    push = `<p class="leise klein">Status: ${erlaubnis === 'granted' ? 'erlaubt' : erlaubnis === 'denied' ? 'abgelehnt – in den iPhone-Einstellungen unter Mitteilungen → Coach erlauben' : 'noch nicht gefragt'}</p>
      <button class="haupt" data-aktion="push-ein">${erlaubnis === 'granted' ? 'Abo-Code anzeigen' : 'Mitteilungen einschalten'}</button>
      ${aboText ? `<label>Abo-Code – als GitHub-Secret <b>PUSH_ABO</b> eintragen (Anleitung: EINRICHTEN.md):</label>
        <div class="code" id="abo">${esc(aboText)}</div>
        <div class="reihe"><button data-aktion="abo-kopieren">Kopieren</button><button data-aktion="abo-teilen">Teilen …</button></div>
        <button class="link" data-aktion="push-neu">Abo erneuern</button>` : ''}
      ${erlaubnis === 'granted' ? `<div class="reihe"><button data-aktion="probe" data-typ="abend">Probe: Abend</button><button data-aktion="probe" data-typ="dehnen">Probe: Dehnen</button></div>` : ''}`;
  }
  return `<h1>Einstellungen</h1>
    <section class="karte"><h2>Mitteilungen</h2>${push}
      <p class="leise klein">Erinnerungen: täglich ${esc(zeiten.abend)} · Mo–Fr ${esc(zeiten.dehnen.join(' · '))}. Zeiten ändern: <i>erinnerungen.json</i> im Repo (siehe Anleitung).</p></section>
    <section class="karte abend"><h2>Abendübung</h2>
      <label for="std-dauer">Übliche Dauer: <b id="std-dauer-text">${z.abend.dauerMin} min</b></label>
      <input id="std-dauer" type="range" min="${L.DAUER_MIN}" max="${L.DAUER_MAX}" value="${z.abend.dauerMin}" data-eingabe="std-dauer">
      <label class="schalter">Jeder Satz zwei Abende (2. Abend Sinne rückwärts)
        <input type="checkbox" data-eingabe="zweiter" ${z.abend.zweiterAbend ? 'checked' : ''}></label>
      <label class="schalter">Leiser Gong am Ende jedes Sinns
        <input type="checkbox" data-eingabe="ton" ${z.abend.ton ? 'checked' : ''}></label></section>
    <section class="karte dehnen"><h2>Dehnpausen</h2>
      <label for="beginn">Arbeitsbeginn (für „Du sitzt seit …“)</label>
      <input id="beginn" type="time" value="${esc(z.dehnen.arbeitsbeginn)}" data-eingabe="beginn"></section>
    ${sicherungKarte()}
    <p class="leise klein">Coach · Daten nur auf diesem Gerät · nichts wird hochgeladen.</p>`;
}

const ANSICHTEN = { start: ansichtStart, abend: ansichtAbend, dehnen: ansichtDehnen, tagebuch: ansichtTagebuch, saetze: ansichtSaetze, einstellungen: ansichtEinstellungen };

function ziel() { const h = location.hash.slice(1); return ANSICHTEN[h] ? h : 'start'; }

function zeichnen() {
  const name = ziel();
  app.innerHTML = ANSICHTEN[name]();
  document.body.classList.toggle('vollbild', Boolean(ablauf));
  for (const a of document.querySelectorAll('#leiste a')) a.classList.toggle('aktiv', a.dataset.ziel === name);
}

function wechseln() {
  uhrStoppen(); wacheFrei();
  const name = ziel();
  if (name === 'abend' && z.saetze.length) {
    const s = L.abendUeberblick(z, heute()).heute;   // nach „erledigt“: derselbe Satz noch einmal
    const sinne = L.sinneFuer(s.richtung);
    ablauf = { art: 'abend', schritt: 'intro', satz: s, sinne, dauer: z.abend.dauerMin, i: 0, zaehler: 0 };
    ablauf.sekunden = L.zeitAufteilung(ablauf.dauer, sinne);
  } else if (name === 'dehnen') {
    ablauf = { art: 'dehnen', schritt: 'intro', uebungen: L.uebungenFuer(z), i: 0 };
  } else ablauf = null;
  zeichnen();
  window.scrollTo(0, 0);
}

// ---------- Aktionen ----------
const AKTIONEN = {
  'abend-satz'() { tonBereit(); wachHalten(); ablauf.schritt = 'satz'; zeichnen(); },
  'abend-sinn'() { ablauf.schritt = 'sinn'; ablauf.i = 0; ablauf.zaehler = 0; zeichnen(); uhrStarten(ablauf.sekunden[0]); },
  'abend-weiter'() {
    if (ablauf.i < ablauf.sinne.length - 1) {
      ablauf.i++; ablauf.zaehler = 0; zeichnen(); uhrStarten(ablauf.sekunden[ablauf.i]);
    } else { uhrStoppen(); ablauf.schritt = 'tagebuch'; zeichnen(); app.querySelector('#erfolg')?.focus(); }
  },
  'abend-fertig'(b) {
    const text = b.dataset.ohne ? '' : (app.querySelector('#erfolg')?.value || '');
    const u = L.abendUeberblick(z, heute());
    if (u.erledigt) {   // Wiederholung am selben Tag: nur Tagebuch
      if (text.trim()) speichern({ ...z, tagebuch: [...z.tagebuch, { datum: heute(), nr: ablauf.satz.nr, richtung: ablauf.satz.richtung, text: text.trim() }] });
    } else speichern(L.abendAbschliessen(z, heute(), text));
    wacheFrei(); ablauf.schritt = 'fertig'; zeichnen();
  },
  zaehlen() {
    if (ablauf?.art === 'dehnen' && ablauf.schritt === 'uebung' && !ablauf.laeuft) { AKTIONEN['dehnen-start'](); return; }
    if (ablauf?.art !== 'abend' || ablauf.schritt !== 'sinn') return;
    ablauf.zaehler++;
    const s = ablauf.sinne[ablauf.i];
    const el = app.querySelector('.ring .zaehler');
    if (el) el.textContent = `${ablauf.zaehler} / ${s.ziel}${ablauf.zaehler >= s.ziel ? ' ✓' : ' · tippen zählt'}`;
  },
  pause() { uhrPause(); },
  'dehnen-los'() {
    if (!z.dehnen.hinweisGesehen) speichern({ ...z, dehnen: { ...z.dehnen, hinweisGesehen: true } });
    tonBereit(); wachHalten(); ablauf.schritt = 'uebung'; ablauf.i = 0; ablauf.laeuft = false; zeichnen(); },
  'dehnen-start'() {
    tonBereit(); wachHalten();
    const a = ablauf; const i = a.i; const u = a.uebungen[i];
    a.laeuft = true; zeichnen();
    const halb = u.seiten ? () => {
      const el = app.querySelector('.ring .zaehler'); if (el) el.textContent = 'Seite wechseln ↔';
    } : null;
    // Nach dem Gong kurz das ✓ zeigen, dann die nächste Übung zum Lesen (Zeit steht).
    const ende = () => setTimeout(() => {
      if (ablauf === a && a.schritt === 'uebung' && a.i === i && i < a.uebungen.length - 1) AKTIONEN['dehnen-weiter']();
    }, 1500);
    uhrStarten(L.UEBUNG_SEKUNDEN, ende, halb);
  },
  'dehnen-weiter'() {
    if (ablauf.i < ablauf.uebungen.length - 1) { uhrStoppen(); ablauf.i++; ablauf.laeuft = false; zeichnen(); }
    else { uhrStoppen(); wacheFrei(); speichern(L.dehnenErledigen(z)); ablauf.schritt = 'fertig'; zeichnen(); }
  },
  'dehnen-spaeter'() {
    clearTimeout(spaeterId);
    spaeterId = setTimeout(spaeterErinnern, SPAETER_MIN * 60000);
    hinweis(`Ok. Ich melde mich in ${SPAETER_MIN} Minuten – solange die App offen bleibt. Sonst bei der nächsten Erinnerung.`, 6000);
    location.hash = '#start';
  },
  'saetze-speichern'() { saetzeAusFeldern(); hinweis('Gespeichert.'); zeichnen(); },
  erfuellt(b) {
    const felder = [...app.querySelectorAll('textarea[data-satz]')];
    const feld = Number(b.dataset.i);
    if (!felder[feld]?.value.trim()) return;
    const i = felder.slice(0, feld).filter((t) => t.value.trim()).length;   // Position nach dem Speichern (leere Felder fallen weg)
    saetzeAusFeldern();
    const neu = prompt(`Satz Nr. ${i + 1} ist erfüllt – stark!\n\nNeuer Satz für diese Stelle (leer lassen = Stelle frei machen):`, '');
    if (neu === null) return;
    speichern(L.satzErfuellen(z, i, neu, heute()));
    hinweis('Ins Archiv „Erfüllt“ verschoben.');
    zeichnen();
  },
  sicherung: sicherungSpeichern,
  'push-ein': () => pushEinschalten(false),
  'push-neu': () => pushEinschalten(true),
  async 'abo-kopieren'() {
    try { await navigator.clipboard.writeText(aboText); hinweis('Kopiert.'); }
    catch { hinweis('Kopieren ging nicht – Text antippen und markieren.'); }
  },
  async 'abo-teilen'() {
    try { await navigator.share({ text: aboText }); } catch { /* abgebrochen */ }
  },
  async probe(b) {
    const reg = await navigator.serviceWorker.ready;
    const m = T.mitteilung(b.dataset.typ, L.swZustand(z), new Date());
    await reg.showNotification(m.title, { body: m.body, tag: 'probe', icon: 'icons/icon-192.png', data: { url: m.url } });
  },
};

const EINGABEN = {
  dauer(el) { ablauf.dauer = Number(el.value); ablauf.sekunden = L.zeitAufteilung(ablauf.dauer, ablauf.sinne); app.querySelector('#dauer-text').textContent = `${ablauf.dauer} min`; app.querySelector('h1').textContent = `Nimm dir ${ablauf.dauer} Minuten.`; },
  'std-dauer'(el) { speichern({ ...z, abend: { ...z.abend, dauerMin: Number(el.value) } }); app.querySelector('#std-dauer-text').textContent = `${el.value} min`; },
  zweiter(el) { speichern({ ...z, abend: { ...z.abend, zweiterAbend: el.checked, runde: 0 } }); },
  ton(el) { speichern({ ...z, abend: { ...z.abend, ton: el.checked } }); },
  beginn(el) { if (/^\d\d:\d\d$/.test(el.value)) speichern({ ...z, dehnen: { ...z.dehnen, arbeitsbeginn: el.value } }); },
  async wiederherstellen(el) {
    const datei = el.files?.[0]; if (!datei) return;
    try {
      const neu = L.sicherungLesen(await datei.text());
      if (!confirm(`Sicherung mit ${neu.saetze.length} Sätzen und ${neu.tagebuch.length} Tagebucheinträgen laden?\nDer jetzige Stand auf diesem Gerät wird ersetzt.`)) return;
      speichern(neu); hinweis('Wiederhergestellt.'); zeichnen();
    } catch (e) { hinweis(e.message, 5000); }
    el.value = '';
  },
};

function saetzeAusFeldern() {
  const texte = [...app.querySelectorAll('textarea[data-satz]')].map((t) => t.value);
  speichern(L.saetzeSetzen(z, texte, heute()));
}

async function sicherungSpeichern() {
  const text = JSON.stringify(L.sicherungErstellen(z), null, 2);
  const name = `coach-sicherung-${heute()}.json`;
  const datei = new File([text], name, { type: 'application/json' });
  try {
    if ((istIOS || /Android/.test(navigator.userAgent)) && navigator.canShare?.({ files: [datei] })) {
      await navigator.share({ files: [datei], title: 'Coach-Sicherung' });
    } else {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(datei); a.download = name;
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    }
    speichern({ ...z, letzteSicherung: new Date().toISOString() });
    hinweis('Sicherung erstellt.'); zeichnen();
  } catch (e) { if (e.name !== 'AbortError') hinweis('Sicherung fehlgeschlagen: ' + e.message, 5000); }
}

function schluesselBytes(b64) {
  const s = atob(b64.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (b64.length % 4)) % 4));
  return Uint8Array.from(s, (c) => c.charCodeAt(0));
}

async function pushEinschalten(neu) {
  try {
    const erlaubnis = await Notification.requestPermission();   // zuerst – iOS verlangt die direkte Folge des Tippens
    if (erlaubnis !== 'granted') { hinweis('Mitteilungen nicht erlaubt.'); zeichnen(); return; }
    const reg = await navigator.serviceWorker.ready;
    let abo = await reg.pushManager.getSubscription();
    if (abo && neu) { await abo.unsubscribe(); abo = null; }
    abo ??= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: schluesselBytes(VAPID_PUBLIC_KEY) });
    aboText = JSON.stringify(abo);
    spiegeln();
    zeichnen();
  } catch (e) { hinweis('Einschalten fehlgeschlagen: ' + e.message, 6000); }
}

async function spaeterErinnern() {
  const m = T.mitteilung('dehnen', L.swZustand(z), new Date());
  try {
    if ('Notification' in window && Notification.permission === 'granted') {
      const reg = await navigator.serviceWorker.ready;
      await reg.showNotification(m.title, { body: m.body, tag: 'dehnen', icon: 'icons/icon-192.png', data: { url: m.url } });
      return;
    }
  } catch { /* weiter mit Hinweis */ }
  hinweis(`${m.title}: ${m.body}`, 10000);
}

// ---------- Start ----------
app.addEventListener('click', (e) => {
  const b = e.target.closest('[data-aktion]');
  if (b && AKTIONEN[b.dataset.aktion]) { e.preventDefault(); AKTIONEN[b.dataset.aktion](b, e); }
});
app.addEventListener('input', (e) => { const f = EINGABEN[e.target.dataset?.eingabe]; if (f && e.target.type !== 'file' && e.target.type !== 'checkbox') f(e.target); });
app.addEventListener('change', (e) => { const f = EINGABEN[e.target.dataset?.eingabe]; if (f && (e.target.type === 'file' || e.target.type === 'checkbox')) f(e.target); });
window.addEventListener('hashchange', wechseln);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  spiegeln();
  if (uhr && !uhr.fertig) wachHalten();
  if (!ablauf) zeichnen();   // Tageswechsel, neue Zählerstände
});

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => { /* z. B. file:// */ });
  navigator.serviceWorker.addEventListener('message', (e) => { if (e.data?.ziel) location.hash = '#' + e.data.ziel; });
  navigator.serviceWorker.ready.then(async (reg) => {
    const abo = await reg.pushManager?.getSubscription();
    if (abo) aboText = JSON.stringify(abo);
  }).catch(() => {});
}
navigator.storage?.persist?.().catch(() => {});

fetch('erinnerungen.json').then((r) => r.json()).then((k) => {
  zeiten = {
    dehnen: k.erinnerungen.filter((e) => e.typ === 'dehnen').map((e) => e.zeit).sort(),
    abend: k.erinnerungen.find((e) => e.typ === 'abend')?.zeit || '–',
  };
  if (!ablauf) zeichnen();
}).catch(() => {});

spiegeln();
wechseln();
