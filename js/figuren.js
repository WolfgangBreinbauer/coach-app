// Selbst gezeichnete Strichfiguren je Übung (SVG, Animation nur über CSS-transform → läuft auch in Safari).
// Eine Figur hat Gelenke; eine Pose sind Winkel in Grad (0 = Glied hängt senkrecht nach unten,
// positiv = im Uhrzeigersinn). Die Animation läuft langsam von Pose A nach B und zurück.
// Ansicht „vorn“: Figur von vorn. Ansicht „seite“: Figur schaut nach rechts.

const BODEN = 112;
const HUEFTE = { x: 60, y: 70 };
const HALS = { x: 60, y: 44 };
const KOPF = { x: 60, y: 34, r: 8 };
const OA = 15, UA = 14, OS = 21, US = 21;   // Ober-/Unterarm, Ober-/Unterschenkel
const DAUER = 4;                            // Sekunden je Richtung

// Pose-Werte: dy/dx (Verschiebung ganze Figur), lean (Kippen der ganzen Figur um die Füße),
// torso, kopf, sh (Schultern heben, px), twist (Drehung als Stauchung 0..1),
// oaL/uaL/hdL/hsL (Oberarm/Unterarm/Hand-Winkel/Hand-Größe links) – ebenso rechts (R),
// osL/usL/osR/usR (Oberschenkel/Unterschenkel).
const NULL = { dy: 0, dx: 0, lean: 0, torso: 0, kopf: 0, sh: 0, twist: 1,
  oaL: 0, uaL: 0, hdL: 0, hsL: 1, oaR: 0, uaR: 0, hdR: 0, hsR: 1, osL: 0, usL: 0, osR: 0, usR: 0 };

// Requisiten (statisch)
const WAND_R = '<line class="ding" x1="98" y1="22" x2="98" y2="112"/>';
const WAND_L = '<line class="ding" x1="24" y1="22" x2="24" y2="112"/>';
const STUHL_L = '<path class="ding" d="M22 112V86h20v26M22 86V58"/>';
const STUHL_R = '<path class="ding" d="M98 112V86H78v26M98 86V58"/>';
const TISCH_R = '<path class="ding" d="M80 72h32M108 72v40"/>';

export const FIGUREN = {
  nacken: { ansicht: 'vorn', a: { kopf: -22 }, b: { kopf: 22 } },
  kinn: { ansicht: 'seite', a: { kopf: -5 }, b: { kopf: 32 } },
  schulterheben: { ansicht: 'vorn', a: { sh: 0 }, b: { sh: -6 } },
  schultern: { ansicht: 'seite', a: { sh: 0, oaL: -10, oaR: -10 }, b: { sh: -5, oaL: 18, oaR: 18 } },
  brust: { ansicht: 'seite', a: { oaL: 10, oaR: 10, kopf: 0 }, b: { oaL: 45, oaR: 45, torso: -8, kopf: -10 } },
  brustwand: { ansicht: 'seite', ding: WAND_L, a: { oaL: 88, oaR: 0, torso: 0 }, b: { oaL: 95, oaR: 0, torso: 10, kopf: 8 } },
  handgelenk: { ansicht: 'seite', a: { oaL: -85, oaR: -85, hdL: 0, hdR: 0 }, b: { oaL: -85, oaR: -85, hdL: -70, hdR: -70 } },
  faeuste: { ansicht: 'vorn', a: { oaL: 85, oaR: -85, hsL: 0.5, hsR: 0.5 }, b: { oaL: 85, oaR: -85, hsL: 1.7, hsR: 1.7 } },
  augen: { ansicht: 'gesicht' },
  seite: { ansicht: 'vorn', a: { torso: -3, oaR: 170, uaR: 0 }, b: { torso: -16, oaR: 165, uaR: -15, kopf: -6 } },
  drehen: { ansicht: 'vorn', a: { oaL: -40, uaL: -90, oaR: 40, uaR: 90, twist: 1 }, b: { oaL: -40, uaL: -90, oaR: 40, uaR: 90, twist: 0.5 } },
  ruecken: { ansicht: 'seite', a: { torso: 35, kopf: -25, oaL: -55, oaR: -55 }, b: { torso: 45, kopf: 35, oaL: -65, oaR: -65 } },
  strecken: { ansicht: 'vorn', a: { oaL: 25, oaR: -25 }, b: { oaL: 175, oaR: -175, dy: -3 } },
  tisch: { ansicht: 'seite', ding: TISCH_R, a: { torso: 50, oaL: 225, oaR: 225, dx: -16 }, b: { torso: 80, oaL: 205, oaR: 205, dx: -22 } },
  wandstuetz: { ansicht: 'seite', ding: WAND_R, a: { lean: 22, oaL: -92, oaR: -92 }, b: { lean: 30, oaL: -50, uaL: -70, oaR: -50, uaR: -70 } },
  huefte: { ansicht: 'seite', a: { dy: 2, osL: -25, usL: 25, osR: 25, usR: -25 }, b: { dy: 5, osL: -40, usL: 40, osR: 40, usR: -40, torso: -4 } },
  kniebeuge: { ansicht: 'seite', ding: STUHL_L, a: { oaL: -20, oaR: -20 },
    b: { dx: -9, dy: 16.6, osL: -70, usL: 100, osR: -70, usR: 100, torso: 30, oaL: -80, oaR: -80 } },
  waden: { ansicht: 'seite', ding: WAND_R, a: { lean: 10, oaL: -95, oaR: -95, osR: 22, usR: 0 }, b: { lean: 18, oaL: -95, oaR: -95, osR: 30, usR: 0 } },
  wadenheben: { ansicht: 'seite', ding: STUHL_L, a: { oaL: 40, oaR: 40, dy: 0 }, b: { oaL: 38, oaR: 38, dy: -5 } },
  oberschenkel: { ansicht: 'seite', ding: WAND_R, a: { oaL: -90, oaR: 15, usR: 90 }, b: { oaL: -90, oaR: 30, usR: 150 } },
  einbein: { ansicht: 'seite', a: { osR: -60, usR: 60, oaL: -20, oaR: 20, torso: -2 }, b: { osR: -85, usR: 85, oaL: -25, oaR: 25, torso: 3 } },
  beinpendel: { ansicht: 'seite', ding: STUHL_R, a: { osL: -35, usL: 10, oaR: -60 }, b: { osL: 28, usL: 0, oaR: -60 } },
  hueftkreisen: { ansicht: 'vorn', a: { dx: -4, torso: 4, oaL: 40, uaL: -100, oaR: -40, uaR: 100 },
    b: { dx: 4, torso: -4, oaL: 40, uaL: -100, oaR: -40, uaR: 100 } },
};

