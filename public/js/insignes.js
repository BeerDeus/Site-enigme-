// Insignes de grade & médailles — Opération 8 mars · Brigade spéciale · dossier 0803.
// SVG faits main : métal en dégradés multiples (pas de filtres lourds), émail, gravures sur textPath.
// Tous les id internes sont suffixés par un uid (paramètre `uid`, sinon généré) : plusieurs SVG
// peuvent cohabiter dans la même page. Le calque `.shine` (reflet) est animé par INSIGNES_CSS.

export const GRADES = [ // index = niveau
  { id: "stagiaire",     name: "Stagiaire",                  min: 0 },
  { id: "gardienne",     name: "Gardienne de la paix",       min: 3 },
  { id: "brigadiere",    name: "Brigadière",                 min: 8 },
  { id: "brigcheffe",    name: "Brigadière-cheffe",          min: 15 },
  { id: "lieutenante",   name: "Lieutenante",                min: 24 },
  { id: "capitaine",     name: "Capitaine",                  min: 34 },
  { id: "commandante",   name: "Commandante",                min: 45 },
  { id: "commissaire",   name: "Commissaire",                min: 56 },
  { id: "divisionnaire", name: "Commissaire divisionnaire",  min: 67 },
];

export const MEDALS = [
  { id: "premiere",     name: "Première affaire",    desc: "Résoudre sa toute première affaire" },
  { id: "premier_coup", name: "Du premier coup",     desc: "5 affaires résolues au 1er essai" },
  { id: "infaillible",  name: "Infaillible",         desc: "20 affaires résolues au 1er essai" },
  { id: "ponctuelle",   name: "Ponctuelle",          desc: "7 jours d'affilée résolus le jour même" },
  { id: "assidue",      name: "Assidue",             desc: "21 jours d'affilée résolus le jour même" },
  { id: "tireuse",      name: "Tireuse d'élite",     desc: "Réflexe moyen sous 250 ms" },
  { id: "elephant",     name: "Mémoire d'éléphant",  desc: "Un casier des preuves sans aucune erreur" },
  { id: "sang_froid",   name: "Sang-froid",          desc: "Gagner avec moins de 3 s au chrono", secret: true },
  { id: "tenace",       name: "Ténacité",            desc: "Résoudre une affaire au 5e essai ou plus" },
  { id: "rattrapage",   name: "Rattrapage",          desc: "5 affaires en souffrance résolues" },
  { id: "noctambule",   name: "Noctambule",          desc: "Résoudre une affaire entre minuit et 5 h", secret: true },
  { id: "leve_tot",     name: "Lève-tôt",            desc: "Résoudre une affaire avant 7 h 30" },
  { id: "specialiste",  name: "Spécialiste",         desc: "Réussir les 4 affaires d'un même type" },
  { id: "polyvalente",  name: "Polyvalente",         desc: "Réussir chaque type d'épreuve au moins une fois" },
  { id: "reveillon",    name: "Réveillon",           desc: "Affaire du 31 décembre résolue le jour même" },
  { id: "coeur",        name: "Cœur d'artichaut",    desc: "Affaire du 14 février résolue le jour même" },
  { id: "archiviste",   name: "Archiviste",          desc: "Ouvrir tous les plis du Commissaire" },
  { id: "tresoriere",   name: "Constellation",       desc: "Plus de 100 étoiles de mérite" },
  { id: "parfait",      name: "Dossier parfait",     desc: "Résoudre les 67 affaires" },
  { id: "pickpocket",   name: "Pickpocket",          desc: "Secouer le bocal 20 fois", secret: true },
];

export const INSIGNES_CSS = `
.insigne .shine, .medaille .shine {
  transform-box: fill-box;
  transform: translateX(0);
  animation: insigne-shine 6s cubic-bezier(.45,.05,.3,1) infinite;
  animation-delay: var(--shine-delay, 0s);
}
@keyframes insigne-shine {
  0%, 64% { transform: translateX(0); }
  90%, 100% { transform: translateX(780%); }
}
@media (prefers-reduced-motion: reduce) {
  .insigne .shine, .medaille .shine { animation: none; transform: translateX(0); }
}
`;

/* ================================================================
   Outils
   ================================================================ */
const FS = `'Bebas Neue', Oswald, Impact, 'Arial Narrow', sans-serif`;
const FT = `'Special Elite', 'Courier Prime', 'Courier New', monospace`;

let seq = 0;
const newUid = (p) => `${p}${(++seq).toString(36)}${Math.random().toString(36).slice(2, 5)}`;
const r2 = (v) => Math.round(v * 100) / 100;
const toRad = (a) => ((a - 90) * Math.PI) / 180;
/** point polaire : a en degrés, 0 = haut, sens horaire */
const pol = (cx, cy, r, a) => [r2(cx + r * Math.cos(toRad(a))), r2(cy + r * Math.sin(toRad(a)))];
const P = (p) => `${p[0]} ${p[1]}`;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const at = (cx, cy, s) => `transform="translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})"`;

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => {
  const A = hex(a), B = hex(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("");
};
const LIGHT = 315; // lumière venant du haut-gauche
const bright = (dir) => Math.cos(((dir - LIGHT) * Math.PI) / 180);

const METALS = {
  copper:   { s: ["#ffe0c8", "#eea67a", "#b8622f", "#f6bd93", "#8b401c", "#4a1f0b"], hi: "#fff1e6", mid: "#c9713f", lo: "#7a3415", deep: "#3a1607" },
  bronze:   { s: ["#fff1cc", "#dfb46c", "#a26d2c", "#eecb88", "#77501f", "#40290c"], hi: "#fff7e0", mid: "#bb8b46", lo: "#6e4a1c", deep: "#33210a" },
  brass:    { s: ["#fff9dc", "#f2cf76", "#c39230", "#f9e096", "#8c6418", "#4f3707"], hi: "#fffbea", mid: "#d6a94a", lo: "#86601a", deep: "#3d2a05" },
  silver:   { s: ["#ffffff", "#e7ebef", "#a2aab4", "#f7f9fb", "#78818c", "#434a53"], hi: "#ffffff", mid: "#bcc3cb", lo: "#6a727c", deep: "#2c3138" },
  chrome:   { s: ["#ffffff", "#cdd3da", "#7c8591", "#ffffff", "#5b6470", "#2b3038"], hi: "#ffffff", mid: "#b2bac3", lo: "#5d6670", deep: "#24282e" },
  gold:     { s: ["#fffbe2", "#f7da84", "#cd971f", "#feeaa8", "#a77a12", "#5c4004"], hi: "#fffdf2", mid: "#e2b53e", lo: "#94690c", deep: "#4a3303" },
  gunmetal: { s: ["#e3e9f0", "#93a0ad", "#505c6a", "#b0bac5", "#333c47", "#161b21"], hi: "#f3f6fa", mid: "#6e7986", lo: "#363f4a", deep: "#12161b" },
  steel:    { s: ["#ffffff", "#ddecf6", "#93b3ca", "#f0f7fc", "#68899f", "#38525f"], hi: "#ffffff", mid: "#b2cadb", lo: "#5b7c93", deep: "#263a48" },
};
const ENAMELS = {
  red:      ["#ff8f7f", "#d93b2f", "#b3261e", "#5a0e09"],
  blue:     ["#86abd9", "#38608f", "#1f3a5f", "#0a172a"],
  night:    ["#5a76b0", "#23345f", "#131f3d", "#050a16"],
  green:    ["#93d49d", "#3f8c4d", "#2f6b3a", "#0e2914"],
  black:    ["#6e665c", "#2f2a25", "#1a1612", "#040302"],
  ivory:    ["#fffef8", "#f8f1de", "#e8dbbb", "#b5a37a"],
  ice:      ["#ffffff", "#d3e9f6", "#8ebad7", "#3c6a8b"],
  kraft:    ["#f6e2b4", "#d9b87e", "#c49a5a", "#77562a"],
  orange:   ["#ffe08e", "#f4a93e", "#d86c1c", "#7a300a"],
  burgundy: ["#e07888", "#952a3c", "#6a1424", "#2a050c"],
};

/** Boîte à outils par SVG : defs dédupliquées et ids suffixés. */
function kit(uid, prefix) {
  const u = String(uid ?? newUid(prefix)).replace(/[^A-Za-z0-9_-]/g, "_");
  const defs = new Map();
  const id = (k) => `${k}-${u}`;
  const def = (k, mk) => { if (!defs.has(k)) defs.set(k, mk(id(k))); return `url(#${id(k)})`; };
  const st = (stops) => stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ""}/>`).join("");
  const lin = (k, stops, v = [0, 0, 1, 1], ex = "") =>
    def(k, (i) => `<linearGradient id="${i}" x1="${v[0]}" y1="${v[1]}" x2="${v[2]}" y2="${v[3]}"${ex}>${st(stops)}</linearGradient>`);
  const rad = (k, stops, o = {}, ex = "") => {
    const { cx = 0.5, cy = 0.5, r = 0.5, fx, fy } = o;
    return def(k, (i) => `<radialGradient id="${i}" cx="${cx}" cy="${cy}" r="${r}"${fx != null ? ` fx="${fx}" fy="${fy}"` : ""}${ex}>${st(stops)}</radialGradient>`);
  };
  const OFF = [0, 0.2, 0.42, 0.58, 0.8, 1];
  const DIRS = { f: [0, 0, 1, 1], r: [1, 1, 0, 0], v: [0, 0, 0, 1], u: [0, 1, 0, 0], h: [0, 0, 1, 0], d: [1, 0, 0, 1] };
  /** métal poli (bandes claires/sombres) */
  const metal = (m, dir = "f") => lin(`m${m}${dir}`, METALS[m].s.map((c, i) => [OFF[i], c]), DIRS[dir]);
  /** métal satiné, plus doux (fonds, champs) */
  const mat = (m) => {
    const M = METALS[m];
    return rad(`t${m}`, [[0, mix(M.mid, M.hi, 0.45)], [0.55, M.mid], [1, mix(M.mid, M.lo, 0.7)]], { cx: 0.38, cy: 0.3, r: 0.85 });
  };
  /** métal en espace utilisateur (traits fins, motifs) */
  const umetal = (m, x1, y1, x2, y2, k = "") => {
    const M = METALS[m];
    return lin(`u${m}${k}`, [[0, M.hi], [0.3, M.s[1]], [0.55, M.s[3]], [0.8, M.mid], [1, M.lo]], [x1, y1, x2, y2], ` gradientUnits="userSpaceOnUse"`);
  };
  const enamel = (c) => {
    const E = ENAMELS[c];
    return rad(`e${c}`, [[0, E[0]], [0.28, E[1]], [0.72, E[2]], [1, E[3]]], { cx: 0.38, cy: 0.28, r: 0.85 });
  };
  const gloss = () => rad("gloss", [[0, "#fff", 0.6], [0.45, "#fff", 0.14], [1, "#fff", 0]], { cx: 0.32, cy: 0.22, r: 0.62 });
  const pearl = () => rad("pearl", [[0, "#ffffff"], [0.35, "#f4efe6"], [0.8, "#bdb4a6"], [1, "#7d7466"]], { cx: 0.35, cy: 0.3, r: 0.7 });
  const clip = (k, inner) => def(k, (i) => `<clipPath id="${i}">${inner}</clipPath>`);
  const path = (k, d) => { def(k, (i) => `<path id="${i}" d="${d}" fill="none"/>`); return id(k); };
  /** arc pour textPath : top = lu au-dessus du centre, sinon en bas (lettres à l'endroit) */
  const arc = (k, cx, cy, r, top) => path(k, `M${r2(cx - r)} ${cy}A${r} ${r} 0 0 ${top ? 1 : 0} ${r2(cx + r)} ${cy}`);
  const out = () => [...defs.values()].join("");
  return { u, id, def, lin, rad, metal, mat, umetal, enamel, gloss, pearl, clip, path, arc, out };
}

/** texte sur chemin */
const tp = (pid, txt, a) =>
  `<text ${a} text-anchor="middle"><textPath href="#${pid}" xlink:href="#${pid}" startOffset="50%">${esc(txt)}</textPath></text>`;

/** relief : engrave (creux) ou emboss (bosse) ; fn(fill) -> markup */
function relief(fn, { mode = "engrave", face, lo = "rgba(0,0,0,.55)", hi = "rgba(255,255,255,.55)", d = 0.8 } = {}) {
  if (mode === "engrave") {
    return `<g transform="translate(${r2(d * 0.5)} ${d})">${fn(hi)}</g>${fn(face || lo)}`;
  }
  return `<g transform="translate(${r2(d * 0.6)} ${d})">${fn(lo)}</g><g transform="translate(${r2(-d * 0.35)} ${r2(-d * 0.45)})">${fn(hi)}</g>${fn(face)}`;
}

function starPath(cx, cy, R, r, n, rot = 0) {
  let d = "";
  for (let i = 0; i < 2 * n; i++) d += (i ? "L" : "M") + P(pol(cx, cy, i % 2 ? r : R, rot + (i * 180) / n));
  return d + "Z";
}
function polyPath(cx, cy, r, n, rot = 0) {
  let d = "";
  for (let i = 0; i < n; i++) d += (i ? "L" : "M") + P(pol(cx, cy, r, rot + (i * 360) / n));
  return d + "Z";
}
const circ = (cx, cy, r) => `M${r2(cx - r)} ${cy}a${r} ${r} 0 1 0 ${r2(2 * r)} 0a${r} ${r} 0 1 0 ${r2(-2 * r)} 0Z`;

/** couleur de métal selon une luminosité -1..1 */
function ramp(m, b) {
  const M = METALS[m];
  const R = [M.deep, M.lo, M.mid, M.s[1], M.hi];
  const x = ((Math.max(-1, Math.min(1, b)) + 1) / 2) * (R.length - 1);
  const i = Math.min(R.length - 2, Math.floor(x));
  return mix(R[i], R[i + 1], x - i);
}
function rampE(c, b) {
  const E = ENAMELS[c];
  const R = [E[3], E[2], E[1], E[0]];
  const x = ((Math.max(-1, Math.min(1, b)) + 1) / 2) * (R.length - 1);
  const i = Math.min(R.length - 2, Math.floor(x));
  return mix(R[i], R[i + 1], x - i);
}

/** étoile à facettes (chaque branche : deux pans, éclairés selon leur orientation) */
function facetStar(cx, cy, R, r, n, rot, color, { stroke, sw = 0.6, k = 0.9 } = {}) {
  let s = "";
  const h = 180 / n;
  for (let i = 0; i < n; i++) {
    const a = rot + (i * 360) / n;
    const T = pol(cx, cy, R, a), L = pol(cx, cy, r, a - h), Rr = pol(cx, cy, r, a + h);
    const bl = bright(a - 90 + 0) * k, br = bright(a + 90 - 0) * k;
    // pan gauche (vers a-h) : normale ≈ a - 90 ; pan droit : a + 90 (projetées sur l'axe)
    s += `<path d="M${cx} ${cy}L${P(L)}L${P(T)}Z" fill="${color(bl)}"/>`;
    s += `<path d="M${cx} ${cy}L${P(T)}L${P(Rr)}Z" fill="${color(br)}"/>`;
  }
  if (stroke) s += `<path d="${starPath(cx, cy, R, r, n, rot)}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  return s;
}

