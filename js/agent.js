// Profil d'agent : grade, médailles, records, séries, plis lus, tutoriels vus, épingles du tableau
import { ctx, SCHEDULE, byDay } from "./logic.js";
import { backend } from "./backend.js";
import { GRADES, MEDALS } from "./insignes.js";
import { CHAPTERS, BIRTHDAY, FINALE } from "./content/story.js";
import { TIMEZONE } from "./config.js";
import { today, addDays, realToday } from "./util.js";

export { GRADES, MEDALS };
export const LETTER_IDS = [...CHAPTERS.map((c) => c.letter?.id), BIRTHDAY.letter.id, FINALE.letter?.id].filter(Boolean);

const A = () => ctx.agent || (ctx.agent = {});

// Écriture : optimiste en local + Firestore (merge profond)
function deepMerge(a, b) {
  for (const [k, v] of Object.entries(b)) {
    if (v && typeof v === "object" && !Array.isArray(v)) a[k] = deepMerge(a[k] && typeof a[k] === "object" ? a[k] : {}, v);
    else a[k] = v;
  }
  return a;
}
export function saveAgent(patch) {
  if (ctx.mirror) return Promise.resolve();
  deepMerge(A(), structuredClone(patch));
  return backend.saveAgent(patch).catch((e) => console.warn("agent", e));
}

// ---------- Grade ----------
export function gradeOf(solved) {
  let g = 0;
  GRADES.forEach((x, i) => { if (solved >= x.min) g = i; });
  return g;
}
export function gradeInfo(state = ctx.state) {
  const solved = SCHEDULE.filter((c) => state?.progress?.[c.day]?.success).length;
  const level = gradeOf(solved);
  const next = GRADES[level + 1] || null;
  const cur = GRADES[level];
  const pct = next ? (solved - cur.min) / (next.min - cur.min) : 1;
  return { solved, level, grade: cur, next, pct, left: next ? next.min - solved : 0 };
}

// ---------- Séries (affaires résolues le jour même, jours consécutifs) ----------
export function streaks(state = ctx.state, now = today()) {
  let best = 0, run = 0, current = 0;
  for (const c of SCHEDULE) {
    if (c.day > now) break;
    const p = state?.progress?.[c.day];
    const ok = p?.success && !p.late;
    if (ok) { run++; best = Math.max(best, run); }
    else if (c.day < now) run = 0; // aujourd'hui pas encore fait : la série n'est pas cassée
  }
  current = run;
  return { best, current };
}

// ---------- Heure de Paris ----------
const hourFmt = new Intl.DateTimeFormat("en-GB", { timeZone: TIMEZONE, hour12: false, hour: "2-digit", minute: "2-digit" });
export function parisHour(d = new Date()) {
  const [h, m] = hourFmt.format(d).split(":").map(Number);
  return (h % 24) + m / 60;
}

// ---------- Médailles ----------
const TYPES = [...new Set(SCHEDULE.map((c) => c.game).filter((g) => g !== "finale"))];
export function evalMedals(state = ctx.state, agent = A()) {
  const P = state?.progress || {};
  const won = SCHEDULE.filter((c) => P[c.day]?.success);
  const log = agent.log || {};
  const wins = Object.entries(log).map(([day, l]) => ({ day, ...l, c: byDay[day] })).filter((l) => l.c);
  const firstTry = won.filter((c) => P[c.day].attempts === 1).length;
  const st = streaks(state);
  const got = new Set();
  const add = (id, ok) => ok && got.add(id);
  add("premiere", won.length >= 1);
  add("premier_coup", firstTry >= 5);
  add("infaillible", firstTry >= 20);
  add("ponctuelle", st.best >= 7);
  add("assidue", st.best >= 21);
  add("tireuse", wins.some((l) => (l.c.game === "reflexe" || l.subGame === "reflexe") && l.avgMs && l.avgMs < 250));
  add("elephant", wins.some((l) => (l.c.game === "memoire" || l.subGame === "memoire") && l.errors === 0));
  add("sang_froid", wins.some((l) => !l.noClock && l.leftMs != null && l.totalMs > 0 && l.leftMs < 3000));
  add("tenace", won.some((c) => P[c.day].attempts >= 5));
  add("rattrapage", won.filter((c) => P[c.day].late).length >= 5);
  add("noctambule", wins.some((l) => l.hour != null && l.hour < 5));
  add("leve_tot", wins.some((l) => l.hour != null && l.hour >= 5 && l.hour < 7.5));
  add("specialiste", TYPES.some((t) => { const all = SCHEDULE.filter((c) => c.game === t); return all.length >= 4 && all.every((c) => P[c.day]?.success); }));
  add("polyvalente", TYPES.every((t) => won.some((c) => c.game === t)));
  add("reveillon", P["2026-12-31"]?.success && !P["2026-12-31"].late);
  add("coeur", P["2027-02-14"]?.success && !P["2027-02-14"].late);
  add("archiviste", LETTER_IDS.every((id) => agent.letters?.[id]));
  add("tresoriere", (state?.pot || 0) >= 100);
  add("parfait", won.length === SCHEDULE.length);
  add("pickpocket", (agent.shakes || 0) >= 20);
  return got;
}

