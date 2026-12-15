// Selbst gezeichnete Übungsbilder (SVG, statisch, offline). Stil wie ein Übungsblatt:
// gefüllte Figur mit Kontur, Starthaltung blass, Endhaltung kräftig, gebogener Pfeil für die Bewegung.
// Eine Haltung sind Gelenkwinkel in Grad (0 = Glied hängt senkrecht, positiv = im Uhrzeigersinn).
// Ansicht „vorn“: Figur von vorn. Ansicht „seite“: Figur schaut nach rechts.

const BODEN = 112;
const HUEFTE = { x: 60, y: 70 };
const HALS = { x: 60, y: 44 };
const KOPF = { x: 60, y: 33, r: 8.5 };
const OA = 15, UA = 14, OS = 21, US = 21;   // Ober-/Unterarm, Ober-/Unterschenkel
const DICKE = { arm: 6, bein: 7.5, hals: 5 };

// Haltung: dx/dy (ganze Figur), lean (Kippen um die Füße), torso, rund (Rücken rund 0..1), kopf,
// sh (Schultern heben, px), twist (Drehung als Stauchung 0..1), oa/ua/hd/hs je Seite L/R (Arm),
// os/us/fu je Seite (Bein, fu = Fuß kippen).
const NULL = { dx: 0, dy: 0, lean: 0, torso: 0, rund: 0, kopf: 0, sh: 0, twist: 1,
  oaL: 0, uaL: 0, hdL: 0, hsL: 1, oaR: 0, uaR: 0, hdR: 0, hsR: 1, osL: 0, usL: 0, fuL: 0, osR: 0, usR: 0, fuR: 0 };

const SITZEN = { dy: 21, osL: -90, usL: 90, osR: -90, usR: 90 };   // auf dem Stuhl sitzen

// Requisiten (gefüllt, hinter der Figur)
const WAND_R = '<rect class="ding" x="100" y="18" width="5" height="95"/>';
const WAND_L = '<rect class="ding" x="15" y="18" width="5" height="95"/>';
const stuhl = (x, r) => {                       // Stuhl von der Seite, Lehne links (r = false) oder rechts
  const l = r ? x + 22 : x;
  return `<path class="ding" d="M${x} 88h24v4H${x}zM${l} 50h3v42h-3zM${x + 2} 92h3v20h-3zM${x + 19} 92h3v20h-3z"/>`;
};
const TISCH_R = '<path class="ding" d="M78 70h36v4H78zM106 74h4v38h-4z"/>';
const SITZ = '<path class="ding" d="M40 94h26v4H40zM40 62h3v36h-3zM42 98h3v14h-3zM61 98h3v14h-3z"/>';