/** rayon à deux pans (gloire) */
function ray(cx, cy, R, w, a, color) {
  const T = pol(cx, cy, R, a), L = pol(cx, cy, w, a - 90), Rr = pol(cx, cy, w, a + 90);
  return `<path d="M${cx} ${cy}L${P(L)}L${P(T)}Z" fill="${color(bright(a - 90))}"/><path d="M${cx} ${cy}L${P(T)}L${P(Rr)}Z" fill="${color(bright(a + 90))}"/>`;
}

/** feuille de laurier (deux moitiés éclairées) à la base (x,y), orientée selon ang */
function leaf(x, y, ang, L, W, color, line) {
  const up = color(bright(ang - 90)), dn = color(bright(ang + 90));
  const st = line ? ` stroke="${line}" stroke-width="${r2(Math.max(0.3, W * 0.1))}" stroke-linejoin="round"` : "";
  return `<g transform="translate(${r2(x)} ${r2(y)}) rotate(${r2(ang)})"${st}><path d="M0 0C${r2(L * 0.28)} ${r2(-W)} ${r2(L * 0.72)} ${r2(-W * 0.9)} ${L} 0Z" fill="${up}"/><path d="M0 0C${r2(L * 0.28)} ${W} ${r2(L * 0.72)} ${r2(W * 0.9)} ${L} 0Z" fill="${dn}"/></g>`;
}
/** moitié de feuille de chêne (lobes arrondis, sinus marqués) ; sgn -1 haut, +1 bas */
function oakHalf(L, W, sgn) {
  let d = "M0 0";
  const N = 18;
  for (let i = 1; i <= N; i++) {
    const t = i / N;
    const env = Math.pow(Math.sin(Math.PI * Math.pow(t, 0.8)), 0.75);
    const lobe = 0.62 + 0.38 * Math.abs(Math.cos(Math.PI * 4.5 * t + 0.4));
    d += `L${r2(t * L)} ${r2(sgn * W * env * lobe)}`;
  }
  return d + "Z";
}
function oakLeaf(x, y, ang, L, W, color, line) {
  const up = color(bright(ang - 90) * 0.55 + 0.15), dn = color(bright(ang + 90) * 0.55 - 0.1);
  return `<g transform="translate(${r2(x)} ${r2(y)}) rotate(${r2(ang)})"${line ? ` stroke="${line}" stroke-width=".55" stroke-linejoin="round"` : ""}><path d="${oakHalf(L, W, -1)}" fill="${up}"/><path d="${oakHalf(L, W, 1)}" fill="${dn}"/></g>`;
}
function acorn(x, y, ang, s, cNut, cCup, line) {
  return `<g transform="translate(${r2(x)} ${r2(y)}) rotate(${r2(ang)}) scale(${s})"><path d="M0 0L4 0" stroke="${line}" stroke-width="1.2"/><ellipse cx="9.5" cy="0" rx="5.2" ry="3.6" fill="${cNut}" stroke="${line}" stroke-width=".5"/><path d="M3.6 -4.1C7 -4.6 8.4 -2.5 8.2 0C8.4 2.5 7 4.6 3.6 4.1C2.6 2 2.6 -2 3.6 -4.1Z" fill="${cCup}" stroke="${line}" stroke-width=".5"/><path d="M4.2 -2.6L7.4 -2.2M4 0L7.9 0M4.2 2.6L7.4 2.2" stroke="${line}" stroke-width=".45" opacity=".7"/><ellipse cx="11" cy="-1.2" rx="1.8" ry=".9" fill="#fff" opacity=".45"/></g>`;
}

/** branche courbe le long d'un cercle (a0 -> a1) avec feuilles alternées ext./int. */
function branch({ cx, cy, r, a0, a1, n, L, W, color, line, stem, stemW = 1.4, kind = "laurel", berries, acornC }) {
  const dir = a1 > a0 ? 1 : -1;
  const span = Math.abs(a1 - a0);
  let s = "";
  if (stem) {
    const p0 = pol(cx, cy, r, a0), p1 = pol(cx, cy, r, a1);
    s += `<path d="M${P(p0)}A${r} ${r} 0 ${span > 180 ? 1 : 0} ${dir > 0 ? 1 : 0} ${P(p1)}" fill="none" stroke="${stem}" stroke-width="${stemW}" stroke-linecap="round"/>`;
  }
  for (let i = 0; i < n; i++) {
    const a = a0 + dir * (span * (i + 0.35)) / n;
    const t = dir > 0 ? a : a + 180; // tangente (vers la pointe)
    const [x, y] = pol(cx, cy, r, a);
    const sz = 1 - (i / n) * 0.28;
    if (kind === "oak") {
      const out = t - dir * 24, inn = t + dir * 12;
      const [xo, yo] = pol(cx, cy, r + 0.5, a);
      if (i % 2 === 0) s += oakLeaf(xo, yo, out, L * sz, W * sz, color, line);
      else s += oakLeaf(xo, yo, inn, L * sz * 0.9, W * sz * 0.9, color, line);
      if (acornC && i % 2 === 1 && i < n - 1) s += acorn(x, y, t - dir * 70, 0.7 * sz, acornC[0], acornC[1], line);
    } else {
      s += leaf(x, y, t - dir * 38, L * sz, W * sz, color, line);
      s += leaf(x, y, t + dir * 34, L * sz * 0.92, W * sz * 0.92, color, line);
      if (berries && i % 2 === 1) {
        const [bx, by] = pol(cx, cy, r - L * 0.45, a + dir * 3);
        s += `<circle cx="${bx}" cy="${by}" r="${r2(W * 0.42)}" fill="${berries}"/><circle cx="${r2(bx - W * 0.14)}" cy="${r2(by - W * 0.14)}" r="${r2(W * 0.14)}" fill="#fff" opacity=".6"/>`;
      }
    }
  }
  // feuille terminale
  const tip = pol(cx, cy, r, a1);
  const tt = dir > 0 ? a1 : a1 + 180;
  if (kind !== "oak") s += leaf(tip[0], tip[1], tt, L * 0.7, W * 0.7, color, line);
  return s;
}

/** listel (banderole) avec queues fendues repliées ; texte sur la courbe */
function listel(K, k, { cx, cy, w, h, curve = 5, text, size, ls = 1.4, fill, back, fold, ink, textMode = "engrave", textFace, edge, tails = 15 }) {
  const x0 = cx - w / 2, x1 = cx + w / 2, top = cy - h / 2, bot = cy + h / 2;
  const c2 = curve * 2;
  let s = "";
  // queues
  const tY = top + h * 0.42, tB = tY + h, tw = tails;
  s += `<path d="M${r2(x0 + 6)} ${r2(tY)}L${r2(x0 - tw)} ${r2(tY - 2)}L${r2(x0 - tw + 6)} ${r2((tY + tB) / 2 - 1)}L${r2(x0 - tw)} ${r2(tB - 2)}L${r2(x0 + 6)} ${r2(tB)}Z" fill="${back}"/>`;
  s += `<path d="M${r2(x1 - 6)} ${r2(tY)}L${r2(x1 + tw)} ${r2(tY - 2)}L${r2(x1 + tw - 6)} ${r2((tY + tB) / 2 - 1)}L${r2(x1 + tw)} ${r2(tB - 2)}L${r2(x1 - 6)} ${r2(tB)}Z" fill="${back}"/>`;
  // replis
  s += `<path d="M${r2(x0)} ${r2(bot)}L${r2(x0 + 6)} ${r2(tB)}L${r2(x0 + 6)} ${r2(bot - 2)}Z" fill="${fold}"/>`;
  s += `<path d="M${r2(x1)} ${r2(bot)}L${r2(x1 - 6)} ${r2(tB)}L${r2(x1 - 6)} ${r2(bot - 2)}Z" fill="${fold}"/>`;
  // bande
  const band = `M${r2(x0)} ${r2(top)}Q${cx} ${r2(top + c2)} ${r2(x1)} ${r2(top)}L${r2(x1)} ${r2(bot)}Q${cx} ${r2(bot + c2)} ${r2(x0)} ${r2(bot)}Z`;
  s += `<path d="${band}" fill="${fill}"/>`;
  s += `<path d="M${r2(x0 + 1)} ${r2(top + 1)}Q${cx} ${r2(top + c2 + 1)} ${r2(x1 - 1)} ${r2(top + 1)}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width=".9"/>`;
  s += `<path d="M${r2(x0 + 1)} ${r2(bot - 1)}Q${cx} ${r2(bot + c2 - 1)} ${r2(x1 - 1)} ${r2(bot - 1)}" fill="none" stroke="#000" stroke-opacity=".3" stroke-width=".9"/>`;
  if (edge) s += `<path d="${band}" fill="none" stroke="${edge}" stroke-width=".8"/>`;
  // texte
  const base = cy + size * 0.35;
  const pid = K.path(k, `M${r2(x0)} ${r2(base)}Q${cx} ${r2(base + c2)} ${r2(x1)} ${r2(base)}`);
  s += relief((f) => tp(pid, text, `font-family="${FS}" font-size="${size}" letter-spacing="${ls}" fill="${f}"`),
    textMode === "engrave" ? { mode: "engrave", face: ink, d: 0.7 } : { mode: "emboss", face: textFace, lo: "rgba(0,0,0,.6)", hi: "rgba(255,255,255,.35)", d: 0.7 });
  return s;
}

/** chevron de grade (pointe en haut), émaillé avec liseré métal */
function chevron(cx, y, w, h, t, metalUrl, enamelUrl, lo) {
  const d = `M${r2(cx - w / 2)} ${r2(y + h)}L${cx} ${y}L${r2(cx + w / 2)} ${r2(y + h)}`;
  return `<path d="${d}" transform="translate(1 2)" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="${t + 5}" stroke-linejoin="miter"/>` +
    `<path d="${d}" fill="none" stroke="${metalUrl}" stroke-width="${t + 5}" stroke-linejoin="miter"/>` +
    `<path d="${d}" fill="none" stroke="${lo}" stroke-opacity=".6" stroke-width="${t + 1}" stroke-linejoin="miter"/>` +
    `<path d="${d}" fill="none" stroke="${enamelUrl}" stroke-width="${t}" stroke-linejoin="miter"/>` +
    `<path d="${d}" transform="translate(0 ${r2(-t * 0.22)})" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="${r2(t * 0.22)}" stroke-linejoin="miter"/>`;
}

/** barrette en relief */
function bar(x, y, w, h, m, K, gal = true) {
  const M = METALS[m];
  let s = `<rect x="${x + 0.8}" y="${y + 1.6}" width="${w}" height="${h}" rx="${h * 0.3}" fill="#000" opacity=".45"/>`;
  s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h * 0.3}" fill="${K.metal(m, "v")}"/>`;
  s += `<rect x="${x + 1}" y="${y + 1}" width="${w - 2}" height="${r2(h * 0.38)}" rx="${h * 0.2}" fill="#fff" opacity=".45"/>`;
  if (gal) {
    let g = "";
    for (let i = x + 3; i < x + w - 2; i += 3) g += `M${r2(i)} ${r2(y + h - 1)}l2 ${r2(-(h - 2))}`;
    s += `<path d="${g}" stroke="${M.lo}" stroke-width=".5" opacity=".55"/>`;
  }
  s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h * 0.3}" fill="none" stroke="${M.deep}" stroke-width=".6" opacity=".7"/>`;
  return s;
}

/** rivet / clou bombé */
const rivet = (x, y, r, K, m) => `<circle cx="${x + 0.5}" cy="${y + 0.8}" r="${r}" fill="#000" opacity=".4"/><circle cx="${x}" cy="${y}" r="${r}" fill="${K.metal(m, "f")}"/><circle cx="${r2(x - r * 0.3)}" cy="${r2(y - r * 0.35)}" r="${r2(r * 0.35)}" fill="#fff" opacity=".8"/>`;

/** rubis cabochon serti */
function ruby(K, cx, cy, r) {
  const g = K.rad("ruby", [[0, "#ffd0d4"], [0.12, "#ff5a6a"], [0.45, "#c8102e"], [0.8, "#6e0018"], [1, "#3a000c"]], { cx: 0.4, cy: 0.35, r: 0.72, fx: 0.36, fy: 0.3 });
  const g2 = K.rad("rubyglow", [[0, "#ff6a5a", 0.8], [1, "#ff6a5a", 0]], { cx: 0.5, cy: 0.5, r: 0.5 });
  let s = `<circle cx="${cx}" cy="${cy}" r="${r + 3}" fill="${K.metal("gold", "r")}"/><circle cx="${cx}" cy="${cy}" r="${r + 1.4}" fill="${METALS.gold.deep}"/>`;
  for (let i = 0; i < 8; i++) {
    const [x, y] = pol(cx, cy, r + 1.6, 22.5 + i * 45);
    s += `<circle cx="${x}" cy="${y}" r="1.9" fill="${K.metal("gold", "f")}"/>`;
  }
  s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${g}"/>`;
  s += `<ellipse cx="${r2(cx + r * 0.25)}" cy="${r2(cy + r * 0.38)}" rx="${r2(r * 0.5)}" ry="${r2(r * 0.32)}" fill="${g2}"/>`;
  s += `<path d="M${r2(cx - r * 0.62)} ${r2(cy - r * 0.18)}A${r2(r * 0.7)} ${r2(r * 0.7)} 0 0 1 ${r2(cx + r * 0.1)} ${r2(cy - r * 0.68)}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="${r2(r * 0.18)}" stroke-linecap="round"/>`;
  s += `<circle cx="${r2(cx - r * 0.38)}" cy="${r2(cy - r * 0.42)}" r="${r2(r * 0.12)}" fill="#fff"/>`;
  return s;
}

/** couronne de perles */
function pearls(K, cx, cy, r, n, pr) {
  const g = K.pearl();
  let s = "";
  for (let i = 0; i < n; i++) {
    const [x, y] = pol(cx, cy, r, (i * 360) / n);
    s += `<circle cx="${x}" cy="${y}" r="${pr}" fill="${g}"/>`;
  }
  const gap = r2((2 * Math.PI * r) / n - 0.01);
  return `<circle cx="${r2(cx + 0.35)}" cy="${r2(cy + 0.55)}" r="${r}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="${r2(pr * 2)}" stroke-linecap="round" stroke-dasharray="0.01 ${gap}"/>` + s;
}

/** grènetis (petits points en relief sur un cercle) — tirets nuls à bouts ronds : 2 éléments seulement */
function beads(cx, cy, r, n, br, cHi, cLo) {
  const gap = r2((2 * Math.PI * r) / n - 0.01);
  const a = `r="${r}" fill="none" stroke-width="${r2(br * 2)}" stroke-linecap="round" stroke-dasharray="0.01 ${gap}"`;
  return `<circle cx="${r2(cx + br * 0.25)}" cy="${r2(cy + br * 0.3)}" ${a} stroke="${cLo}"/><circle cx="${cx}" cy="${cy}" ${a} stroke="${cHi}"/>`;
}