// Enregistre les nouvelles médailles (à révéler) ; retourne la liste des nouvelles
export function syncMedals(state = ctx.state) {
  if (!state || !ctx.agent) return [];
  const have = A().medals || {};
  const fresh = [...evalMedals(state)].filter((id) => !have[id]);
  if (!fresh.length) return [];
  const patch = { medals: {} };
  fresh.forEach((id) => (patch.medals[id] = { at: Date.now(), day: today(), seen: false }));
  saveAgent(patch);
  return fresh;
}

// ---------- Fin de partie gagnée : journal (pour médailles / historique / records) ----------
export function recordWin(c, meta = {}, { attempt, late } = {}) {
  const keep = {};
  for (const k of ["avgMs", "bestMs", "errors", "leftMs", "totalMs", "noClock", "moves", "subGame"]) if (meta[k] != null && typeof meta[k] !== "object") keep[k] = meta[k];
  if (meta.sub && typeof meta.sub === "object") for (const k of ["avgMs", "errors"]) if (meta.sub[k] != null) keep[k] = meta.sub[k];
  const patch = { log: { [c.day]: { ...keep, hour: Math.round(parisHour() * 100) / 100, at: Date.now(), attempt: attempt || 1, late: !!late } } };
  // Record par type de jeu : plus de temps restant = mieux (sinon moins d'erreurs)
  const rec = A().records?.[c.game];
  const score = meta.leftMs != null && !meta.noClock ? meta.leftMs : meta.errors != null ? -meta.errors : null;
  let isRecord = false;
  if (score != null && (!rec || score > rec.score)) {
    isRecord = !!rec;
    patch.records = { [c.game]: { score, day: c.day, label: meta.leftMs != null && !meta.noClock ? `${Math.round(meta.leftMs / 100) / 10} s d'avance` : `${meta.errors} erreur${meta.errors > 1 ? "s" : ""}` } };
  }
  saveAgent(patch);
  return { isRecord };
}

// ---------- Divers ----------
export const markLetterRead = (id) => !A().letters?.[id] && saveAgent({ letters: { [id]: Date.now() } });
export const letterRead = (id) => !!A().letters?.[id];
// Dossier 0603 trouvé (6 mars) et scellés rompus (8 → 14 mars)
export const markFound = () => saveAgent({ found0603: Date.now() });
export const found0603 = () => !!A().found0603;
export const breakSeal = (day) => saveAgent({ seals: { [day]: Date.now() } });
export const sealBroken = (day) => !!A().seals?.[day];
export const markSeenGame = (game) => !A().seen?.[game] && saveAgent({ seen: { [game]: Date.now() } });
export const hasSeenGame = (game) => !!A().seen?.[game];
export const markPinned = (days) => { const p = {}; days.forEach((d) => (p[d] = Date.now())); return saveAgent({ pinned: p }); };
export const isPinned = (day) => !!A().pinned?.[day];
export const markRecapRead = (week) => saveAgent({ recaps: { [week]: Date.now() } });
export const recapRead = (week) => !!A().recaps?.[week];
export function addShake() {
  if (ctx.mirror) return 0;
  const n = (A().shakes || 0) + 1;
  A().shakes = n;
  if (n <= 20 && (n % 5 === 0 || n === 20)) saveAgent({ shakes: n });
  return n;
}
export const pref = (k, def = false) => (A().prefs?.[k] ?? def);
export const setPref = (k, v) => saveAgent({ prefs: { [k]: v } });

// ---------- Rapports hebdo : semaines se terminant un dimanche ----------
export function weeks(now = today()) {
  const out = [];
  // 1re semaine : du 25/12 au 03/01 (fusionnée), puis du lundi au dimanche ; dernière : 01/03 → 07/03
  let from = SCHEDULE[0].day, to = "2027-01-03";
  while (from <= SCHEDULE[SCHEDULE.length - 1].day) {
    out.push({ id: to, from, to: to > SCHEDULE[SCHEDULE.length - 1].day ? SCHEDULE[SCHEDULE.length - 1].day : to, end: to });
    from = addDays(to, 1); to = addDays(to, 7);
  }
  // Disponible le dimanche à partir de 18 h (heure de Paris), ou ensuite
  return out.map((w) => ({ ...w, available: now > w.end || (now === w.end && (ctx.simHour ?? parisHour()) >= 18) }));
}

// ---------- Télégrammes ----------
export const boostsFor = (day, type) => (ctx.boosts || []).filter((b) => b.day === day && (!type || b.type === type));
export const lateLifted = (day) => boostsFor(day, "retard").length > 0;

// ---------- Présence (tableau de bord admin) ----------
// Note la visite (au plus toutes les 15 min) : dernière venue + nombre d'ouvertures par jour réel
export function touchVisit() {
  if (ctx.role !== "player") return;
  const now = Date.now();
  if (now - (A().lastSeen || 0) < 15 * 60 * 1000) return;
  const d = realToday();
  saveAgent({ lastSeen: now, visits: { [d]: (A().visits?.[d] || 0) + 1 } });
}