// Pfeile: {p, um, plus} = Bogen um ein Gelenk · {p, bogen, v} = gebogener Pfeil von p(Start) nach p(Ende)
// · {kreis:[x,y,rx,ry,von,bis]} = Ellipsenbogen · doppelt = Spitze an beiden Enden
export const FIGUREN = {
  nacken: { ansicht: 'vorn', a: {}, b: { kopf: 36 }, pfeile: [{ p: 'kopfO', um: 'hals', plus: 5 }], text: 'je Seite' },
  kinn: { ansicht: 'seite', a: {}, b: { kopf: 48 }, pfeile: [{ p: 'nase', um: 'hals', plus: 4 }] },
  schulterheben: { ansicht: 'vorn', a: {}, b: { sh: -6 },
    pfeile: [{ p: 'schulterL', bogen: 0, v: [-9, 0], min: 13 }, { p: 'schulterR', bogen: 0, v: [9, 0], min: 13 }] },
  schultern: { ansicht: 'seite', a: {}, b: { sh: -4 },
    pfeile: [{ kreis: [60, 46, 10, 10, 15, -285] }], text: 'nach hinten' },
  brust: { ansicht: 'seite', a: { oaL: 12, oaR: 12 }, b: { oaL: 48, oaR: 48, torso: -8, kopf: -10 },
    pfeile: [{ p: 'handL', um: 'schulterL', plus: 5 }] },
  brustwand: { ansicht: 'seite', ding: WAND_L, a: { dx: -5, oaL: 92, oaR: 0 }, b: { dx: -9, oaL: 90, oaR: 0, torso: 12, kopf: 6 },
    pfeile: [{ p: 'kopfO', um: 'huefte', plus: 5 }], text: 'je Seite' },
  handgelenk: { ansicht: 'seite', a: { oaL: -88, oaR: -88 }, b: { oaL: -88, oaR: -88, hdL: -75, hdR: -75 },
    pfeile: [{ p: 'fingerL', um: 'handL', plus: 4 }], text: 'je Seite' },
  faeuste: { ansicht: 'vorn', a: { oaL: 88, oaR: -88, hsL: 0.6, hsR: 0.6 }, b: { oaL: 88, oaR: -88, hsL: 1.8, hsR: 1.8 },
    text: 'Faust – auf' },
  augen: { ansicht: 'gesicht' },
  seite: { ansicht: 'vorn', a: { oaR: 172 }, b: { torso: -17, oaR: 165, uaR: -18, kopf: -6 },
    pfeile: [{ p: 'handR', um: 'huefte', plus: 4 }], text: 'je Seite' },
  drehen: { ansicht: 'vorn', a: { oaL: -40, uaL: -95, oaR: 40, uaR: 95 }, b: { oaL: -40, uaL: -95, oaR: 40, uaR: 95, twist: 0.55, kopf: 0 },
    pfeile: [{ kreis: [60, 58, 26, 7, 20, 160], doppelt: true }], text: 'links – rechts' },
  ruecken: { ansicht: 'seite', ding: SITZ, sitzen: true, a: { torso: 12, oaL: -38, uaL: -30, oaR: -38, uaR: -30 },
    b: { torso: 34, rund: 1, kopf: 45, oaL: -20, uaL: -45, oaR: -20, uaR: -45 }, pfeile: [{ p: 'kopfO', um: 'huefte', plus: 5 }] },
  strecken: { ansicht: 'vorn', a: { oaL: 20, oaR: -20 }, b: { oaL: 172, oaR: -172, dy: -3, fuL: 1, fuR: 1 },
    pfeile: [{ p: 'handL', um: 'schulterL', plus: 5 }, { p: 'handR', um: 'schulterR', plus: 5 }] },
  tisch: { ansicht: 'seite', ding: TISCH_R, a: { torso: 50, oaL: 225, oaR: 225, dx: -16 }, b: { torso: 80, oaL: 205, oaR: 205, dx: -22 },
    pfeile: [{ p: 'kopfO', um: 'huefte', plus: 6 }] },
  wandstuetz: { ansicht: 'seite', ding: WAND_R, a: { dx: -18, lean: 22, oaL: -92, oaR: -92 }, b: { dx: -18, lean: 31, oaL: -50, uaL: -70, oaR: -50, uaR: -70 },
    pfeile: [{ p: 'kopfO', v: [0, -9], min: 16, doppelt: true }], text: 'beugen – strecken' },
  huefte: { ansicht: 'seite', a: { dy: 5, osL: -40, usL: 40, osR: 38, fuR: 30 }, b: { dy: 9, dx: 2, osL: -50, usL: 50, osR: 45, fuR: 38, torso: -4 },
    pfeile: [{ p: 'huefte', bogen: 3, v: [10, 0], min: 13 }], text: 'je Seite' },
  kniebeuge: { ansicht: 'seite', ding: stuhl(26, false), a: { oaL: -20, oaR: -20 },
    b: { dx: -9, dy: 16.6, osL: -70, usL: 100, osR: -70, usR: 100, torso: 30, oaL: -80, oaR: -80 },
    pfeile: [{ p: 'huefte', bogen: 7, v: [-11, 0], doppelt: true }] },
  waden: { ansicht: 'seite', ding: WAND_R, a: { dx: -12, lean: 10, oaL: -95, oaR: -95, osR: 22 }, b: { dx: -14, lean: 18, oaL: -95, oaR: -95, osR: 30, fuR: 8 },
    pfeile: [{ p: 'huefte', bogen: -3, v: [2, -8], min: 14 }], text: 'je Seite' },
  wadenheben: { ansicht: 'seite', ding: stuhl(88, false), a: { oaL: -82, oaR: -82 }, b: { oaL: -80, oaR: -80, dy: -6, fuL: 38, fuR: 38 },
    pfeile: [{ p: 'ferseL', bogen: 0, v: [-6, -3], min: 12, doppelt: true }], text: 'hoch – runter' },
  oberschenkel: { ansicht: 'seite', ding: WAND_R, a: { oaL: -88, oaR: -88, usL: 70 }, b: { oaL: -88, oaR: -88, osL: 6, usL: 150 },
    pfeile: [{ p: 'fussL', um: 'knieL', plus: 5 }], text: 'je Seite' },
  einbein: { ansicht: 'seite', a: { oaL: 15, oaR: -15 }, b: { osL: -85, usL: 85, oaL: 25, oaR: -25 },
    pfeile: [{ p: 'knieL', um: 'hueftL', plus: 5 }], text: 'je Seite' },
  beinpendel: { ansicht: 'seite', ding: stuhl(88, false), a: { osL: -32, usL: 8, oaR: -82, oaL: -82 }, b: { osL: 30, oaR: -82, oaL: -82 },
    pfeile: [{ p: 'fussL', um: 'hueftL', plus: 2, doppelt: true }], text: 'je Seite' },
  hueftkreisen: { ansicht: 'vorn', a: { dx: -4, torso: 4, oaL: 40, uaL: -100, oaR: -40, uaR: 100 }, b: { dx: 3, torso: -3, oaL: 40, uaL: -100, oaR: -40, uaR: 100 },
    pfeile: [{ kreis: [60, 73, 22, 6, 200, 520] }], text: 'beide Richtungen' },
};