/** reflet animé, clipé à la forme */
let shineN = 0;
function shine(K, clipInner, vb) {
  const c = K.clip("clip", clipInner);
  const g = K.lin("shg", [[0, "#fff", 0], [0.3, "#fff", 0.05], [0.5, "#fff", 0.62], [0.7, "#fff", 0.05], [1, "#fff", 0]], [0, 0, 1, 0]);
  const w = r2(vb * 0.2);
  const delay = -((shineN++ * 1.37) % 6).toFixed(2);
  return `<g clip-path="${c}" pointer-events="none"><g transform="rotate(22 ${vb / 2} ${vb / 2})"><rect class="shine" x="${r2(-w * 1.9)}" y="${r2(-vb * 0.6)}" width="${w}" height="${r2(vb * 2.2)}" fill="${g}" style="--shine-delay:${delay}s"/></g></g>`;
}

const svgOpen = (cls, size, vb, label) =>
  `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" class="${cls}" width="${size}" height="${size}" viewBox="0 0 ${vb} ${vb}" role="img" aria-label="${esc(label)}">`;

/* ================================================================
   GRADES — viewBox 200 × 200
   ================================================================ */
const C = 100;
const BS = "BRIGADE SPÉCIALE";

/** empreinte digitale gravée */
function fingerprint(cx, cy, s) {
  let d = "";
  for (let i = 0; i < 9; i++) {
    const rx = (2.6 + i * 3.3) * s, ry = (3.4 + i * 3.8) * s;
    const a0 = 205 + ((i * 37) % 60), span = 290 - (i % 3) * 30 - (i > 6 ? 40 : 0);
    const pt = (a) => [r2(cx + rx * Math.sin((a * Math.PI) / 180)), r2(cy - ry * Math.cos((a * Math.PI) / 180))];
    const p0 = pt(a0), p1 = pt(a0 + span);
    d += `M${P(p0)}A${r2(rx)} ${r2(ry)} 0 ${span > 180 ? 1 : 0} 1 ${P(p1)}`;
  }
  // stries basses
  for (let j = 0; j < 3; j++) {
    const y = cy + (24 + j * 4.2) * s, w = (22 - j * 6) * s;
    d += `M${r2(cx - w)} ${r2(y)}Q${cx} ${r2(y - 6 * s)} ${r2(cx + w)} ${r2(y)}`;
  }
  return d;
}

function g0(K) { // Stagiaire — jeton de cuivre patiné
  const m = "copper", M = METALS[m], R = 74;
  let s = `<circle cx="${C + 2}" cy="${C + 4}" r="${R}" fill="#000" opacity=".3"/>`;
  s += `<circle cx="${C}" cy="${C}" r="${R}" fill="${K.metal(m, "f")}"/>`;
  s += `<circle cx="${C}" cy="${C}" r="${R - 1.7}" fill="none" stroke="${M.deep}" stroke-width="2.4" stroke-dasharray="1.2 1.8" opacity=".5"/>`;
  s += `<circle cx="${C}" cy="${C}" r="${R - 5}" fill="${K.metal(m, "r")}"/>`;
  s += `<circle cx="${C}" cy="${C}" r="${R - 8}" fill="${K.mat(m)}"/>`;
  // patine vert-de-gris dans le bandeau
  s += `<circle cx="${C}" cy="${C}" r="${R - 8}" fill="${K.rad("pat", [[0.6, "#4f9a7b", 0], [0.82, "#3f8366", 0.3], [1, "#2b5e49", 0.55]], { cx: 0.46, cy: 0.44, r: 0.56 })}"/>`;
  // anneau intérieur
  s += `<circle cx="${C}" cy="${C}" r="48.6" fill="none" stroke="${M.hi}" stroke-opacity=".5" stroke-width="1.2" transform="translate(.4 .8)"/><circle cx="${C}" cy="${C}" r="48.6" fill="none" stroke="${M.deep}" stroke-width="1.2" opacity=".75"/>`;
  s += `<circle cx="${C}" cy="${C}" r="46" fill="${K.metal(m, "r")}"/><circle cx="${C}" cy="${C}" r="43.5" fill="${K.metal(m, "f")}"/>`;
  s += `<circle cx="${C}" cy="${C}" r="43.5" fill="${K.rad("patc", [[0.55, "#3f8366", 0], [1, "#2b5e49", 0.32]], { cx: 0.5, cy: 0.5, r: 0.5 })}"/>`;
  // empreinte gravée
  const fp = fingerprint(C, C - 4, 1);
  s += `<path d="${fp}" transform="translate(.5 1)" fill="none" stroke="${M.hi}" stroke-opacity=".7" stroke-width="2" stroke-linecap="round"/>`;
  s += `<path d="${fp}" fill="none" stroke="${M.deep}" stroke-width="2" stroke-linecap="round" opacity=".85"/>`;
  // textes
  const t1 = K.arc("t1", C, C, 54, true), t2 = K.arc("t2", C, C, 61.5, false);
  const ta = `font-family="${FS}" font-size="13.5" letter-spacing="2.2"`;
  s += relief((f) => tp(t1, BS, `${ta} fill="${f}"`), { face: M.deep, hi: "rgba(255,225,200,.55)" });
  s += relief((f) => tp(t2, "STAGIAIRE", `${ta} fill="${f}"`), { face: M.deep, hi: "rgba(255,225,200,.55)" });
  for (const a of [90, 270]) {
    const [x, y] = pol(C, C, 57.5, a);
    s += `<path d="${starPath(x, y, 4.2, 1.8, 5)}" fill="${M.deep}" transform="translate(0 0)"/><path d="${starPath(x, y, 4.2, 1.8, 5)}" fill="${M.hi}" opacity=".35" transform="translate(.5 .9)"/>`;
  }
  s += `<circle cx="${C}" cy="${C}" r="${R - 0.6}" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="1"/>`;
  s += shine(K, `<circle cx="${C}" cy="${C}" r="${R}"/>`, 200);
  return s;
}

const CREN = "M40 26h16v10h10v-10h16v10h10v-10h16v10h10v-10h16v10h10v-10h16V98C160 140 136 166 100 184C64 166 40 140 40 98Z";
const ECU = "M36 30Q70 40 100 22Q130 40 164 30V96C164 140 138 166 100 186C62 166 36 140 36 96Z";
const SHIELD = "M100 13C113 25 133 29 155 25C166 24 173 31 171 43C166 92 157 141 100 187C43 141 34 92 29 43C27 31 34 24 45 25C67 29 87 25 100 13Z";

/** corps d'écusson générique avec biseau */
function shieldBody(K, d, m, { cy = 104, scales = [0.93, 0.89], field, inner } = {}) {
  const M = METALS[m];
  let s = `<path d="${d}" transform="translate(2.5 4)" fill="#000" opacity=".32"/>`;
  s += `<path d="${d}" fill="${K.metal(m, "f")}"/>`;
  s += `<path d="${d}" fill="none" stroke="${M.deep}" stroke-width="1.2" opacity=".6"/>`;
  s += `<path d="${d}" ${at(C, cy, scales[0])} fill="${K.metal(m, "r")}"/>`;
  s += `<path d="${d}" ${at(C, cy, scales[1])} fill="${field || K.mat(m)}"/>`;
  if (inner) s += `<path d="${d}" ${at(C, cy, scales[1] - 0.04)} fill="none" stroke="${inner}" stroke-width="1" opacity=".55"/>`;
  return s;
}

/** œil de la vigilance */
function eye(K, cx, cy, s, m) {
  const M = METALS[m];
  const d = `M${cx - 22 * s} ${cy}Q${cx} ${cy - 21 * s} ${cx + 22 * s} ${cy}Q${cx} ${cy + 21 * s} ${cx - 22 * s} ${cy}Z`;
  let o = `<path d="${d}" transform="translate(.8 1.4)" fill="#000" opacity=".4"/><path d="${d}" fill="${K.metal(m, "f")}" stroke="${M.lo}" stroke-width="1"/>`;
  o += `<circle cx="${cx}" cy="${cy}" r="${8.6 * s}" fill="${K.enamel("night")}" stroke="${M.lo}" stroke-width="1"/>`;
  o += `<circle cx="${cx}" cy="${cy}" r="${3.6 * s}" fill="#05070c"/>`;
  o += `<circle cx="${r2(cx - 3 * s)}" cy="${r2(cy - 3.2 * s)}" r="${r2(2 * s)}" fill="#fff" opacity=".85"/>`;
  let l = "";
  for (const a of [-55, -30, 0, 30, 55]) {
    const [x1, y1] = pol(cx, cy + 4 * s, 17 * s, a), [x2, y2] = pol(cx, cy + 4 * s, 23 * s, a);
    l += `M${x1} ${y1}L${x2} ${y2}`;
  }
  o += relief((f) => `<path d="${l}" stroke="${f}" stroke-width="2" stroke-linecap="round"/>`, { face: M.deep, hi: "rgba(255,240,210,.5)" });
  return o;
}

function g1(K) { // Gardienne de la paix — écusson bronze crénelé
  const m = "bronze", M = METALS[m];
  let s = shieldBody(K, CREN, m, { cy: 104, inner: M.deep });
  // créneaux : arêtes éclairées
  s += `<path d="M40 26h16M66 26h16M92 26h16M118 26h16M144 26h16" stroke="#fff" stroke-opacity=".55" stroke-width="1.2"/>`;
  s += relief((f) => `<text x="${C}" y="60" text-anchor="middle" font-family="${FS}" font-size="13.5" letter-spacing="1.6" fill="${f}">${BS}</text>`, { face: M.deep, hi: "rgba(255,240,210,.6)" });
  s += `<path d="M58 67H142" stroke="${M.deep}" stroke-width="1" opacity=".6"/><path d="M58 68H142" stroke="#fff" stroke-width=".8" opacity=".35"/>`;
  // médaillon de l'œil
  s += `<circle cx="${C}" cy="102" r="27" fill="${K.metal(m, "r")}"/><circle cx="${C}" cy="102" r="24.5" fill="${K.mat(m)}"/>`;
  s += eye(K, C, 103, 0.9, m);
  s += listel(K, "l1", { cx: C, cy: 148, w: 104, h: 19, curve: 4, text: "GARDIENNE", size: 15, ls: 2.4, fill: K.metal(m, "v"), back: M.lo, fold: M.deep, ink: M.deep, edge: M.lo });
  s += shine(K, `<path d="${CREN}"/>`, 200);
  return s;
}

function g2(K) { // Brigadière — écu bronze, 1 chevron rouge
  const m = "bronze", M = METALS[m];
  let s = shieldBody(K, ECU, m, { cy: 104, inner: M.deep });
  s += relief((f) => `<text x="${C}" y="62" text-anchor="middle" font-family="${FS}" font-size="13.5" letter-spacing="1.6" fill="${f}">${BS}</text>`, { face: M.deep, hi: "rgba(255,240,210,.6)" });
  s += chevron(C, 82, 86, 34, 15, K.metal("brass", "f"), K.enamel("red"), M.deep);
  for (const [x, y] of [[54, 44], [146, 44]]) s += rivet(x, y, 3.2, K, "brass");
  s += listel(K, "l1", { cx: C, cy: 150, w: 108, h: 19, curve: 4, text: "BRIGADIÈRE", size: 15, ls: 2.4, fill: K.metal(m, "v"), back: M.lo, fold: M.deep, ink: M.deep, edge: M.lo });
  s += shine(K, `<path d="${ECU}"/>`, 200);
  return s;
}

function g3(K) { // Brigadière-cheffe — laiton riche, 2 chevrons, brins de laurier
  const m = "brass", M = METALS[m];
  const d = ECU;
  let s = "";
  // double bordure : contour bronze foncé + laiton
  s += `<g ${at(C, 104, 1.06)}>${shieldBody(K, d, "bronze", { cy: 104, scales: [0.965, 0.95], field: K.metal(m, "f") })}</g>`;
  s += `<path d="${d}" ${at(C, 104, 0.95)} fill="${K.metal(m, "r")}"/>`;
  s += `<path d="${d}" ${at(C, 104, 0.91)} fill="${K.mat(m)}"/>`;
  s += `<path d="${d}" ${at(C, 104, 0.875)} fill="none" stroke="${M.lo}" stroke-width="1.1" stroke-dasharray="0.1 3.2" stroke-linecap="round" opacity=".9"/>`;
  s += relief((f) => `<text x="${C}" y="62" text-anchor="middle" font-family="${FS}" font-size="13.5" letter-spacing="1.6" fill="${f}">${BS}</text>`, { face: M.deep, hi: "rgba(255,248,220,.65)" });
  s += chevron(C, 74, 84, 30, 12, K.metal("gold", "f"), K.enamel("red"), M.deep);
  s += chevron(C, 96, 84, 30, 12, K.metal("gold", "f"), K.enamel("red"), M.deep);
  // brins de laurier
  const col = (b) => ramp("gold", b * 0.9);
  s += branch({ cx: C, cy: 104, r: 52, a0: 200, a1: 238, n: 3, L: 11, W: 3.6, color: col, line: M.deep, stem: M.lo });
  s += branch({ cx: C, cy: 104, r: 52, a0: 160, a1: 122, n: 3, L: 11, W: 3.6, color: col, line: M.deep, stem: M.lo });
  for (const [x, y] of [[50, 44], [150, 44]]) s += rivet(x, y, 3.4, K, "gold");
  s += listel(K, "l1", { cx: C, cy: 152, w: 124, h: 19, curve: 4, text: "BRIGADIÈRE-CHEFFE", size: 14, ls: 1.6, fill: K.metal(m, "v"), back: M.lo, fold: M.deep, ink: M.deep, edge: M.lo });
  s += shine(K, `<path d="${d}" ${at(C, 104, 1.06)}/>`, 200);
  return s;
}

function g4(K) { // Lieutenante — bouclier argent, 2 barrettes, petite étoile
  const m = "silver", M = METALS[m];
  let s = shieldBody(K, SHIELD, m, { cy: 100, scales: [0.94, 0.9], inner: M.lo });
  // étoile d'or
  s += `<circle cx="${C}" cy="40" r="11.5" fill="${K.metal(m, "r")}"/><circle cx="${C}" cy="40" r="9.8" fill="${K.enamel("blue")}"/>`;
  s += `<path d="${starPath(C, 40.6, 8.4, 3.4, 5)}" transform="translate(.5 .9)" fill="#000" opacity=".45"/>` + facetStar(C, 40.6, 8.4, 3.4, 5, 0, (b) => ramp("gold", b));
  s += relief((f) => `<text x="${C}" y="68" text-anchor="middle" font-family="${FS}" font-size="13" letter-spacing="2.2" fill="${f}">${BS}</text>`, { face: M.deep, hi: "rgba(255,255,255,.8)" });
  // champ émaillé + barrettes
  s += `<rect x="62" y="75" width="76" height="52" rx="7" fill="${K.metal(m, "r")}"/><rect x="65" y="78" width="70" height="46" rx="5" fill="${K.enamel("blue")}"/>`;
  s += bar(72, 87, 56, 9, m, K) + bar(72, 104, 56, 9, m, K);
  s += `<rect x="65" y="78" width="70" height="46" rx="5" fill="${K.gloss()}"/>`;
  s += listel(K, "l1", { cx: C, cy: 148, w: 116, h: 19, curve: 4, text: "LIEUTENANTE", size: 15, ls: 2.2, fill: K.metal(m, "v"), back: M.lo, fold: M.deep, ink: "#1f2a38", edge: M.lo });
  s += shine(K, `<path d="${SHIELD}"/>`, 200);
  return s;
}