// --- Zeichnen ---
const rot = (j, w) => `translate(${j.x}px,${j.y}px) rotate(${w}deg) translate(${-j.x}px,${-j.y}px)`;
const skal = (j, s) => `translate(${j.x}px,${j.y}px) scale(${s}) translate(${-j.x}px,${-j.y}px)`;
const skalX = (j, s) => `translate(${j.x}px,${j.y}px) scaleX(${s}) translate(${-j.x}px,${-j.y}px)`;

function gelenke(ansicht) {
  const vorn = ansicht === 'vorn';
  return {
    schulterL: { x: vorn ? 52 : 60, y: 46 }, schulterR: { x: vorn ? 68 : 60, y: 46 },
    hueftL: { x: vorn ? 56 : 60, y: 70 }, hueftR: { x: vorn ? 64 : 60, y: 70 },
  };
}

// Jedes bewegliche Teil: Name, Funktion Pose → transform
function teile(g) {
  const ell = (s) => ({ x: g[`schulter${s}`].x, y: g[`schulter${s}`].y + OA });
  const hand = (s) => ({ x: g[`schulter${s}`].x, y: g[`schulter${s}`].y + OA + UA });
  const knie = (s) => ({ x: g[`hueft${s}`].x, y: g[`hueft${s}`].y + OS });
  const fuss = { x: 60, y: BODEN };
  return {
    ganz: (p) => `translate(${p.dx}px,${p.dy}px) ${rot(fuss, p.lean)}`,
    torso: (p) => rot(HUEFTE, p.torso),
    oben: (p) => skalX(HALS, p.twist),
    kopf: (p) => rot(HALS, p.kopf),
    schL: (p) => `translate(0px,${p.sh}px)`, schR: (p) => `translate(0px,${p.sh}px)`,
    oaL: (p) => rot(g.schulterL, p.oaL), oaR: (p) => rot(g.schulterR, p.oaR),
    uaL: (p) => rot(ell('L'), p.uaL), uaR: (p) => rot(ell('R'), p.uaR),
    hdL: (p) => `${rot(hand('L'), p.hdL)} ${skal(hand('L'), p.hsL)}`, hdR: (p) => `${rot(hand('R'), p.hdR)} ${skal(hand('R'), p.hsR)}`,
    osL: (p) => rot(g.hueftL, p.osL), osR: (p) => rot(g.hueftR, p.osR),
    usL: (p) => rot(knie('L'), p.usL), usR: (p) => rot(knie('R'), p.usR),
  };
}