// --- Geometrie ---
const P = (x, y) => ({ x, y });
const rad = (w) => w * Math.PI / 180;
const dir = (w) => P(-Math.sin(rad(w)), Math.cos(rad(w)));            // Richtung eines Glieds
const plus = (a, b, l = 1) => P(a.x + b.x * l, a.y + b.y * l);
const dreh = (q, c, w) => {
  const s = Math.sin(rad(w)), k = Math.cos(rad(w)), x = q.x - c.x, y = q.y - c.y;
  return P(c.x + x * k - y * s, c.y + x * s + y * k);
};
const r1 = (v) => Math.round(v * 10) / 10;
const pt = (q) => `${r1(q.x)} ${r1(q.y)}`;

// Haltung → Punkte und Formen
function koerper(f, p) {
  const vorn = f.ansicht === 'vorn';
  const fussM = P(60, BODEN);
  const ganz = (q) => { const r = dreh(q, fussM, p.lean); return P(r.x + p.dx, r.y + p.dy); };
  const rumpf = (q) => ganz(dreh(q, HUEFTE, p.torso));
  const oben = (q) => rumpf(P(HALS.x + (q.x - HALS.x) * p.twist, q.y));
  const pk = {};
  const formen = { hinten: [], rumpf: [], vorn: [] };

  // Beine
  for (const s of ['L', 'R']) {
    const H = P(vorn ? (s === 'L' ? 55.5 : 64.5) : 60, HUEFTE.y);
    const K = plus(H, dir(p[`os${s}`]), OS);
    const F = plus(K, dir(p[`os${s}`] + p[`us${s}`]), US);
    const zw = vorn ? (s === 'L' ? 90 : -90) : -90 + p[`fu${s}`];
    const Z = plus(F, dir(zw), vorn ? 4 : 7);
    const fe = plus(F, dir(zw), vorn ? 0 : -1.5);
    pk[`hueft${s}`] = ganz(H); pk[`knie${s}`] = ganz(K); pk[`fuss${s}`] = ganz(F); pk[`zeh${s}`] = ganz(Z); pk[`ferse${s}`] = ganz(fe);
    const d = `M${pt(ganz(H))}L${pt(ganz(K))}L${pt(ganz(F))}L${pt(ganz(Z))}`;
    (vorn || s === 'L' ? formen.rumpf : formen.hinten).push({ d, w: DICKE.bein });
  }
  // Rumpf (vorn: Trapez; seite: Tiefe mit rundem Rücken)
  const rt = vorn
    ? [P(50, 45 + p.sh), P(70, 45 + p.sh), P(65, 72), P(55, 72)].map((q) => (q.y < 60 ? oben(q) : rumpf(q)))
    : null;
  let rumpfD;
  if (vorn) rumpfD = `M${rt.map(pt).join('L')}Z`;
  else {
    const vO = rumpf(P(64.5, 46)), vU = rumpf(P(65.5, 72)), hU = rumpf(P(54.5, 72)), hO = rumpf(P(55.5, 46));
    const mitte = rumpf(P(54.5 - 8 * p.rund, 58));
    rumpfD = `M${pt(vO)}L${pt(vU)}L${pt(hU)}Q${pt(mitte)} ${pt(hO)}Z`;
  }
  formen.rumpf.push({ d: rumpfD, w: 2, voll: true });
  // Kopf und Hals
  const hals = rumpf(P(60, 47 + p.sh * 0.5));
  const kopf = (q) => rumpf(dreh(q, P(HALS.x, HALS.y + p.sh * 0.5), p.kopf));
  const kM = kopf(P(KOPF.x, KOPF.y + p.sh * 0.5));
  pk.hals = hals; pk.nacken = rumpf(P(57, 46)); pk.huefte = ganz(HUEFTE); pk.fussM = fussM;
  pk.kopf = kM; pk.kopfO = kopf(P(KOPF.x, KOPF.y - KOPF.r + p.sh * 0.5));
  pk.nase = kopf(P(KOPF.x + KOPF.r + 2, KOPF.y + 1));
  formen.rumpf.push({ d: `M${pt(hals)}L${pt(kM)}`, w: DICKE.hals });
  formen.rumpf.push(vorn ? { oval: kM, rx: KOPF.r - 0.8, ry: KOPF.r + 1, w: p.kopf + p.torso + p.lean } : { kreis: kM, r: KOPF.r });
  if (!vorn) formen.rumpf.push({ kreis: kopf(P(KOPF.x + KOPF.r - 0.5, KOPF.y + 2)), r: 2.2 });
  // Arme
  for (const s of ['R', 'L']) {
    const S = P(vorn ? (s === 'L' ? 52 : 68) : 60, 47 + p.sh);
    const E = plus(S, dir(p[`oa${s}`]), OA);
    const Hd = plus(E, dir(p[`oa${s}`] + p[`ua${s}`]), UA);
    const wh = p[`oa${s}`] + p[`ua${s}`] + p[`hd${s}`];
    const hs = p[`hs${s}`];
    const Fi = plus(Hd, dir(wh), 6.5);
    pk[`schulter${s}`] = oben(S); pk[`ell${s}`] = oben(E); pk[`hand${s}`] = oben(Hd); pk[`finger${s}`] = oben(Fi);
    const ziel = vorn || s === 'L' ? formen.vorn : formen.hinten;
    const hand = hs > 1.2
      ? [-50, -25, 0, 25, 50].map((a) => `M${pt(oben(plus(Hd, dir(wh), 2)))}L${pt(oben(plus(Hd, dir(wh + a), 3 + 2.6 * hs)))}`).join('')
      : `M${pt(oben(Hd))}L${pt(oben(Fi))}`;
    ziel.push({ d: `M${pt(oben(S))}L${pt(oben(E))}L${pt(oben(Hd))}`, w: DICKE.arm });
    ziel.push(hs > 1.2 ? { d: hand, w: 2.6 } : hs < 0.9 ? { kreis: oben(plus(Hd, dir(wh), 2)), r: 3.6 } : { d: hand, w: 4.6 });
  }
  return { pk, formen };
}