function g5(K) { // Capitaine — argent poli, 3 barrettes, ruban
  const m = "chrome", M = METALS[m];
  const sc = at(C, 100, 1.05);
  let s = `<g ${sc}>${shieldBody(K, SHIELD, m, { cy: 100, scales: [0.95, 0.92] })}</g>`;
  s += `<path d="${SHIELD}" ${at(C, 100, 0.93)} fill="none" stroke="${METALS.gold.mid}" stroke-width="1.6"/>`;
  s += `<path d="${SHIELD}" ${at(C, 100, 0.905)} fill="none" stroke="${M.lo}" stroke-width=".9" stroke-dasharray=".1 3" stroke-linecap="round"/>`;
  // couronne d'étoiles
  s += `<circle cx="${C}" cy="39" r="12.5" fill="${K.metal("gold", "r")}"/><circle cx="${C}" cy="39" r="10.6" fill="${K.enamel("blue")}"/>`;
  s += facetStar(C, 39.6, 9, 3.6, 5, 0, (b) => ramp("gold", b));
  for (const x of [76, 124]) s += facetStar(x, 44, 5.2, 2.1, 5, 0, (b) => ramp("gold", b));
  s += relief((f) => `<text x="${C}" y="67" text-anchor="middle" font-family="${FS}" font-size="13" letter-spacing="2.2" fill="${f}">${BS}</text>`, { face: M.deep, hi: "rgba(255,255,255,.85)" });
  s += `<rect x="60" y="73" width="80" height="62" rx="7" fill="${K.metal("gold", "r")}"/><rect x="63" y="76" width="74" height="56" rx="5" fill="${K.enamel("blue")}"/>`;
  s += bar(70, 83, 60, 8.5, "silver", K) + bar(70, 99, 60, 8.5, "silver", K) + bar(70, 115, 60, 8.5, "silver", K);
  s += `<rect x="63" y="76" width="74" height="56" rx="5" fill="${K.gloss()}"/>`;
  s += listel(K, "l1", { cx: C, cy: 154, w: 132, h: 21, curve: 5, text: "CAPITAINE", size: 16, ls: 3, fill: K.enamel("red"), back: ENAMELS.red[3], fold: "#2c0604", textMode: "emboss", textFace: K.umetal("gold", 0, 140, 0, 162, "l"), edge: METALS.gold.lo, tails: 18 });
  s += shine(K, `<path d="${SHIELD}" ${sc}/>`, 200);
  return s;
}

function g6(K) { // Commandante — or, feuilles de chêne, émail bleu nuit
  const m = "gold", M = METALS[m];
  let s = `<circle cx="${C + 2.5}" cy="${C + 4}" r="66" fill="#000" opacity=".32"/>`;
  // couronne de chêne
  const col = (b) => ramp(m, b);
  const oak = { cx: C, cy: C, r: 70, n: 8, L: 30, W: 9.5, color: col, line: M.deep, kind: "oak", stem: M.lo, stemW: 2.2, acornC: [K.metal("gold", "f"), METALS.bronze.mid] };
  s += `<g transform="translate(1.5 2.5)" opacity=".35">${branch({ ...oak, a0: 188, a1: 340, color: () => "#000", line: null, acornC: ["#000", "#000"] })}${branch({ ...oak, a0: 172, a1: 20, color: () => "#000", line: null, acornC: ["#000", "#000"] })}</g>`;
  s += branch({ ...oak, a0: 188, a1: 340 });
  s += branch({ ...oak, a0: 172, a1: 20 });
  // plaque
  s += `<circle cx="${C}" cy="${C}" r="64" fill="${K.metal(m, "f")}"/><circle cx="${C}" cy="${C}" r="60" fill="${K.metal(m, "r")}"/>`;
  s += `<circle cx="${C}" cy="${C}" r="57" fill="${K.enamel("night")}"/>`;
  s += `<circle cx="${C}" cy="${C}" r="40" fill="${K.metal(m, "f")}"/><circle cx="${C}" cy="${C}" r="37" fill="${K.metal(m, "r")}"/><circle cx="${C}" cy="${C}" r="34.5" fill="${K.enamel("night")}"/>`;
  const t1 = K.arc("t1", C, C, 44.5, true), t2 = K.arc("t2", C, C, 52.5, false);
  const ta = `font-family="${FS}" font-size="12.5" letter-spacing="2.2"`;
  const gf = K.umetal(m, 40, 40, 160, 160, "t");
  s += relief((f) => tp(t1, BS, `${ta} fill="${f}"`), { mode: "emboss", face: gf, lo: "rgba(0,0,0,.7)", hi: "rgba(255,255,255,.3)", d: 0.7 });
  s += relief((f) => tp(t2, "COMMANDANTE", `${ta} fill="${f}"`), { mode: "emboss", face: gf, lo: "rgba(0,0,0,.7)", hi: "rgba(255,255,255,.3)", d: 0.7 });
  for (const a of [90, 270]) {
    const [x, y] = pol(C, C, 48.5, a);
    s += facetStar(x, y, 4.6, 1.9, 5, 0, (b) => ramp(m, b));
  }
  // 4 barrettes d'or
  for (let i = 0; i < 4; i++) s += bar(81, 81 + i * 10, 38, 6.4, m, K, false);
  s += `<circle cx="${C}" cy="${C}" r="34.5" fill="${K.gloss()}"/>`;
  s += `<circle cx="${C}" cy="${C}" r="57" fill="${K.gloss()}" opacity=".6"/>`;
  // nœud de ruban en bas
  const bow = K.enamel("night");
  s += `<path d="M100 166L84 158L82 174ZM100 166L116 158L118 174Z" fill="${bow}" stroke="${M.lo}" stroke-width="1"/><path d="M96 167L88 188L94 186L97 192L100 170ZM104 167L112 188L106 186L103 192L100 170Z" fill="${bow}" stroke="${M.lo}" stroke-width="1"/><circle cx="100" cy="166" r="5" fill="${K.metal(m, "f")}" stroke="${M.lo}" stroke-width=".8"/>`;
  s += shine(K, `<circle cx="${C}" cy="${C}" r="64"/>`, 200);
  return s;
}

function g7(K) { // Commissaire — grande plaque d'or étoilée, laurier, émail bleu/rouge, rubans
  const m = "gold", M = METALS[m];
  const cy = 94;
  let s = "";
  // rubans (queues) derrière
  const rb = (x1, x2, flip) => {
    const d = `M${x1} 132L${x1 + flip * 14} 132L${x2 + flip * 14} 194L${x2 + flip * 7} 186L${x2} 196Z`;
    return `<path d="${d}" fill="${K.enamel("blue")}"/><path d="M${x1 + flip * 4.5} 132L${x2 + flip * 4.5} 192.5" stroke="${ENAMELS.red[1]}" stroke-width="4.5"/><path d="M${x1 + flip * 9.5} 132L${x2 + flip * 9.5} 190" stroke="#f4ecd8" stroke-width="1.6"/><path d="${d}" fill="none" stroke="${M.lo}" stroke-width=".8"/>`;
  };
  s += rb(96, 78, -1) + rb(104, 122, 1);
  s += `<path d="${starPath(C, cy, 88, 50, 8)}" transform="translate(2.5 4)" fill="#000" opacity=".32"/>`;
  s += facetStar(C, cy, 88, 50, 8, 0, (b) => ramp(m, b), { stroke: M.deep, sw: 0.8 });
  // rayons gravés sur les branches
  let ln = "";
  for (let i = 0; i < 8; i++) { const [x, y] = pol(C, cy, 80, i * 45), [x0, y0] = pol(C, cy, 52, i * 45); ln += `M${x0} ${y0}L${x} ${y}`; }
  s += `<path d="${ln}" stroke="${M.deep}" stroke-width=".7" opacity=".5"/>`;
  // couronne de laurier émail vert
  const gcol = (b) => rampE("green", b);
  s += branch({ cx: C, cy, r: 55, a0: 196, a1: 335, n: 7, L: 14, W: 4.6, color: gcol, line: M.mid, stem: M.mid, stemW: 1.6, berries: K.metal("gold", "f") });
  s += branch({ cx: C, cy, r: 55, a0: 164, a1: 25, n: 7, L: 14, W: 4.6, color: gcol, line: M.mid, stem: M.mid, stemW: 1.6, berries: K.metal("gold", "f") });
  // médaillon
  s += `<circle cx="${C}" cy="${cy + 1.5}" r="45" fill="#000" opacity=".3"/>`;
  s += `<circle cx="${C}" cy="${cy}" r="45" fill="${K.metal(m, "f")}"/><circle cx="${C}" cy="${cy}" r="42" fill="${K.metal(m, "r")}"/>`;
  s += `<circle cx="${C}" cy="${cy}" r="40" fill="${K.enamel("blue")}"/>`;
  s += `<circle cx="${C}" cy="${cy}" r="26" fill="${K.metal(m, "f")}"/><circle cx="${C}" cy="${cy}" r="23.5" fill="${K.enamel("red")}"/>`;
  const t1 = K.arc("t1", C, cy, 29.5, true), t2 = K.arc("t2", C, cy, 36.5, false);
  const ta = `font-family="${FS}" font-size="9.6" letter-spacing="1.5"`;
  const gf = K.umetal(m, 60, 54, 140, 134, "t");
  s += relief((f) => tp(t1, BS, `${ta} fill="${f}"`), { mode: "emboss", face: gf, lo: "rgba(0,0,0,.75)", hi: "rgba(255,255,255,.3)", d: 0.55 });
  s += relief((f) => tp(t2, "COMMISSAIRE", `${ta} fill="${f}"`), { mode: "emboss", face: gf, lo: "rgba(0,0,0,.75)", hi: "rgba(255,255,255,.3)", d: 0.55 });
  for (const a of [90, 270]) { const [x, y] = pol(C, cy, 33, a); s += `<circle cx="${x}" cy="${y}" r="1.8" fill="${gf}"/>`; }
  s += `<path d="${starPath(C, cy + 0.5, 18, 7.2, 5)}" transform="translate(.8 1.4)" fill="#000" opacity=".45"/>` + facetStar(C, cy + 0.5, 18, 7.2, 5, 0, (b) => ramp(m, b));
  s += `<circle cx="${C}" cy="${cy}" r="40" fill="${K.gloss()}"/>`;
  s += shine(K, `<path d="${starPath(C, cy, 88, 50, 8)}"/>`, 200);
  return s;
}

function g8(K) { // Commissaire divisionnaire — chef-d'œuvre
  const m = "gold", M = METALS[m];
  const cy = 94;
  let s = "";
  // gloire : rayons
  s += `<circle cx="${C}" cy="${cy}" r="96" fill="${K.rad("halo", [[0.45, "#ffe9a0", 0.55], [1, "#ffe9a0", 0]], { cx: 0.5, cy: 0.5, r: 0.5 })}"/>`;
  for (let i = 0; i < 32; i++) {
    const a = i * 11.25 + 5.625, R = i % 2 ? 82 : 97, w = i % 2 ? 3.6 : 5.2;
    s += ray(C, cy, R, w, a, (b) => ramp(m, b * 0.95));
    const [tx, ty] = pol(C, cy, R, a), [lx, ly] = pol(C, cy, w, a - 90), [qx, qy] = pol(C, cy, w, a + 90);
    s += `<path d="M${lx} ${ly}L${tx} ${ty}L${qx} ${qy}" fill="none" stroke="${M.lo}" stroke-width=".5" stroke-linejoin="round" opacity=".8"/>`;
  }
  // rubans
  const rb = (x1, x2, flip) => {
    const d = `M${x1} 140L${x1 + flip * 15} 140L${x2 + flip * 15} 196L${x2 + flip * 7.5} 188L${x2} 197Z`;
    return `<path d="${d}" fill="${K.enamel("red")}"/><path d="M${x1 + flip * 5} 140L${x2 + flip * 5} 194" stroke="#f3d27a" stroke-width="1.4"/><path d="M${x1 + flip * 10} 140L${x2 + flip * 10} 192" stroke="#f3d27a" stroke-width="1.4"/><path d="${d}" fill="none" stroke="${M.lo}" stroke-width=".8"/>`;
  };
  s += rb(94, 74, -1) + rb(106, 126, 1);
  // double laurier : or (extérieur) + émail vert (intérieur)
  const gold = (b) => ramp(m, b), green = (b) => rampE("green", b);
  s += branch({ cx: C, cy, r: 82, a0: 192, a1: 322, n: 9, L: 19, W: 6.2, color: gold, line: M.lo, stem: M.lo, stemW: 2.2, berries: K.metal(m, "f") });
  s += branch({ cx: C, cy, r: 82, a0: 168, a1: 38, n: 9, L: 19, W: 6.2, color: gold, line: M.lo, stem: M.lo, stemW: 2.2, berries: K.metal(m, "f") });
  // étoile émaillée à 8 branches (pointes boules)
  const SR = 74, Sr = 34;
  s += `<path d="${starPath(C, cy, SR, Sr, 8, 0)}" transform="translate(2 3.5)" fill="#000" opacity=".35"/>`;
  s += facetStar(C, cy, SR, Sr, 8, 0, (b) => ramp(m, b), { stroke: M.deep, sw: 0.8 });
  s += facetStar(C, cy, SR - 9, Sr - 6, 8, 0, (b) => rampE("night", b * 0.8));
  s += `<path d="${starPath(C, cy, SR - 9, Sr - 6, 8, 0)}" fill="${K.gloss()}" opacity=".7"/>`;
  for (let i = 0; i < 8; i++) {
    const [x, y] = pol(C, cy, SR + 1, i * 45);
    s += `<circle cx="${r2(x + 0.5)}" cy="${r2(y + 0.9)}" r="3.6" fill="#000" opacity=".35"/><circle cx="${x}" cy="${y}" r="3.6" fill="${K.metal(m, "f")}"/><circle cx="${r2(x - 1)}" cy="${r2(y - 1.1)}" r="1.2" fill="#fff" opacity=".85"/>`;
  }
  s += branch({ cx: C, cy, r: 50, a0: 200, a1: 330, n: 6, L: 11, W: 3.8, color: green, line: M.mid, stem: M.mid, stemW: 1.3 });
  s += branch({ cx: C, cy, r: 50, a0: 160, a1: 30, n: 6, L: 11, W: 3.8, color: green, line: M.mid, stem: M.mid, stemW: 1.3 });
  // médaillon central
  s += `<circle cx="${C + 1}" cy="${cy + 2}" r="42" fill="#000" opacity=".35"/>`;
  s += `<circle cx="${C}" cy="${cy}" r="42" fill="${K.metal(m, "f")}"/>`;
  s += beads(C, cy, 40.4, 44, 0.9, M.hi, M.lo);
  s += `<circle cx="${C}" cy="${cy}" r="38" fill="${K.metal(m, "r")}"/><circle cx="${C}" cy="${cy}" r="36" fill="${K.enamel("red")}"/>`;
  const t1 = K.arc("t1", C, cy, 27.8, true), t2 = K.arc("t2", C, cy, 33.4, false);
  const gf = K.umetal(m, 60, 54, 140, 134, "t");
  const ta = `font-family="${FS}" font-size="8.6" letter-spacing="1.1"`;
  s += relief((f) => tp(t1, "BRIGADE SPÉCIALE", `${ta} fill="${f}"`), { mode: "emboss", face: gf, lo: "rgba(0,0,0,.8)", hi: "rgba(255,255,255,.3)", d: 0.5 });
  s += relief((f) => tp(t2, "· DOSSIER 0803 ·", `${ta} fill="${f}"`), { mode: "emboss", face: gf, lo: "rgba(0,0,0,.8)", hi: "rgba(255,255,255,.3)", d: 0.5 });
  s += `<circle cx="${C}" cy="${cy}" r="36" fill="${K.gloss()}" opacity=".8"/>`;
  s += `<circle cx="${C}" cy="${cy}" r="24" fill="${K.metal(m, "f")}"/>`;
  s += pearls(K, C, cy, 20.6, 18, 1.85);
  s += ruby(K, C, cy, 13.5);
  // couronne de trois étoiles
  for (const [x, y, r] of [[84, 15, 5.4], [100, 9, 7], [116, 15, 5.4]]) {
    s += `<path d="${starPath(x, y, r, r * 0.42, 5)}" transform="translate(.6 1)" fill="#000" opacity=".4"/>` + facetStar(x, y, r, r * 0.42, 5, 0, (b) => ramp(m, b));
  }
  // listel
  s += listel(K, "l1", { cx: C, cy: 168, w: 128, h: 20, curve: 5, text: "DIVISIONNAIRE", size: 15, ls: 2.6, fill: K.enamel("night"), back: ENAMELS.night[3], fold: "#000", textMode: "emboss", textFace: K.umetal("gold", 0, 156, 0, 178, "l"), edge: M.mid, tails: 16 });
  s += shine(K, `<circle cx="${C}" cy="${cy}" r="92"/><path d="M36 150h128v30H36Z"/>`, 200);
  return s;
}