function arm(g, s, k) {
  const j = g[`schulter${s}`];
  return `<g class="${k}-sch${s}"><g class="${k}-oa${s}"><line x1="${j.x}" y1="${j.y}" x2="${j.x}" y2="${j.y + OA}"/>
    <g class="${k}-ua${s}"><line x1="${j.x}" y1="${j.y + OA}" x2="${j.x}" y2="${j.y + OA + UA}"/>
    <g class="${k}-hd${s}"><line class="hand" x1="${j.x}" y1="${j.y + OA + UA}" x2="${j.x}" y2="${j.y + OA + UA + 5}"/></g></g></g></g>`;
}
function bein(g, s, k, seite) {
  const j = g[`hueft${s}`];
  const fuss = seite ? `<line x1="${j.x}" y1="${j.y + OS + US}" x2="${j.x + 6}" y2="${j.y + OS + US}"/>` : '';
  return `<g class="${k}-os${s}"><line x1="${j.x}" y1="${j.y}" x2="${j.x}" y2="${j.y + OS}"/>
    <g class="${k}-us${s}"><line x1="${j.x}" y1="${j.y + OS}" x2="${j.x}" y2="${j.y + OS + US}"/>${fuss}</g></g>`;
}

function gesicht() {
  return `<svg class="figur" viewBox="0 0 120 120" role="img" aria-label="Augen bewegen">
    <style>@keyframes aug-blick{0%,100%{transform:translateX(-5px)}45%,55%{transform:translateX(5px)}}
    .aug-p{animation:aug-blick ${DAUER * 2}s ease-in-out infinite}
    @media (prefers-reduced-motion: reduce){.aug-p{animation:none}}</style>
    <circle cx="60" cy="60" r="38"/><path d="M40 80q20 12 40 0"/>
    <ellipse cx="45" cy="52" rx="10" ry="7"/><ellipse cx="75" cy="52" rx="10" ry="7"/>
    <g class="aug-p"><circle class="voll" cx="45" cy="52" r="3.2"/><circle class="voll" cx="75" cy="52" r="3.2"/></g></svg>`;
}

// SVG-Text für eine Übung (mit eigenen Keyframes, Klassen je Übung).
export function figurSVG(key) {
  const f = FIGUREN[key];
  if (!f) return '';
  if (f.ansicht === 'gesicht') return gesicht();
  const k = `fg-${key}`;
  const g = gelenke(f.ansicht);
  const seite = f.ansicht === 'seite';
  const a = { ...NULL, ...f.a }; const b = { ...NULL, ...f.b };
  const t = teile(g);
  const css = [];
  for (const [name, fn] of Object.entries(t)) {
    const va = fn(a); const vb = fn(b);
    if (va === vb) { if (va !== fn(NULL)) css.push(`.${k}-${name}{transform:${va}}`); continue; }
    css.push(`@keyframes ${k}-${name}{from{transform:${va}}to{transform:${vb}}}`,
      `.${k}-${name}{transform:${vb};animation:${k}-${name} ${DAUER}s ease-in-out infinite alternate}`);
  }
  const nase = seite ? `<line x1="${KOPF.x + KOPF.r}" y1="${KOPF.y}" x2="${KOPF.x + KOPF.r + 3}" y2="${KOPF.y + 2}"/>` : '';
  const svg = `<svg class="figur" viewBox="0 0 120 120" role="img" aria-label="Bewegung der Übung">
    <style>${css.join('')}@media (prefers-reduced-motion: reduce){[class^="${k}-"]{animation:none!important}}</style>
    <line class="boden" x1="10" y1="${BODEN + 1}" x2="110" y2="${BODEN + 1}"/>${f.ding || ''}
    <g class="${k}-ganz">
      ${bein(g, 'R', k, seite)}${bein(g, 'L', k, seite)}
      <g class="${k}-torso">
        <line x1="${HUEFTE.x}" y1="${HUEFTE.y}" x2="${HALS.x}" y2="${HALS.y}"/>
        <g class="${k}-kopf"><line x1="${HALS.x}" y1="${HALS.y}" x2="${HALS.x}" y2="${KOPF.y + KOPF.r}"/><circle cx="${KOPF.x}" cy="${KOPF.y}" r="${KOPF.r}"/>${nase}</g>
        <g class="${k}-oben">${arm(g, 'R', k)}${arm(g, 'L', k)}</g>
      </g>
    </g></svg>`;
  return svg.replace(/\n\s*/g, '');
}