// Form zweimal: erst Kontur (breiter, Randfarbe), dann Füllung
function schicht(liste) {
  const el = (f, rand) => {
    if (f.oval) return `<ellipse cx="${r1(f.oval.x)}" cy="${r1(f.oval.y)}" rx="${r1(f.rx + (rand ? 1.6 : 0))}" ry="${r1(f.ry + (rand ? 1.6 : 0))}" transform="rotate(${r1(f.w)} ${pt(f.oval)})"/>`;
    if (f.kreis) return `<circle cx="${r1(f.kreis.x)}" cy="${r1(f.kreis.y)}" r="${r1(f.r + (rand ? 1.6 : 0))}"/>`;
    const w = f.w + (rand ? 3.2 : 0);
    return `<path d="${f.d}" stroke-width="${r1(w)}"${f.voll ? ' class="voll"' : ''}/>`;
  };
  if (!liste.length) return '';
  return `<g class="rand">${liste.map((f) => el(f, true)).join('')}</g><g class="fuell">${liste.map((f) => el(f, false)).join('')}</g>`;
}
function haltung(f, p, klasse) {
  const { formen } = koerper(f, p);
  return `<g class="${klasse}">${schicht(formen.hinten)}${schicht(formen.rumpf)}${schicht(formen.vorn)}</g>`;
}