const GRADE_FN = [g0, g1, g2, g3, g4, g5, g6, g7, g8];

export function gradeBadge(level, { size = 120, uid } = {}) {
  const lv = Math.max(0, Math.min(GRADES.length - 1, Math.floor(Number(level) || 0)));
  const g = GRADES[lv];
  const K = kit(uid, "g");
  const body = GRADE_FN[lv](K);
  return `${svgOpen(`insigne g-${g.id}`, size, 200, `Insigne : ${g.name}`)}<defs>${K.out()}</defs>${body}</svg>`;
}

/* ================================================================
   MÉDAILLES — viewBox 100 × 100 ; ruban en haut, médaille centrée (50, 67)
   Motifs dessinés dans une boîte -20..20.
   c = { f: remplissage, s: trait, d: pan sombre, ln: contour, x: accent }
   ================================================================ */
const MX = 50, MY = 67;

const MOTIFS = {
  loupe: (c) => `<circle cx="-4" cy="-4" r="11.5" fill="none" stroke="${c.ln}" stroke-width="5.6"/><path d="M5 5L15.5 15.5" stroke="${c.ln}" stroke-width="7.6" stroke-linecap="round"/><circle cx="-4" cy="-4" r="11.5" fill="none" stroke="${c.s}" stroke-width="4"/><path d="M5 5L15.5 15.5" stroke="${c.s}" stroke-width="6" stroke-linecap="round"/><path d="M4.5 4.5L7 7" stroke="${c.ln}" stroke-width="6.4" opacity=".5"/><text x="-4" y="1.6" text-anchor="middle" font-family="${FS}" font-size="16" fill="${c.f}">1</text>`,

  cible: (c) => `<circle r="16.5" fill="none" stroke="${c.s}" stroke-width="3.2"/><circle r="9.6" fill="none" stroke="${c.s}" stroke-width="3.2"/><circle r="3.6" fill="${c.f}"/><path d="M1.5 -1.5L15 -15" stroke="${c.ln}" stroke-width="3.2" stroke-linecap="round"/><path d="M1.5 -1.5L15 -15" stroke="${c.s}" stroke-width="1.8" stroke-linecap="round"/><path d="M13 -15.6L16.4 -21L18 -18.4ZM15.6 -13L21 -16.4L18.4 -18Z" fill="${c.f}" stroke="${c.ln}" stroke-width=".5"/>`,

  cibleLaurier: (c) => {
    const col = () => c.f;
    return `<g transform="scale(.72)"><circle r="16.5" fill="none" stroke="${c.s}" stroke-width="3.4"/><circle r="9.6" fill="none" stroke="${c.s}" stroke-width="3.4"/><circle r="3.8" fill="${c.f}"/></g>` +
      branch({ cx: 0, cy: 0, r: 16.5, a0: 196, a1: 330, n: 4, L: 7.5, W: 2.6, color: col, line: c.ln, stem: c.s, stemW: 1 }) +
      branch({ cx: 0, cy: 0, r: 16.5, a0: 164, a1: 30, n: 4, L: 7.5, W: 2.6, color: col, line: c.ln, stem: c.s, stemW: 1 });
  },

  horloge: (c) => {
    let t = "";
    for (let i = 0; i < 12; i++) {
      const [x1, y1] = pol(0, 0, i % 3 ? 14.2 : 12.6, i * 30), [x2, y2] = pol(0, 0, 16, i * 30);
      t += `M${x1} ${y1}L${x2} ${y2}`;
    }
    const [hx, hy] = pol(0, 0, 8.4, 241.5), [mx, my] = pol(0, 0, 13, 18);
    const [sx, sy] = pol(0, 0, 13.5, 150), [sx2, sy2] = pol(0, 0, 4, 330);
    return `<circle r="18" fill="none" stroke="${c.s}" stroke-width="1.6"/><path d="${t}" stroke="${c.s}" stroke-width="1.5"/><path d="M0 0L${hx} ${hy}" stroke="${c.s}" stroke-width="2.8" stroke-linecap="round"/><path d="M0 0L${mx} ${my}" stroke="${c.s}" stroke-width="1.8" stroke-linecap="round"/><path d="M${sx2} ${sy2}L${sx} ${sy}" stroke="${c.x}" stroke-width=".8"/><circle r="2" fill="${c.f}"/><circle r=".8" fill="${c.x}"/><text x="0" y="10.2" text-anchor="middle" font-family="${FT}" font-size="3.6" fill="${c.s}">8·03</text>`;
  },

  calendrier: (c) => {
    let st = "";
    for (const [x, y, r] of [[-11, -15.5, 3.6], [0, -18, 4.2], [11, -15.5, 3.6]]) st += `<path d="${starPath(x, y, r, r * 0.42, 5)}" fill="${c.f}" stroke="${c.ln}" stroke-width=".4"/>`;
    return `<rect x="-13" y="-8" width="26" height="25" rx="2" fill="${c.f}" stroke="${c.ln}" stroke-width=".9"/><path d="M-13 -6a2 2 0 0 1 2 -2h22a2 2 0 0 1 2 2v4h-26Z" fill="${c.d}"/><rect x="-8.2" y="-10.5" width="2.6" height="6" rx="1.2" fill="${c.s}" stroke="${c.ln}" stroke-width=".5"/><rect x="5.6" y="-10.5" width="2.6" height="6" rx="1.2" fill="${c.s}" stroke="${c.ln}" stroke-width=".5"/><text x="0" y="14.6" text-anchor="middle" font-family="${FS}" font-size="16" fill="${c.ln}">21</text>${st}`;
  },

  viseur: (c) => {
    let tk = "";
    for (let i = 0; i < 8; i++) if (i % 2) { const [a, b] = pol(0, 0, 13, i * 45), [e, f] = pol(0, 0, 16.5, i * 45); tk += `M${a} ${b}L${e} ${f}`; }
    return `<circle r="15" fill="none" stroke="${c.ln}" stroke-width="4"/><circle r="15" fill="none" stroke="${c.s}" stroke-width="2.6"/><circle r="7.5" fill="none" stroke="${c.s}" stroke-width="1.1"/><path d="M0 -20V-4M0 4V20M-20 0H-4M4 0H20" stroke="${c.ln}" stroke-width="3.2"/><path d="M0 -20V-4M0 4V20M-20 0H-4M4 0H20" stroke="${c.s}" stroke-width="1.9"/><path d="${tk}" stroke="${c.s}" stroke-width="1.2"/><circle r="1.8" fill="${c.x}"/>`;
  },

  elephant: (c) => {
    const body = "M-9.5 -9.5C-4 -15.5 9 -15 14.5 -9C18.5 -5 19 1 17.5 6L17.5 15.5L12.2 15.5L11.6 9.5C6 11 0 11 -3.6 9.4L-3.6 15.5L-9 15.5L-9 7.8C-10.6 6.8 -11.6 5.8 -12.6 6.6L-14 12.2C-14.6 15.4 -18.8 15.4 -19.4 12.4L-17.8 11.8C-17.4 13.4 -16.2 13.2 -16 11.6L-15.6 3C-16.4 -2 -14.6 -7 -9.5 -9.5Z";
    return `<path d="M17.4 -2.5C20.2 -0.5 20.4 3 19.6 5.4" fill="none" stroke="${c.s}" stroke-width="1.3" stroke-linecap="round"/><path d="${body}" fill="${c.f}" stroke="${c.ln}" stroke-width=".9" stroke-linejoin="round"/><path d="M-7.5 -7.5C-1.5 -10 3 -5 1.2 1.5C0 5.5 -4.5 6.5 -7.6 3.8C-8.8 0.5 -9.2 -4 -7.5 -7.5Z" fill="${c.d}" stroke="${c.ln}" stroke-width=".8"/><circle cx="-11.2" cy="-3.2" r="1.1" fill="${c.ln}"/><path d="M-13.4 4.6C-15.6 6.8 -18 6.6 -19.2 5.2" fill="none" stroke="${c.x}" stroke-width="1.5" stroke-linecap="round"/><path d="M-15 1C-14.2 3 -13 3.8 -12 3.6" fill="none" stroke="${c.ln}" stroke-width=".6"/>`;
  },

  sablier: (c) => `<rect x="-12" y="-19" width="24" height="4.4" rx="1.6" fill="${c.f}" stroke="${c.ln}" stroke-width=".7"/><rect x="-12" y="14.6" width="24" height="4.4" rx="1.6" fill="${c.f}" stroke="${c.ln}" stroke-width=".7"/><rect x="-10.6" y="-14.6" width="2.4" height="29.2" fill="${c.s}" stroke="${c.ln}" stroke-width=".5"/><rect x="8.2" y="-14.6" width="2.4" height="29.2" fill="${c.s}" stroke="${c.ln}" stroke-width=".5"/><path d="M-6.2 -14.6C-6.2 -6 -1.4 -3 -1.4 0C-1.4 3 -6.2 6 -6.2 14.6M6.2 -14.6C6.2 -6 1.4 -3 1.4 0C1.4 3 6.2 6 6.2 14.6" fill="none" stroke="${c.s}" stroke-width="1.3"/><path d="M-2.2 -4.2H2.2L0 -1.4Z" fill="${c.f}"/><path d="M0 -1V12" stroke="${c.f}" stroke-width=".8" stroke-dasharray="1.2 1"/><path d="M-5.8 14.4C-4.6 8 4.6 8 5.8 14.4Z" fill="${c.f}" stroke="${c.ln}" stroke-width=".5"/>`,

  belier: (c) => {
    const horn = `M3.5 -9C9 -16.5 19 -14 19 -5C19 1.6 12.4 4.2 10 0C8.4 -3 11.4 -5.6 13.4 -3.4`;
    const ear = `M-6.4 0C-10 0.6 -13 2.6 -14.6 5C-11.6 5.8 -8.4 4.6 -6.2 3Z`;
    const h = (sx) => `<g transform="scale(${sx} 1)"><path d="${ear}" fill="${c.d}" stroke="${c.ln}" stroke-width=".6"/><path d="${horn}" fill="none" stroke="${c.ln}" stroke-width="6.2" stroke-linecap="round"/><path d="${horn}" fill="none" stroke="${c.s}" stroke-width="4.6" stroke-linecap="round"/><path d="${horn}" fill="none" stroke="${c.ln}" stroke-width="4.6" stroke-dasharray=".7 2" opacity=".6"/></g>`;
    return h(1) + h(-1) + `<path d="M0 -10.5C6 -10.5 7.6 -4 6.6 2C5.6 8 3.6 15.6 0 17.6C-3.6 15.6 -5.6 8 -6.6 2C-7.6 -4 -6 -10.5 0 -10.5Z" fill="${c.f}" stroke="${c.ln}" stroke-width=".8"/><path d="M-4 -9C-2.4 -11.4 2.4 -11.4 4 -9C2 -7.8 -2 -7.8 -4 -9Z" fill="${c.d}"/><path d="M-3.4 -1.6l-2 1M3.4 -1.6l2 1" stroke="${c.ln}" stroke-width="1.5" stroke-linecap="round"/><path d="M-2 13.2c.6 .8 1.4 .8 2 0c.6 .8 1.4 .8 2 0" fill="none" stroke="${c.ln}" stroke-width=".8"/><path d="M0 -6V9" stroke="${c.ln}" stroke-width=".5" opacity=".5"/>`;
  },

  dossiers: (c) => {
    const fo = (x, y, r, front) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-14 -8.5h8.5l2 2.6H14v15.4h-28Z" fill="${c.f}" stroke="${c.ln}" stroke-width=".9" stroke-linejoin="round"/>${front ? `<path d="M-14 -3.4H14" stroke="${c.ln}" stroke-width=".7"/><path d="M-10 1.6h12M-10 4.8h8" stroke="${c.ln}" stroke-width=".9" opacity=".8"/><rect x="5" y="0" width="6.6" height="5.4" rx=".6" fill="${c.x}" stroke="${c.ln}" stroke-width=".5" transform="rotate(-10 8.3 2.7)"/>` : ""}</g>`;
    return fo(-1.5, -8.5, -9, false) + fo(1.5, -2.5, 6, false) + fo(0, 5, -2, true);
  },

  lune: (c) => {
    // croissant : cercle (−3,−1,R14) privé du cercle (3.5,−5,R11.5)
    const [ax, ay, ar, bx, by, br] = [-3, 0, 14, 3.4, -4.2, 11.6];
    const dx = bx - ax, dy = by - ay, dd = Math.hypot(dx, dy);
    const a = (ar * ar - br * br + dd * dd) / (2 * dd), hh = Math.sqrt(ar * ar - a * a);
    const px = ax + (a * dx) / dd, py = ay + (a * dy) / dd;
    const p1 = [r2(px + (hh * dy) / dd), r2(py - (hh * dx) / dd)], p2 = [r2(px - (hh * dy) / dd), r2(py + (hh * dx) / dd)];
    const moon = `M${P(p1)}A${ar} ${ar} 0 1 1 ${P(p2)}A${br} ${br} 0 0 0 ${P(p1)}Z`;
    let st = "";
    for (const [x, y, r] of [[11, -12, 4.4], [15.5, 3, 2.8], [6.5, 13, 2.2], [-2, -17.5, 1.8]]) st += `<path d="${starPath(x, y, r, r * 0.4, 5, 8)}" fill="${c.f}" stroke="${c.ln}" stroke-width=".35"/>`;
    return `<path d="${moon}" fill="${c.f}" stroke="${c.ln}" stroke-width=".8"/><path d="M-12 5.5c1.4 1.6 3.4 1.6 4.8 .2" fill="none" stroke="${c.ln}" stroke-width=".9" stroke-linecap="round"/>${st}<circle cx="17" cy="-7" r=".7" fill="${c.f}"/><circle cx="2" cy="18" r=".6" fill="${c.f}"/>`;
  },

  soleilTasse: (c) => {
    let rays = "";
    for (let i = -4; i <= 4; i++) { const [a, b] = pol(0, -2, 11.6, i * 21), [e, f] = pol(0, -2, 17, i * 21); rays += `M${a} ${b}L${e} ${f}`; }
    return `<path d="${rays}" stroke="${c.s}" stroke-width="1.9" stroke-linecap="round"/><path d="M-9.4 -2A9.4 9.4 0 0 1 9.4 -2Z" fill="${c.x}" stroke="${c.ln}" stroke-width=".7"/><path d="M-18 -2H18" stroke="${c.s}" stroke-width="1.2"/><path d="M7.5 3.2C13.4 2.6 13.6 10.4 6.2 10.8" fill="none" stroke="${c.ln}" stroke-width="3.6"/><path d="M7.5 3.2C13.4 2.6 13.6 10.4 6.2 10.8" fill="none" stroke="${c.s}" stroke-width="2.2"/><path d="M-10 1.4H8.4V3C8.4 10 4.6 14 -0.8 14C-6.2 14 -10 10 -10 3Z" fill="${c.f}" stroke="${c.ln}" stroke-width=".9"/><path d="M-10 4H8.4" stroke="${c.ln}" stroke-width=".6" opacity=".6"/><path d="M-16 15.2H14.4C12.4 18.6 -14 18.6 -16 15.2Z" fill="${c.f}" stroke="${c.ln}" stroke-width=".8"/>`;
  },

  cle: (c) => `<g transform="rotate(-42)"><path d="M-19.5 0a7.4 7.4 0 1 0 14.8 0a7.4 7.4 0 1 0 -14.8 0ZM-15.4 0a3.3 3.3 0 1 1 6.6 0a3.3 3.3 0 1 1 -6.6 0Z" fill="${c.f}" fill-rule="evenodd" stroke="${c.ln}" stroke-width=".8"/><path d="M-5 -1.9H18V1.9H-5Z" fill="${c.f}" stroke="${c.ln}" stroke-width=".8"/><path d="M10 1.9H18V9.6H15.4V6.6H13.4V9.4H10Z" fill="${c.f}" stroke="${c.ln}" stroke-width=".8" stroke-linejoin="round"/><rect x="-4.6" y="-3.6" width="2.6" height="7.2" rx="1" fill="${c.s}" stroke="${c.ln}" stroke-width=".6"/><rect x="-0.6" y="-3" width="1.8" height="6" rx=".8" fill="${c.s}" stroke="${c.ln}" stroke-width=".5"/></g>`,

  rose: (c) => {
    let s = "";
    const pt = (a, R, w, light, dark) => {
      const T = pol(0, 0, R, a), L = pol(0, 0, w, a - 45), Rr = pol(0, 0, w, a + 45);
      return `<path d="M0 0L${P(L)}L${P(T)}Z" fill="${light}" stroke="${c.ln}" stroke-width=".35"/><path d="M0 0L${P(T)}L${P(Rr)}Z" fill="${dark}" stroke="${c.ln}" stroke-width=".35"/>`;
    };
    for (let i = 0; i < 4; i++) s += pt(45 + i * 90, 12, 3.6, c.f, c.d);
    s += `<circle r="9.2" fill="none" stroke="${c.s}" stroke-width="1"/>`;
    for (let i = 0; i < 4; i++) s += pt(i * 90, 19.5, 4.6, i === 0 ? c.x : c.f, c.d);
    return s + `<circle r="2.2" fill="${c.s}" stroke="${c.ln}" stroke-width=".5"/>`;
  },

  champagne: (c) => {
    const flute = (x, r) => `<g transform="translate(${x} 3) rotate(${r})"><path d="M-4.2 -17H4.2C4.6 -8 3.2 -3.2 0 -2.4C-3.2 -3.2 -4.6 -8 -4.2 -17Z" fill="${c.f}" stroke="${c.ln}" stroke-width=".8"/><path d="M-4 -11.4H4" stroke="${c.ln}" stroke-width=".6"/><path d="M-0.8 -2.6H0.8V10H-0.8Z" fill="${c.s}"/><ellipse cx="0" cy="10.6" rx="4.6" ry="1.5" fill="${c.f}" stroke="${c.ln}" stroke-width=".6"/><circle cx="-1.2" cy="-7" r=".7" fill="${c.ln}"/><circle cx="1" cy="-9.4" r=".55" fill="${c.ln}"/><circle cx="-.2" cy="-5" r=".5" fill="${c.ln}"/></g>`;
    const sp = `<path d="M0 -21.5L1.2 -17.8L4.8 -16.8L1.2 -15.8L0 -12.2L-1.2 -15.8L-4.8 -16.8L-1.2 -17.8Z" fill="${c.x}" stroke="${c.ln}" stroke-width=".4"/>`;
    return flute(-6.4, -16) + flute(6.4, 16) + sp + `<path d="M-9 -17l-2.4 -2M9 -17l2.4 -2M-6.2 -20.4l-.8 -1.6M6.2 -20.4l.8 -1.6" stroke="${c.s}" stroke-width=".9" stroke-linecap="round"/>`;
  },

  coeur: (c) => {
    const h = "M0 13C-8 8 -15 2.4 -15 -4.4C-15 -9.8 -10.8 -12.8 -7 -12.8C-3.6 -12.8 -1 -10.4 0 -7.6C1 -10.4 3.6 -12.8 7 -12.8C10.8 -12.8 15 -9.8 15 -4.4C15 2.4 8 8 0 13Z";
    return `<path d="M-19 10.5L-6 3" stroke="${c.ln}" stroke-width="2.6"/><path d="M-19 10.5L-6 3" stroke="${c.s}" stroke-width="1.4"/><path d="M-20.6 9.2L-17 6.6L-17.6 9.8ZM-19.4 12.6L-15.6 10.2L-18.4 9.4Z" fill="${c.s}" stroke="${c.ln}" stroke-width=".4"/><path d="${h}" fill="${c.x}" stroke="${c.ln}" stroke-width="1"/><path d="M-11 -6.4C-11 -9 -9 -10.4 -7 -10.4" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.4" stroke-linecap="round"/><path d="M6 -3L17 -9.4" stroke="${c.ln}" stroke-width="2.6"/><path d="M6 -3L17 -9.4" stroke="${c.s}" stroke-width="1.4"/><path d="M15.6 -12L21 -11.4L17.8 -7.2Z" fill="${c.f}" stroke="${c.ln}" stroke-width=".5"/>`;
  },

  pli: (c) => `<path d="M-15 -8.5L0 -19.5L15 -8.5Z" fill="${c.d}" stroke="${c.ln}" stroke-width=".8" stroke-linejoin="round"/><path d="M-11 4V-12.5H11V4Z" fill="${c.s}" stroke="${c.ln}" stroke-width=".7"/><path d="M-7.4 -8.6H7.4M-7.4 -5.2H7.4M-7.4 -1.8H4" stroke="${c.ln}" stroke-width=".9" opacity=".75"/><path d="M-15 -8.5L0 3L15 -8.5V14H-15Z" fill="${c.f}" stroke="${c.ln}" stroke-width=".9" stroke-linejoin="round"/><path d="M-15 14L-3.4 .6M15 14L3.4 .6" stroke="${c.ln}" stroke-width=".7" opacity=".7"/><circle cy="4.4" r="4.6" fill="${c.d}" stroke="${c.ln}" stroke-width=".8"/><circle cy="4.4" r="2.7" fill="none" stroke="${c.s}" stroke-width=".8"/>`,

  astre: (c) => {
    const st = (x, y, R, r) => "M" + Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r : R; return (x + Math.cos(a) * q).toFixed(2) + " " + (y + Math.sin(a) * q).toFixed(2); }).join("L") + "Z";
    return `<path d="${st(0, 1.5, 13, 5.6)}" fill="${c.f}" stroke="${c.ln}" stroke-width=".9" stroke-linejoin="round"/><path d="${st(0, 1.5, 7.5, 3.2)}" fill="none" stroke="${c.ln}" stroke-width=".5" opacity=".7"/><path d="${st(-12, -11, 3.6, 1.5)}" fill="${c.f}" stroke="${c.ln}" stroke-width=".5"/><path d="${st(12.5, -9, 2.8, 1.2)}" fill="${c.f}" stroke="${c.ln}" stroke-width=".5"/><path d="${st(11, 13, 2.4, 1)}" fill="${c.f}" stroke="${c.ln}" stroke-width=".5"/>`;
  },
  bourse: (c) => `<circle cx="12.5" cy="13.5" r="5.4" fill="${c.f}" stroke="${c.ln}" stroke-width=".7"/><circle cx="12.5" cy="13.5" r="3.6" fill="none" stroke="${c.ln}" stroke-width=".5" opacity=".7"/><path d="M-5.4 -11.4C-7 -14 -10 -16.2 -7.8 -17.6C-5.6 -18.6 -2.2 -16.4 0 -15.2C2.2 -16.4 5.6 -18.6 7.8 -17.6C10 -16.2 7 -14 5.4 -11.4Z" fill="${c.d}" stroke="${c.ln}" stroke-width=".7"/><path d="M-5.6 -8.6C-15.4 -4 -17 6 -14 11C-11 15.8 11 15.8 13.4 11C16.4 6 15.4 -4 5.6 -8.6Z" fill="${c.f}" stroke="${c.ln}" stroke-width=".9"/><rect x="-6.2" y="-11.8" width="12.4" height="3.6" rx="1.5" fill="${c.s}" stroke="${c.ln}" stroke-width=".6"/><text x="-0.4" y="9.4" text-anchor="middle" font-family="${FS}" font-size="15" fill="${c.ln}">€</text>`,

  coffre: (c) => {
    let tk = "";
    for (let i = 0; i < 12; i++) { const [a, b] = pol(2, 1.5, 5.2, i * 30), [e, f] = pol(2, 1.5, 6.4, i * 30); tk += `M${a} ${b}L${e} ${f}`; }
    return `<rect x="-15.5" y="-14" width="31" height="28.5" rx="2.4" fill="${c.f}" stroke="${c.ln}" stroke-width=".9"/><rect x="-12.6" y="-11.2" width="25.2" height="22.8" rx="1.4" fill="${c.d}" stroke="${c.ln}" stroke-width=".7"/><rect x="-12.6" y="-11.2" width="25.2" height="22.8" rx="1.4" fill="none" stroke="${c.s}" stroke-width=".5" transform="translate(.5 .5)" opacity=".7"/><circle cx="2" cy="1.5" r="6.6" fill="${c.f}" stroke="${c.ln}" stroke-width=".8"/><path d="${tk}" stroke="${c.ln}" stroke-width=".6"/><circle cx="2" cy="1.5" r="2.4" fill="${c.s}" stroke="${c.ln}" stroke-width=".6"/><path d="M2 1.5L2 -3" stroke="${c.ln}" stroke-width="1"/><rect x="-10.4" y="-4.4" width="2.8" height="11.8" rx="1.2" fill="${c.s}" stroke="${c.ln}" stroke-width=".6"/><path d="M15.5 -9V-5M15.5 5V9" stroke="${c.ln}" stroke-width="2"/><path d="M-12 14.5V17.4M12 14.5V17.4" stroke="${c.ln}" stroke-width="2.4"/><path d="${starPath(-7.4, -7.4, 3, 1.25, 5)}" fill="${c.x}" stroke="${c.ln}" stroke-width=".35"/>`;
  },

  main: (c) => {
    const fing = [["M-6 3L6.4 -9.4", 4.6], ["M-3.6 6.2L9.6 -5", 4.4], ["M-4 9.4L4 4.6", 4], ["M-6 11.8L0.6 8.8", 3.6]];
    let o = `<circle cx="12.6" cy="-12" r="6" fill="${c.x}" stroke="${c.ln}" stroke-width=".8"/><circle cx="12.6" cy="-12" r="4.2" fill="none" stroke="${c.ln}" stroke-width=".5" opacity=".7"/><text x="12.6" y="-9.4" text-anchor="middle" font-family="${FS}" font-size="7" fill="${c.ln}">€</text>`;
    o += `<path d="M-20 17L-13.4 10.4L-8.4 15.4L-15 22Z" fill="${c.d}" stroke="${c.ln}" stroke-width=".8"/>`;
    o += `<ellipse cx="-8.4" cy="7.4" rx="7.4" ry="6.4" transform="rotate(-40 -8.4 7.4)" fill="${c.f}" stroke="${c.ln}" stroke-width=".9"/>`;
    for (const [d, w] of fing) o += `<path d="${d}" stroke="${c.ln}" stroke-width="${w + 1.4}" stroke-linecap="round"/><path d="${d}" stroke="${c.s}" stroke-width="${w}" stroke-linecap="round"/>`;
    o += `<path d="M-12 3.4L-9.6 -4.4" stroke="${c.ln}" stroke-width="5.6" stroke-linecap="round"/><path d="M-12 3.4L-9.6 -4.4" stroke="${c.s}" stroke-width="4.2" stroke-linecap="round"/>`;
    o += `<ellipse cx="-8.4" cy="7.4" rx="5" ry="3.6" transform="rotate(-40 -8.4 7.4)" fill="${c.f}"/>`;
    return o;
  },
};

