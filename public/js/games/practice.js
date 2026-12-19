// Essai blanc : contenu neutre, pour ne jamais dévoiler la vraie question (énigme, quiz, mots, photo…)
import { ENIGMES, QUIZ, CHRONO } from "../content/perso.js";

const KEY = "__essai_blanc";
const SAMPLE = {
  enigme: [ENIGMES, {
    title: "Exercice de l'école de police",
    text: "Plus j'ai de gardiens, moins je suis gardé. Plus on me partage, plus je disparais. Qui suis-je ?",
    answers: ["secret", "un secret", "le secret"],
    hint: "Les agents le gardent sous scellé…",
  }],
  quiz: [QUIZ, {
    title: "Interrogatoire d'entraînement",
    questions: [
      { q: "Combien de pattes a une araignée ?", choices: ["6", "8", "10", "12"], answer: 1 },
      { q: "Quelle est la capitale de l'Italie ?", choices: ["Milan", "Venise", "Rome", "Naples"], answer: 2 },
      { q: "Quelle couleur obtient-on avec du bleu et du jaune ?", choices: ["Vert", "Violet", "Orange", "Marron"], answer: 0 },
      { q: "Combien de minutes dans une heure ?", choices: ["30", "60", "90", "100"], answer: 1 },
      { q: "Quel animal miaule ?", choices: ["Le chien", "La vache", "Le chat", "Le canard"], answer: 2 },
    ],
  }],
  chrono: [CHRONO, {
    title: "Reconstitution d'entraînement",
    events: ["Le réveil sonne", "Le café coule", "La porte se ferme", "Le bus arrive", "Le badge bipe au bureau", "La première enquête commence", "Le soleil se couche"],
  }],
};

export function practiceOpts(c) {
  const o = { practice: true };
  if (c.opts?.tune) o.tune = c.opts.tune;
  const s = SAMPLE[c.game];
  // non énumérable : n'apparaît jamais dans l'éditeur du dossier perso ni dans les sauvegardes
  if (s) { Object.defineProperty(s[0], KEY, { value: { ...s[1], todo: false }, enumerable: false, configurable: true, writable: true }); o.set = KEY; }
  return o;
}