// Pfeile als abgetastete Linie mit Spitze(n)
function spitze(a, b) {                     // Spitze am Punkt b, Richtung a → b
  const l = Math.hypot(b.x - a.x, b.y - a.y) || 1, u = P((b.x - a.x) / l, (b.y - a.y) / l), n = P(-u.y, u.x);
  const t = plus(b, u, 3), s1 = plus(plus(b, u, -2.5), n, 3.4), s2 = plus(plus(b, u, -2.5), n, -3.4);
  return `<path class="spitze" d="M${pt(t)}L${pt(s1)}L${pt(s2)}Z"/>`;
}
function pfeilLinie(punkte, doppelt) {
  const d = `M${punkte.map(pt).join('L')}`;
  const n = punkte.length;
  return `<path class="pfeil" d="${d}"/>${spitze(punkte[n - 2], punkte[n - 1])}${doppelt ? spitze(punkte[1], punkte[0]) : ''}`;
}
function pfeil(pf, A, B) {
  const N = 16, pts = [];
  if (pf.kreis) {
    const [cx, cy, rx, ry, von, bis] = pf.kreis;
    for (let i = 0; i <= N; i++) {
      const w = rad(von + (bis - von) * i / N);
      pts.push(P(cx + rx * Math.cos(w), cy + ry * Math.sin(w)));
    }
    if (pf.gegen) pts.reverse();
    return pfeilLinie(pts, pf.doppelt);
  }
  const v = pf.v ? P(pf.v[0], pf.v[1]) : P(0, 0);
  let s = plus(A.pk[pf.p], v), e = plus(B.pk[pf.p], v);
  if (pf.um) {
    const c = plus(A.pk[pf.um], P(0, 0));
    const wA = Math.atan2(s.y - c.y, s.x - c.x), wB0 = Math.atan2(e.y - c.y, e.x - c.x);
    let dw = wB0 - wA; while (dw > Math.PI) dw -= 2 * Math.PI; while (dw < -Math.PI) dw += 2 * Math.PI;
    const r = (Math.hypot(s.x - c.x, s.y - c.y) + Math.hypot(e.x - c.x, e.y - c.y)) / 2 + (pf.plus || 0);
    const rand = Math.min(0.2, 5 / (r * Math.abs(dw) || 1)) * dw;     // Enden etwas einrücken
    for (let i = 0; i <= N; i++) { const w = wA + rand + (dw - 2 * rand) * i / N; pts.push(P(c.x + r * Math.cos(w), c.y + r * Math.sin(w))); }
    return pfeilLinie(pts, pf.doppelt);
  }
  const l = Math.hypot(e.x - s.x, e.y - s.y), min = pf.min || 0;
  if (l < min) {
    const u = l ? P((e.x - s.x) / l, (e.y - s.y) / l) : P(0, -1), m = P((s.x + e.x) / 2, (s.y + e.y) / 2);
    s = plus(m, u, -min / 2); e = plus(m, u, min / 2);
  }
  const m = P((s.x + e.x) / 2, (s.y + e.y) / 2), ll = Math.hypot(e.x - s.x, e.y - s.y) || 1;
  const k = plus(m, P(-(e.y - s.y) / ll, (e.x - s.x) / ll), pf.bogen || 0);
  for (let i = 0; i <= N; i++) {
    const t = i / N, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), cc = t * t;
    pts.push(P(a * s.x + b * k.x + cc * e.x, a * s.y + b * k.y + cc * e.y));
  }
  return pfeilLinie(pts, pf.doppelt);
}