/* --- Formes de médailles : contour (pour ombre, clip, écrin) --- */
function heartPath(cx, cy, s) {
  const p = (x, y) => `${r2(cx + x * s)} ${r2(cy + y * s)}`;
  return `M${p(0, 30)}C${p(-18, 19)} ${p(-31, 6)} ${p(-31, -8)}C${p(-31, -21)} ${p(-21, -28)} ${p(-13, -28)}C${p(-6, -28)} ${p(-1.5, -23)} ${p(0, -17)}C${p(1.5, -23)} ${p(6, -28)} ${p(13, -28)}C${p(21, -28)} ${p(31, -21)} ${p(31, -8)}C${p(31, 6)} ${p(18, 19)} ${p(0, 30)}Z`;
}
function crossPath(cx, cy, R, r, notch, flare = 24) {
  let d = "";
  for (let i = 0; i < 4; i++) {
    const a = i * 90;
    const pts = [pol(cx, cy, r, a - 18), pol(cx, cy, R, a - flare)];
    if (notch) pts.push(pol(cx, cy, R * notch, a));
    pts.push(pol(cx, cy, R, a + flare), pol(cx, cy, r, a + 18));
    d += (i ? "L" : "M") + pts.map(P).join("L");
  }
  return d + "Z";
}
function patteePath(cx, cy, R, r) {
  let d = "";
  for (let i = 0; i < 4; i++) {
    const a = i * 90;
    const a1 = pol(cx, cy, r, a - 40), b1 = pol(cx, cy, R, a - 25), b2 = pol(cx, cy, R, a + 25), a2 = pol(cx, cy, r, a + 40);
    const q1 = pol(cx, cy, R * 0.5, a - 7), q2 = pol(cx, cy, R * 0.5, a + 7);
    d += `${i ? "L" : "M"}${P(a1)}Q${P(q1)} ${P(b1)}A${R} ${R} 0 0 1 ${P(b2)}Q${P(q2)} ${P(a2)}`;
  }
  return d + "Z";
}
function scallopPath(cx, cy, R, n, depth) {
  let d = "";
  for (let i = 0; i < n; i++) {
    const a0 = (i * 360) / n, a1 = ((i + 1) * 360) / n;
    const p0 = pol(cx, cy, R - depth, a0), p1 = pol(cx, cy, R - depth, a1);
    const r = r2(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) * 0.56);
    d += `${i ? "" : `M${P(p0)}`}A${r} ${r} 0 0 1 ${P(p1)}`;
  }
  return d + "Z";
}
function sunPath(cx, cy, R1, R2, r, n) {
  let d = "";
  for (let i = 0; i < 2 * n; i++) {
    const rr = i % 2 ? r : (i / 2) % 2 ? R2 : R1;
    d += (i ? "L" : "M") + P(pol(cx, cy, rr, (i * 180) / n));
  }
  return d + "Z";
}
function compassPath(cx, cy, R, Rp) {
  // disque + 4 pointes cardinales
  const pts = [];
  for (let i = 0; i < 4; i++) {
    const a = i * 90;
    pts.push(pol(cx, cy, R, a - 16), pol(cx, cy, Rp, a), pol(cx, cy, R, a + 16));
  }
  let d = `M${P(pts[0])}`;
  for (let i = 0; i < 4; i++) {
    d += `L${P(pts[i * 3 + 1])}L${P(pts[i * 3 + 2])}`;
    const nx = pts[((i + 1) % 4) * 3];
    d += `A${R} ${R} 0 0 1 ${P(nx)}`;
  }
  return d + "Z";
}
function rrectPath(x, y, w, h, r) {
  return `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
}
const ovalPath = (cx, cy, rx, ry) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;

/* --- Fiches des médailles --- */
const RIB = {
  kraft:   [["#5b3a1e", 1.2], ["#c49a5a", 4], ["#b3261e", 2], ["#c49a5a", 4], ["#5b3a1e", 1.2]],
  bleu:    [["#1f3a5f", 3], ["#f4ecd8", 1], ["#1f3a5f", 1.4], ["#f4ecd8", 1], ["#1f3a5f", 3]],
  rougeOr: [["#d4a62a", 1], ["#b3261e", 2.4], ["#f3d27a", 0.6], ["#b3261e", 2.4], ["#d4a62a", 1]],
  vertB:   [["#2f6b3a", 3], ["#f4ecd8", 1], ["#2f6b3a", 2], ["#f4ecd8", 1], ["#2f6b3a", 3]],
  vertOr:  [["#2f6b3a", 2], ["#d4a62a", 1], ["#2f6b3a", 3.4], ["#d4a62a", 1], ["#2f6b3a", 2]],
  noirR:   [["#171411", 2], ["#b3261e", 1], ["#171411", 1.4], ["#b3261e", 1], ["#171411", 2]],
  gris:    [["#5f6b78", 1.4], ["#aab6c2", 3], ["#e8eef2", 1.2], ["#aab6c2", 3], ["#5f6b78", 1.4]],
  glace:   [["#d8ecf8", 1.6], ["#5d8fb8", 1.2], ["#ffffff", 2.4], ["#5d8fb8", 1.2], ["#d8ecf8", 1.6]],
  bordeau: [["#4a1f0b", 1.4], ["#8e2436", 3.2], ["#c49a5a", 1], ["#8e2436", 3.2], ["#4a1f0b", 1.4]],
  dossier: [["#26201a", 1], ["#d6b47a", 3], ["#26201a", 0.7], ["#d6b47a", 3], ["#26201a", 1]],
  nuit:    [["#0b1226", 2], ["#1f3a5f", 2], ["#c9d1da", 0.6], ["#1f3a5f", 2], ["#0b1226", 2]],
  aube:    [["#d0661c", 1.6], ["#f3c64a", 2.2], ["#fff1c6", 0.8], ["#f3c64a", 2.2], ["#d0661c", 1.6]],
  pourpre: [["#6a1424", 2.6], ["#f4ecd8", 0.8], ["#6a1424", 1.2], ["#f4ecd8", 0.8], ["#6a1424", 2.6]],
  arcEnCiel: [["#b3261e", 1.6], ["#d4a62a", 1.6], ["#2f6b3a", 1.6], ["#1f3a5f", 1.6], ["#2f6b3a", 0], ["#b3261e", 0]],
  nouvelAn: [["#d4a62a", 0.8], ["#171411", 2.4], ["#d4a62a", 1.4], ["#171411", 2.4], ["#d4a62a", 0.8]],
  rose:    [["#8e1b15", 1.4], ["#e7869a", 2.6], ["#b3261e", 2], ["#e7869a", 2.6], ["#8e1b15", 1.4]],
  archives: [["#3a2514", 1.4], ["#8a6634", 2.2], ["#d4a62a", 0.9], ["#8a6634", 2.2], ["#3a2514", 1.4]],
  argent:  [["#2f6b3a", 2.4], ["#d4a62a", 0.8], ["#2f6b3a", 2.6], ["#d4a62a", 0.8], ["#2f6b3a", 2.4]],
  royal:   [["#d4a62a", 0.8], ["#1f3a5f", 2], ["#f3d27a", 0.5], ["#b3261e", 2.6], ["#f3d27a", 0.5], ["#1f3a5f", 2], ["#d4a62a", 0.8]],
  voleur:  [["#3e4a3a", 1.6], ["#7d8a6a", 2], ["#c49a5a", 0.8], ["#7d8a6a", 2], ["#3e4a3a", 1.6]],
};
RIB.arcEnCiel = [["#1f3a5f", 1.4], ["#2f6b3a", 1.4], ["#d4a62a", 1.4], ["#b3261e", 1.6], ["#d4a62a", 1.4], ["#2f6b3a", 1.4], ["#1f3a5f", 1.4]];

const MSPEC = {
  premiere:     { shape: "round",   metal: "bronze",   field: "mat",    motif: "loupe",        ribbon: "kraft", beads: true },
  premier_coup: { shape: "hex",     metal: "silver",   field: "mat",    motif: "cible",        ribbon: "bleu" },
  infaillible:  { shape: "star8",   metal: "gold",     field: "red",    motif: "cibleLaurier", ribbon: "rougeOr" },
  ponctuelle:   { shape: "watch",   metal: "silver",   field: "ivory",  motif: "horloge",      ribbon: "vertB", ink: true },
  assidue:      { shape: "maltese", metal: "bronze",   field: "green",  motif: "calendrier",   ribbon: "vertOr", disc: "kraft", ink: true },
  tireuse:      { shape: "notched", metal: "gunmetal", field: "mat",    motif: "viseur",       ribbon: "noirR" },
  elephant:     { shape: "oval",    metal: "silver",   field: "blue",   motif: "elephant",     ribbon: "gris" },
  sang_froid:   { shape: "star6",   metal: "steel",    field: "ice",    motif: "sablier",      ribbon: "glace" },
  tenace:       { shape: "star5",   metal: "copper",   field: "mat",    motif: "belier",       ribbon: "bordeau" },
  rattrapage:   { shape: "rect",    metal: "brass",    field: "kraft",  motif: "dossiers",     ribbon: "dossier", ink: true },
  noctambule:   { shape: "round",   metal: "silver",   field: "night",  motif: "lune",         ribbon: "nuit", stars: true },
  leve_tot:     { shape: "sun",     metal: "brass",    field: "orange", motif: "soleilTasse",  ribbon: "aube" },
  specialiste:  { shape: "pattee",  metal: "silver",   field: "burgundy", motif: "cle",        ribbon: "pourpre" },
  polyvalente:  { shape: "compass", metal: "silver",   field: "blue",   motif: "rose",         ribbon: "arcEnCiel" },
  reveillon:    { shape: "pearl",   metal: "gold",     field: "black",  motif: "champagne",    ribbon: "nouvelAn" },
  coeur:        { shape: "heart",   metal: "gold",     field: "red",    motif: "coeur",        ribbon: "rose" },
  archiviste:   { shape: "scallop", metal: "bronze",   field: "mat",    motif: "pli",          ribbon: "archives" },
  tresoriere:   { shape: "star8",   metal: "gold",     field: "night",  motif: "astre",        ribbon: "argent" },
  parfait:      { shape: "grand",   metal: "gold",     field: "red",    motif: "coffre",       ribbon: "royal", rosette: true },
  pickpocket:   { shape: "oct",     metal: "copper",   field: "green",  motif: "main",         ribbon: "voleur", glove: true },
};

/** contour extérieur de la médaille + rayon du champ central + échelle du motif */
function shapeOf(sp) {
  switch (sp.shape) {
    case "hex": return { d: polyPath(MX, MY, 30, 6, 0), field: "poly", fs: 0.86, ms: 0.92 };
    case "oct": return { d: polyPath(MX, MY, 29.5, 8, 22.5), field: "poly", fs: 0.86, ms: 0.9 };
    case "oval": return { d: ovalPath(MX, MY, 25, 29.5), field: "poly", fs: 0.86, ms: 0.88 };
    case "rect": return { d: rrectPath(MX - 25, MY - 27, 50, 54, 6), field: "poly", fs: 0.86, ms: 0.92 };
    case "heart": return { d: heartPath(MX, MY + 1, 1.04), field: "poly", fs: 0.84, ms: 0.78, mdy: -3 };
    case "scallop": return { d: scallopPath(MX, MY, 30, 20, 2.4), field: "circle", fr: 22.5, ms: 0.92 };
    case "star5": return { d: starPath(MX, MY + 1, 32, 15.5, 5), star: [32, 15.5, 5, 0], disc: 15.5, ms: 0.62, dy: 1 };
    case "star6": return { d: starPath(MX, MY, 31, 18, 6), star: [31, 18, 6, 0], disc: 17.5, ms: 0.68 };
    case "star8": return { d: sunPath(MX, MY, 31, 25, 19, 16), star8: true, disc: 18, ms: 0.78 };
    case "grand": return { d: circ(MX, MY, 33.5), grand: true, disc: 18, ms: 0.7 };
    case "maltese": return { d: crossPath(MX, MY, 31, 7, 0.74, 26), cross: true, disc: 15, ms: 0.64 };
    case "pattee": return { d: patteePath(MX, MY, 31, 9), cross: true, disc: 15, ms: 0.66 };
    case "sun": return { d: sunPath(MX, MY, 31, 27.5, 23.5, 16), sun: true, field: "circle", fr: 19, ms: 0.8 };
    case "compass": return { d: compassPath(MX, MY, 25.5, 32), field: "circle", fr: 21, ms: 0.86 };
    default: return { d: circ(MX, MY, 29), field: "circle", fr: 22.5, ms: 0.94 };
  }
}

function ribbonSVG(K, stripes, m, rosette) {
  const M = METALS[m];
  const x0 = 34, x1 = 66, y0 = 4, yb = 33, tip = 41;
  const shape = `M${x0} ${y0}H${x1}V${yb}L50 ${tip}L${x0} ${yb}Z`;
  const cp = K.clip("rib", `<path d="${shape}"/>`);
  const tot = stripes.reduce((a, s) => a + s[1], 0);
  let x = x0, st = "";
  for (const [col, w] of stripes) {
    const ww = ((x1 - x0) * w) / tot;
    if (ww > 0) st += `<rect x="${r2(x)}" y="${y0}" width="${r2(ww + 0.25)}" height="${tip - y0}" fill="${col}"/>`;
    x += ww;
  }
  const shade = K.lin("ribsh", [[0, "#000", 0.42], [0.18, "#000", 0.05], [0.36, "#fff", 0.2], [0.55, "#fff", 0], [0.85, "#000", 0.12], [1, "#000", 0.45]], [0, 0, 1, 0]);
  const vshade = K.lin("ribv", [[0, "#000", 0.35], [0.12, "#000", 0], [0.75, "#000", 0], [1, "#000", 0.35]], [0, 0, 0, 1]);
  let s = `<path d="${shape}" transform="translate(1.2 1.8)" fill="#000" opacity=".3"/>`;
  s += `<g clip-path="${cp}">${st}<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${tip - y0}" fill="${shade}"/><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${tip - y0}" fill="${vshade}"/>`;
  // côtes du gros-grain
  let rib = "";
  for (let y = y0 + 2; y < tip; y += 1.6) rib += `M${x0} ${r2(y)}H${x1}`;
  s += `<path d="${rib}" stroke="#000" stroke-width=".35" opacity=".13"/>`;
  s += `<path d="M${x0} ${yb}L50 ${tip}L${x1} ${yb}" fill="none" stroke="#000" stroke-width="1.4" opacity=".25"/></g>`;
  if (rosette) {
    const g = K.rad("ros", [[0, "#ff8f7f"], [0.55, "#b3261e"], [1, "#5a0e09"]], { cx: 0.4, cy: 0.35, r: 0.7 });
    let pl = "";
    for (let i = 0; i < 16; i++) { const [x, y] = pol(50, 20, 6.4, i * 22.5); pl += `M50 20L${x} ${y}`; }
    s += `<circle cx="50.6" cy="21" r="7" fill="#000" opacity=".35"/><circle cx="50" cy="20" r="7" fill="${g}"/><path d="${pl}" stroke="#5a0e09" stroke-width=".45" opacity=".7"/><circle cx="50" cy="20" r="2.4" fill="${K.metal(m, "f")}" stroke="${M.deep}" stroke-width=".3"/>`;
  }
  // agrafe
  s += `<rect x="${x0 - 2}" y="1.4" width="${x1 - x0 + 4}" height="5.4" rx="1.6" fill="${K.metal(m, "v")}" stroke="${M.deep}" stroke-width=".5"/><rect x="${x0 - 1}" y="2" width="${x1 - x0 + 2}" height="1.6" rx=".8" fill="#fff" opacity=".5"/>`;
  return s;
}

function ringSVG(K, m, y) {
  const M = METALS[m];
  return `<ellipse cx="50" cy="${y}" rx="3.6" ry="4.2" fill="none" stroke="${M.deep}" stroke-width="2.6"/><ellipse cx="50" cy="${y}" rx="3.6" ry="4.2" fill="none" stroke="${K.metal(m, "f")}" stroke-width="1.8"/>`;
}

/** motif en relief (ombre, lumière, face) */
function motifRelief(K, sp, tf) {
  const M = METALS[sp.metal], fn = MOTIFS[sp.motif];
  const face = K.umetal(sp.metal, -16, -18, 16, 18, "m");
  if (sp.ink) {
    const ink = "#26201a";
    const c = { f: ink, s: ink, d: "#5b4d3d", ln: ink, x: "#b3261e" };
    const sh = { f: "rgba(255,255,255,.5)", s: "rgba(255,255,255,.5)", d: "rgba(255,255,255,.5)", ln: "rgba(255,255,255,.5)", x: "rgba(255,255,255,.5)" };
    if (sp.motif === "calendrier") Object.assign(c, { f: "#f4ecd8", d: "#b3261e", s: "#8a6634" });
    if (sp.motif === "dossiers") Object.assign(c, { f: "#e9d3a0", s: ink, x: "#b3261e" });
    return `<g ${tf}><g transform="translate(.5 .7)">${fn(sh)}</g>${fn(c)}</g>`;
  }
  const lo = "rgba(0,0,0,.55)", hi = "rgba(255,255,255,.55)";
  const S = { f: lo, s: lo, d: lo, ln: lo, x: lo };
  const H = { f: hi, s: hi, d: hi, ln: hi, x: hi };
  const accent = { cibleLaurier: face, soleilTasse: K.metal("gold", "f"), coeur: K.enamel("red"), rose: ENAMELS.red[1], lune: face, main: K.metal("gold", "f"), coffre: ENAMELS.red[1], champagne: METALS.gold.hi, horloge: "#b3261e", elephant: "#fffaf0", calendrier: face, viseur: ENAMELS.red[1] }[sp.motif] || face;
  const Fc = { f: face, s: face, d: mix(M.mid, M.lo, 0.5), ln: mix(M.lo, M.deep, 0.5), x: accent };
  if (sp.glove) Object.assign(Fc, { f: K.umetal("gunmetal", -16, -18, 16, 18, "g"), s: K.umetal("gunmetal", -16, -18, 16, 18, "g"), d: "#8e1b15", ln: "#0c0f13" });
  return `<g ${tf}><g transform="translate(.7 1.1)">${fn(S)}</g><g transform="translate(-.4 -.5)" opacity=".7">${fn(H)}</g>${fn(Fc)}</g>`;
}

function medalBody(K, sp) {
  const m = sp.metal, M = METALS[m];
  const sh = shapeOf(sp);
  const cy = MY + (sh.dy || 0);
  const fieldFill = sp.field === "mat" ? K.mat(m) : K.enamel(sp.field);
  let s = `<path d="${sh.d}" transform="translate(1.3 2.2)" fill="#000" opacity=".35"/>`;
  let mtf; // transform du motif
  if (sp.shape === "watch") {
    s += `<rect x="46" y="33.6" width="8" height="5.6" rx="1.2" fill="${K.metal(m, "h")}" stroke="${M.deep}" stroke-width=".5"/><path d="M47.4 34.4v4M48.9 34.4v4M50.4 34.4v4M51.9 34.4v4" stroke="${M.lo}" stroke-width=".5"/><rect x="47.6" y="38.4" width="4.8" height="2.4" fill="${K.metal(m, "v")}" stroke="${M.deep}" stroke-width=".4"/>`;
  }

  if (sh.star || sh.grand) {
    const [R, r, n, rot] = sh.star || [32, 20, 8, 0];
    if (sh.grand) {
      // rayons de gloire + laurier vert pour la plus prestigieuse
      for (let i = 0; i < 16; i++) s += ray(MX, MY, i % 2 ? 28 : 33.5, 2.8, i * 22.5 + 11.25, (b) => ramp(m, b * 0.9));
      s += branch({ cx: MX, cy: MY, r: 27, a0: 196, a1: 320, n: 5, L: 8.5, W: 2.8, color: (b) => ramp(m, b), line: M.lo, stem: M.lo, stemW: 0.9 });
      s += branch({ cx: MX, cy: MY, r: 27, a0: 164, a1: 40, n: 5, L: 8.5, W: 2.8, color: (b) => ramp(m, b), line: M.lo, stem: M.lo, stemW: 0.9 });
      s += `<path d="${starPath(MX, MY, 32, 17, 8, 0)}" transform="translate(.6 1)" fill="#000" opacity=".35"/>`;
      s += facetStar(MX, MY, 32, 17, 8, 0, (b) => ramp(m, b), { stroke: M.deep, sw: 0.4 });
      s += facetStar(MX, MY, 27.5, 15, 8, 0, (b) => rampE("blue", b * 0.8));
      for (let i = 0; i < 8; i++) { const [x, y] = pol(MX, MY, 32.2, i * 45); s += `<circle cx="${x}" cy="${y}" r="1.5" fill="${K.metal(m, "f")}" stroke="${M.lo}" stroke-width=".3"/>`; }
    } else {
      s += facetStar(MX, cy, R, r, n, rot, (b) => ramp(m, b), { stroke: M.deep, sw: 0.5 });
    }
    const dr = sh.disc;
    s += `<circle cx="${MX}" cy="${cy}" r="${dr + 0.8}" fill="#000" opacity=".25" transform="translate(.4 .8)"/><circle cx="${MX}" cy="${cy}" r="${dr}" fill="${K.metal(m, "f")}"/>`;
    if (sh.grand) s += pearls(K, MX, cy, dr - 1, 22, 0.75);
    s += `<circle cx="${MX}" cy="${cy}" r="${dr - 1.6 - (sh.grand ? 0.6 : 0)}" fill="${K.metal(m, "r")}"/><circle cx="${MX}" cy="${cy}" r="${dr - 2.6 - (sh.grand ? 0.6 : 0)}" fill="${fieldFill}"/>`;
    mtf = `transform="translate(${MX} ${cy}) scale(${sh.ms})"`;
    s += motifRelief(K, sp, mtf);
    if (sp.field !== "mat") s += `<circle cx="${MX}" cy="${cy}" r="${dr - 2.6 - (sh.grand ? 0.6 : 0)}" fill="${K.gloss()}"/>`;
  } else if (sh.star8) {
    s += `<path d="${sh.d}" fill="${K.metal(m, "f")}"/>`;
    for (let i = 0; i < 16; i++) s += ray(MX, MY, i % 2 ? 25 : 31, 5, i * 22.5, (b) => ramp(m, b));
    s += `<path d="${sh.d}" fill="none" stroke="${M.deep}" stroke-width=".4"/>`;
    const dr = sh.disc;
    s += `<circle cx="${MX}" cy="${MY}" r="${dr + 1}" fill="#000" opacity=".3" transform="translate(.4 .8)"/><circle cx="${MX}" cy="${MY}" r="${dr}" fill="${K.metal(m, "f")}"/>`;
    s += beads(MX, MY, dr - 1.2, 28, 0.5, M.hi, M.lo);
    s += `<circle cx="${MX}" cy="${MY}" r="${dr - 2.4}" fill="${K.metal(m, "r")}"/><circle cx="${MX}" cy="${MY}" r="${dr - 3.4}" fill="${fieldFill}"/>`;
    mtf = `transform="translate(${MX} ${MY}) scale(${sh.ms})"`;
    s += motifRelief(K, sp, mtf);
    s += `<circle cx="${MX}" cy="${MY}" r="${dr - 3.4}" fill="${K.gloss()}"/>`;
  } else if (sh.cross) {
    s += `<path d="${sh.d}" fill="${K.metal(m, "f")}"/>`;
    s += `<path d="${sh.d}" ${at(MX, MY, 0.86)} fill="${K.enamel(sp.field)}"/>`;
    s += `<path d="${sh.d}" ${at(MX, MY, 0.86)} fill="${K.gloss()}" opacity=".35"/>`;
    s += `<path d="${sh.d}" fill="none" stroke="${M.deep}" stroke-width=".5"/>`;
    // rayons d'or entre les bras
    if (sp.shape === "maltese") for (let i = 0; i < 4; i++) s += ray(MX, MY, 22, 5, 45 + i * 90, (b) => ramp(m, b));
    const dr = sh.disc;
    s += `<circle cx="${MX}" cy="${MY}" r="${dr + 0.8}" fill="#000" opacity=".3" transform="translate(.4 .8)"/><circle cx="${MX}" cy="${MY}" r="${dr}" fill="${K.metal(m, "f")}"/><circle cx="${MX}" cy="${MY}" r="${dr - 1.5}" fill="${K.metal(m, "r")}"/>`;
    const df = sp.disc ? K.enamel(sp.disc) : K.mat(m);
    s += `<circle cx="${MX}" cy="${MY}" r="${dr - 2.4}" fill="${df}"/>`;
    mtf = `transform="translate(${MX} ${MY}) scale(${sh.ms})"`;
    s += motifRelief(K, sp, mtf);
  } else {
    // formes pleines : bord, biseau, champ
    if (sh.sun) {
      for (let i = 0; i < 16; i++) s += ray(MX, MY, i % 2 ? 27.5 : 31.5, 6, i * 22.5, (b) => ramp(m, b));
      s += `<circle cx="${MX}" cy="${MY}" r="23.5" fill="${K.metal(m, "f")}"/>`;
    } else {
      s += `<path d="${sh.d}" fill="${K.metal(m, "f")}"/>`;
    }
    s += `<path d="${sh.d}" fill="none" stroke="${M.deep}" stroke-width=".5" opacity=".8"/>`;
    if (sp.shape === "coin") s += `<circle cx="${MX}" cy="${MY}" r="28.1" fill="none" stroke="${M.lo}" stroke-width="1.6" stroke-dasharray=".7 1"/>`;
    if (sh.field === "circle") {
      const fr = sh.fr;
      s += `<circle cx="${MX}" cy="${MY}" r="${fr + 2.4}" fill="${K.metal(m, "r")}"/>`;
      s += `<circle cx="${MX}" cy="${MY}" r="${fr}" fill="${fieldFill}"/>`;
      if (sp.beads || sp.shape === "coin" || sp.shape === "pearl") s += beads(MX, MY, fr - 1.8, 36, 0.55, M.hi, M.lo);
      if (sp.shape === "pearl") s += pearls(K, MX, MY, 26.2, 26, 1.25);
      if (sp.shape === "notched") {
        for (let i = 0; i < 4; i++) {
          const [x1, y1] = pol(MX, MY, 22, i * 90), [x2, y2] = pol(MX, MY, 29, i * 90);
          s += `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${M.deep}" stroke-width="2.4"/><path d="M${x1} ${y1}L${x2} ${y2}" stroke="${ENAMELS.red[2]}" stroke-width="1.2"/>`;
        }
      }
      if (sp.shape === "compass") {
        for (const [a, t] of [[0, "N"], [90, "E"], [180, "S"], [270, "O"]]) {
          const [x, y] = pol(MX, MY, 28.2, a);
          s += `<text x="${x}" y="${r2(y + 1.5)}" text-anchor="middle" font-family="${FS}" font-size="4.4" fill="${M.deep}">${t}</text>`;
        }
      }
    } else {
      s += `<path d="${sh.d}" ${at(MX, MY, 0.92)} fill="${K.metal(m, "r")}"/>`;
      s += `<path d="${sh.d}" ${at(MX, MY, sh.fs)} fill="${fieldFill}"/>`;
    }
    if (sp.stars) {
      for (const [x, y, r] of [[36, 55, 1], [62, 82, 0.8], [40, 84, 0.7], [66, 54, 0.6]]) s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".7"/>`;
    }
    mtf = `transform="translate(${MX} ${MY + (sh.mdy || 0)}) scale(${sh.ms})"`;
    s += motifRelief(K, sp, mtf);
    if (sp.field !== "mat" && !sp.ink) {
      s += sh.field === "circle" ? `<circle cx="${MX}" cy="${MY}" r="${sh.fr}" fill="${K.gloss()}"/>` : `<path d="${sh.d}" ${at(MX, MY, sh.fs)} fill="${K.gloss()}"/>`;
    } else if (sp.ink) {
      s += sh.field === "circle" ? `<circle cx="${MX}" cy="${MY}" r="${sh.fr}" fill="${K.gloss()}" opacity=".7"/>` : `<path d="${sh.d}" ${at(MX, MY, sh.fs)} fill="${K.gloss()}" opacity=".6"/>`;
    }
  }
  s += shine(K, `<path d="${sh.d}"/>`, 100);
  return { s, d: sh.d };
}

/** écrin vide (médaille verrouillée) */
function lockedBody(K, sp, secret) {
  const sh = shapeOf(sp);
  const sl = "rgba(0,0,0,.42)";
  const rib = `M34 4H66V33L50 41L34 33Z`;
  const rec = K.lin("rec", [[0, "#000", 0.55], [0.6, "#000", 0.3], [1, "#fff", 0.06]], [0, 0, 0.4, 1]);
  let s = "";
  // fente du ruban
  s += `<path d="${rib}" fill="${rec}"/><path d="${rib}" transform="translate(.5 .8)" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width=".9"/><path d="${rib}" fill="none" stroke="${sl}" stroke-width=".8"/>`;
  s += `<ellipse cx="50" cy="40" rx="3.6" ry="4.2" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="1.8"/>`;
  // empreinte de la médaille
  s += `<path d="${sh.d}" fill="${rec}"/>`;
  s += `<path d="${sh.d}" transform="translate(.6 1)" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="1.1"/>`;
  s += `<path d="${sh.d}" fill="none" stroke="#000" stroke-opacity=".45" stroke-width="1"/>`;
  s += `<path d="${sh.d}" ${at(MX, MY, 0.8)} fill="none" stroke="#fff" stroke-opacity=".07" stroke-width="1"/>`;
  if (secret) {
    s += `<text x="${MX + 0.5}" y="${MY + 10.8}" text-anchor="middle" font-family="${FS}" font-size="30" fill="#fff" fill-opacity=".2">?</text>`;
    s += `<text x="${MX}" y="${MY + 10}" text-anchor="middle" font-family="${FS}" font-size="30" fill="#000" fill-opacity=".45">?</text>`;
  } else {
    const ghost = (col) => {
      const c = { f: col, s: col, d: col, ln: col, x: col };
      return MOTIFS[sp.motif](c);
    };
    const s2 = (sh.ms || 0.9) * 0.92;
    s += `<g transform="translate(${MX + 0.5} ${MY + 0.8 + (sh.mdy || 0)}) scale(${s2})" opacity=".17">${ghost("#fff")}</g>`;
    s += `<g transform="translate(${MX} ${MY + (sh.mdy || 0)}) scale(${s2})" opacity=".38">${ghost("#000")}</g>`;
  }
  return s;
}

export function medalSVG(id, { size = 96, locked = false, uid } = {}) {
  const info = MEDALS.find((x) => x.id === id) || { id, name: "Médaille inconnue" };
  const sp = MSPEC[id] || { shape: "round", metal: "bronze", field: "mat", motif: "loupe", ribbon: "kraft" };
  const K = kit(uid, "m");
  let body;
  if (locked) {
    body = lockedBody(K, sp, !!info.secret);
  } else {
    body = ribbonSVG(K, RIB[sp.ribbon] || RIB.kraft, sp.metal, sp.rosette) + ringSVG(K, sp.metal, 39.5) + medalBody(K, sp).s;
  }
  const label = locked ? (info.secret ? "Médaille secrète (verrouillée)" : `${info.name} (verrouillée)`) : `Médaille : ${info.name}`;
  return `${svgOpen(`medaille m-${id}${locked ? " locked" : ""}`, size, 100, label)}<defs>${K.out()}</defs>${body}</svg>`;
}
