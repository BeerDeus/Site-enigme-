import reflexe from "./reflexe.js";
import filature from "./filature.js";
import crochetage from "./crochetage.js";
import evasion from "./evasion.js";
import memoire from "./memoire.js";
import sequence from "./sequence.js";
import temoin from "./temoin.js";
import cadenas from "./cadenas.js";
import taquin from "./taquin.js";
import intrus from "./intrus.js";
import calcul from "./calcul.js";
import motmystere from "./motmystere.js";
import anagramme from "./anagramme.js";
import chiffre from "./chiffre.js";
import quiz from "./quiz.js";
import chrono from "./chrono.js";
import labyrinthe from "./labyrinthe.js";
import polygraphe from "./polygraphe.js";
import enigme from "./enigme.js";
import finale from "./finale.js";

export const GAMES = Object.fromEntries(
  [reflexe, filature, crochetage, evasion, memoire, sequence, temoin, cadenas, taquin, intrus, calcul, motmystere, anagramme, chiffre, quiz, chrono, labyrinthe, polygraphe, enigme, finale].map((g) => [g.id, g])
);

// Titre de l'affaire (varie selon les occurrences du jeu)
export function caseTitle(c) {
  const g = GAMES[c.game];
  if (c.opts?.title && !g.perso) return c.opts.title;
  const b = g.brief(c.level, c.opts || {});
  if (b.title) return b.title;
  return g.titles[(c.level - 1) % g.titles.length];
}
