import { START_DAY, REWARDS } from "./config.js";
import { addDays } from "./util.js";

// Calendrier des affaires : une ligne = un jour, à partir du 25 décembre.
// [jeu, niveau (1-4, 5 = finale), options]
// Les jeux "perso" (enigme, quiz, chrono, taquin) piochent dans js/content/perso.js via la clé `set`.
const PLAN = [
  // — Semaine de Noël —
  ["enigme", 2, { set: "noel" }],      // 25 déc
  ["reflexe", 1],
  ["memoire", 1],
  ["calcul", 1],
  ["filature", 1],
  ["cadenas", 1],
  ["chiffre", 1],                      // 31 déc
  // — Janvier —
  ["quiz", 2, { set: "nous1" }],       // 1 janv
  ["intrus", 1],
  ["labyrinthe", 1],
  ["sequence", 1],
  ["anagramme", 1],
  ["crochetage", 1],
  ["polygraphe", 1],
  ["temoin", 1],
  ["motmystere", 1],
  ["taquin", 1, { set: 0 }],
  ["evasion", 1],
  ["chrono", 2, { set: "histoire1" }],
  ["reflexe", 2],
  ["memoire", 2],
  ["enigme", 2, { set: "e2" }],
  ["cadenas", 2],
  ["filature", 2],
  ["calcul", 2],
  ["chiffre", 2],
  ["intrus", 2],
  ["sequence", 2],
  ["labyrinthe", 2],
  ["quiz", 2, { set: "nous2" }],
  ["crochetage", 2],
  ["anagramme", 2],
  ["temoin", 2],
  ["polygraphe", 2],
  ["motmystere", 2],
  ["evasion", 2],
  ["taquin", 2, { set: 1 }],
  ["enigme", 3, { set: "e3" }],        // 31 janv
  // — Février —
  ["memoire", 3],
  ["cadenas", 3],
  ["chrono", 2, { set: "histoire2" }],
  ["filature", 3],
  ["calcul", 2],
  ["chiffre", 3],
  ["intrus", 3],
  ["sequence", 3],
  ["labyrinthe", 3],
  ["quiz", 2, { set: "nous3" }],
  ["crochetage", 3],
  ["temoin", 3],
  ["anagramme", 2],
  ["enigme", 4, { set: "valentin" }],  // 14 févr
  ["polygraphe", 3],
  ["motmystere", 3],
  ["evasion", 3],
  ["taquin", 3, { set: 2 }],
  ["reflexe", 3],
  ["memoire", 3],
  ["cadenas", 3],
  ["filature", 3],
  ["chiffre", 3],
  ["temoin", 3],
  ["intrus", 3],
  ["sequence", 4],
  ["labyrinthe", 3],
  ["quiz", 3, { set: "nous4" }],       // 28 févr
  // — Mars —
  ["crochetage", 4],
  ["calcul", 3],
  ["anagramme", 3],
  ["evasion", 4],
  ["chrono", 3, { set: "histoire3" }],
  ["motmystere", 4],
  ["enigme", 4, { set: "veille" }],    // 7 mars
  ["finale", 5],                       // 8 mars
];

export const SCHEDULE = PLAN.map(([game, level, opts = {}], i) => ({
  n: i + 1,
  day: addDays(START_DAY, i),
  game,
  level,
  reward: REWARDS[level],
  opts,
}));

export const byDay = Object.fromEntries(SCHEDULE.map((c) => [c.day, c]));
export const MAX_TOTAL = SCHEDULE.reduce((t, c) => t + c.reward, 0);

// Réglages admin par affaire : { "AAAA-MM-JJ": { time: 45000, ... } }
export function applyTuning(days = {}) {
  for (const c of SCHEDULE) {
    const t = days[c.day];
    if (t && Object.keys(t).length) c.opts.tune = t; else delete c.opts.tune;
  }
}