function gesicht() {
  const auge = (x) => `<ellipse class="sklera" cx="${x}" cy="52" rx="11" ry="7.5"/>`;
  const pupille = (x, k) => `<circle class="${k}" cx="${x}" cy="52" r="4"/>`;
  const sp = [P(42, 72), P(78, 72)];
  return `<svg class="figur" viewBox="6 8 108 108" role="img" aria-label="Übungsbild: Augen bewegen">
    <circle class="kopf" cx="60" cy="58" r="40"/><path class="mund" d="M46 84q14 7 28 0"/>
    ${auge(44)}${auge(76)}<g class="start">${pupille(37, 'pup')}${pupille(69, 'pup')}</g>
    <g class="ende">${pupille(51, 'pup')}${pupille(83, 'pup')}</g>
    ${pfeilLinie([sp[0], P(60, 74.5), sp[1]].flatMap((q, i, a) => (i ? [P((a[i - 1].x + q.x) / 2, (a[i - 1].y + q.y) / 2), q] : [q])), true)}
    <text class="etikett" x="111" y="17">links – rechts</text></svg>`;
}

// SVG-Text für eine Übung: Requisiten · Start (blass) · Ende (kräftig) · Pfeile · Hinweis
export function figurSVG(key) {
  const f = FIGUREN[key];
  if (!f) return '';
  if (f.ansicht === 'gesicht') return gesicht().replace(/\n\s*/g, '');
  const a = { ...NULL, ...(f.sitzen ? SITZEN : {}), ...f.a }, b = { ...NULL, ...(f.sitzen ? SITZEN : {}), ...f.b };
  const A = koerper(f, a), B = koerper(f, b);
  const svg = `<svg class="figur" viewBox="6 8 108 108" role="img" aria-label="Übungsbild: Starthaltung blass, Endhaltung kräftig, Pfeil zeigt die Bewegung${f.text ? `, ${f.text}` : ''}">
    <line class="boden" x1="8" y1="${BODEN + 1.5}" x2="112" y2="${BODEN + 1.5}"/>${f.ding || ''}
    ${haltung(f, a, 'start')}${haltung(f, b, 'ende')}
    ${(f.pfeile || []).map((pf) => pfeil(pf, A, B)).join('')}
    ${f.text ? `<text class="etikett" x="111" y="17">${f.text}</text>` : ''}</svg>`;
  return svg.replace(/\n\s*/g, '');
}
