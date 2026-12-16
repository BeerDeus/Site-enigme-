import { START_DAY, REWARDS } from "./config.js";
import { addDays } from "./util.js";
import { DAYS } from "./content/story.js";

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
  ["crochetage", 1],
  ["anagramme", 1],                    // 6 janv (Épiphanie)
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
  ["memoire", 3],                      // 1 févr
  ["cadenas", 3],
  ["chrono", 2, { set: "histoire2" }],
  ["filature", 3],
  ["chiffre", 3],
  ["intrus", 3],
  ["sequence", 3],
  ["quiz", 2, { set: "nous3" }],
  ["crochetage", 3],
  ["temoin", 3],
  ["labyrinthe", 3],
  ["anagramme", 3],
  ["polygraphe", 3],
  ["enigme", 4, { set: "valentin" }],  // 14 févr
  ["motmystere", 3],
  ["evasion", 3],
  ["taquin", 3, { set: 2 }],
  ["reflexe", 3],
  ["calcul", 3],
  ["chiffre", 4],
  ["sequence", 4],
  ["quiz", 3, { set: "nous4" }],
  ["crochetage", 4],
  ["chrono", 3, { set: "histoire3" }],
  ["memoire", 4],
  ["evasion", 4],
  ["motmystere", 4],
  ["enigme", 4, { set: "veille" }],    // 28 févr
  // — Mars —
  ["finale", 5],                       // 1er mars (le 8 mars : ouverture du coffre)
];

// Fil rouge : opts thématiques du jour (titre, histoire, contenu imposé)
export const SCHEDULE = PLAN.map(([game, level, opts = {}], i) => {
  const day = addDays(START_DAY, i);
  const d = DAYS[day] || {};
  return {
    n: i + 1, day, game, level, reward: REWARDS[level],
    opts: { ...opts, ...(d.opts || {}), ...(d.title ? { title: d.title } : {}), ...(d.story ? { story: d.story } : {}) },
    theme: d.theme || null,
  };
});

export const byDay = Object.fromEntries(SCHEDULE.map((c) => [c.day, c]));
export const MAX_TOTAL = SCHEDULE.reduce((t, c) => t + c.reward, 0);

// Réglages admin par affaire : { "AAAA-MM-JJ": { time: 45000, ... } }
export function applyTuning(days = {}) {
  for (const c of SCHEDULE) {
    const t = days[c.day];
    if (t && Object.keys(t).length) c.opts.tune = t; else delete c.opts.tune;
  }
}
