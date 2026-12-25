// ============================================================
//  CONTENU PERSONNEL — valeurs par défaut.
//  Le vrai contenu se remplit dans l'app : Admin → « Dossier perso »
//  (enregistré dans Firestore, il remplace ces exemples au démarrage).
// ============================================================

export let PLAYER_NAME = "Agent Spéciale"; // son surnom (affiché dans l'app)
export let SENDER_NAME = "Le Commissaire"; // signature des messages

// Message d'accueil (premier lancement)
export let WELCOME = `Agent, votre mission commence aujourd'hui. Chaque jour, un nouveau dossier atterrit sur votre bureau. Résolvez-le et la prime tombe dans le coffre. L'enquête doit être bouclée le 1er mars ; le coffre sera ensuite placé sous scellés et ouvert par le juge le 8 mars.`;

// ---------- Énigmes (réponse libre) ----------
// answers : toutes les réponses acceptées (casse/accents ignorés)
export const ENIGMES = {
  noel: {
    todo: true,
    title: "Le cadeau sous le sapin",
    text: "Je suis le premier film que nous avons vu ensemble au cinéma. Quel est mon titre ?",
    answers: ["titre du film"],
    hint: "C'était un soir de pluie…",
  },
  e2: {
    todo: true,
    title: "Le carnet de rendez-vous",
    text: "Dans quelle ville avons-nous passé notre premier week-end à deux ?",
    answers: ["ville"],
    hint: "Il y avait une gare…",
  },
  e3: {
    todo: true,
    title: "Le plat du crime",
    text: "Je suis le plat que tu commandes toujours dans notre restaurant préféré. Qui suis-je ?",
    answers: ["plat"],
    hint: "Ça se mange chaud.",
  },
  valentin: {
    todo: true,
    title: "Saint-Valentin",
    text: "J'ai des aiguilles mais je ne couds pas, je t'ai vu arriver en retard à notre premier rendez-vous… Quelle heure affichais-je ?",
    answers: ["20h", "20h00", "20 h"],
    hint: "Après 19h.",
  },
  veille: {
    todo: true,
    title: "La veille du grand jour",
    text: "Combien de jours se sont écoulés entre notre rencontre et notre premier baiser ?",
    answers: ["3", "trois"],
    hint: "Moins d'une semaine.",
  },
};

// ---------- Interrogatoires (QCM) ----------
// answer = index de la bonne réponse (0 = première)
export const QUIZ = {
  nous1: {
    todo: true,
    title: "Interrogatoire n°1 — Les débuts",
    questions: [
      { q: "Où nous sommes-nous rencontrés ?", choices: ["Soirée chez des amis", "Au travail", "En ligne", "Dans un bar"], answer: 0 },
      { q: "Quel jour de la semaine était notre premier rendez-vous ?", choices: ["Lundi", "Vendredi", "Samedi", "Dimanche"], answer: 2 },
      { q: "Qu'est-ce que j'avais commandé ?", choices: ["Une bière", "Un mojito", "Un café", "Un jus"], answer: 0 },
      { q: "Qui a envoyé le premier message ?", choices: ["Moi", "Toi"], answer: 0 },
      { q: "Quelle chanson passait dans la voiture ?", choices: ["Chanson A", "Chanson B", "Chanson C", "Chanson D"], answer: 1 },
    ],
  },
  nous2: {
    todo: true,
    title: "Interrogatoire n°2 — Les habitudes",
    questions: [
      { q: "Mon plat préféré ?", choices: ["Pâtes", "Pizza", "Sushi", "Burger"], answer: 1 },
      { q: "Ma série préférée ?", choices: ["Série A", "Série B", "Série C", "Série D"], answer: 0 },
      { q: "Mon pire défaut selon toi ?", choices: ["Retard", "Bordel", "Têtu", "Gourmand"], answer: 2 },
      { q: "Ce que je bois le matin ?", choices: ["Café", "Thé", "Jus", "Rien"], answer: 0 },
      { q: "Mon surnom pour toi ?", choices: ["Surnom A", "Surnom B", "Surnom C", "Surnom D"], answer: 3 },
    ],
  },
  nous3: {
    todo: true,
    title: "Interrogatoire n°3 — Les voyages",
    questions: [
      { q: "Notre premier voyage ?", choices: ["Lieu A", "Lieu B", "Lieu C", "Lieu D"], answer: 0 },
      { q: "Le pire souvenir de voyage ?", choices: ["Avion raté", "Valise perdue", "Pluie non-stop", "Coup de soleil"], answer: 2 },
      { q: "La destination dont on rêve ?", choices: ["Japon", "Islande", "Mexique", "Canada"], answer: 0 },
      { q: "Combien de pays visités ensemble ?", choices: ["1", "2", "3", "4+"], answer: 1 },
      { q: "Ce que j'oublie toujours dans la valise ?", choices: ["Chargeur", "Brosse à dents", "Chaussettes", "Lunettes"], answer: 0 },
    ],
  },
  nous4: {
    todo: true,
    title: "Interrogatoire n°4 — Le grand jury",
    questions: [
      { q: "La date de notre rencontre ?", choices: ["Date A", "Date B", "Date C", "Date D"], answer: 0 },
      { q: "Mon film préféré ?", choices: ["Film A", "Film B", "Film C", "Film D"], answer: 1 },
      { q: "Qui dit 'je t'aime' en premier ?", choices: ["Moi", "Toi"], answer: 0 },
      { q: "Notre restaurant fétiche ?", choices: ["Resto A", "Resto B", "Resto C", "Resto D"], answer: 2 },
      { q: "Ce qui me fait toujours rire ?", choices: ["Truc A", "Truc B", "Truc C", "Truc D"], answer: 3 },
      { q: "Ma couleur préférée ?", choices: ["Bleu", "Vert", "Rouge", "Noir"], answer: 0 },
    ],
  },
};

// ---------- Reconstitutions (remettre dans l'ordre chronologique) ----------
// events : dans le BON ordre (ils seront mélangés)
export const CHRONO = {
  histoire1: {
    todo: true,
    title: "Reconstitution — Notre première année",
    events: ["Première rencontre", "Premier rendez-vous", "Premier baiser", "Premier week-end", "Premier 'je t'aime'"],
  },
  histoire2: {
    todo: true,
    title: "Reconstitution — Les grands moments",
    events: ["Rencontre des parents", "Premier voyage", "Premier Noël ensemble", "Emménagement", "Premier anniversaire"],
  },
  histoire3: {
    todo: true,
    title: "Reconstitution — L'enquête complète",
    events: ["Rencontre", "Premier rendez-vous", "Premier voyage", "Rencontre des parents", "Emménagement", "Dernier voyage", "Aujourd'hui"],
  },
};

// ---------- Photos pour le taquin (puzzle glissant) ----------
// Dépose tes photos (carrées idéalement, ~800px) dans /photos et liste-les ici.
// Si vide ou introuvable, une illustration générée est utilisée.
export const PHOTOS = [
  // "photos/souvenir1.jpg",
  // "photos/souvenir2.jpg",
  // "photos/souvenir3.jpg",
];

// ---------- Mots secrets (mot mystère & anagrammes) ----------
// Mélange tes mots perso (surnoms, lieux, plats...) — 5 à 8 lettres, sans espace.
export const MOTS_PERSO = [
  // "BISOUS", "VENISE", ...
];

// ---------- Finale du 8 mars ----------
export const FINAL_MESSAGE = {
  todo: true,
  title: "Dossier clos",
  text: `Joyeux anniversaire mon amour. Tu as résolu toutes les affaires — enfin presque. Le coffre est à toi.`,
};

// Exemples d'origine (servent de modèles dans le formulaire admin)
export const EXAMPLES = JSON.parse(JSON.stringify({ ENIGMES, QUIZ, CHRONO, FINAL_MESSAGE }));

// ---------- Application du contenu saisi dans l'admin ----------
const replace = (target, src) => { for (const k of Object.keys(target)) delete target[k]; Object.assign(target, src); };

// Réponses acceptées : on découpe aussi sur les virgules (« Sorcière, Sorcier » = deux réponses)
export const splitAnswers = (list = []) => list.flatMap((a) => String(a).split(/[;,]/)).map((a) => a.trim()).filter(Boolean);

export function applyPerso(d = {}, photos = []) {
  if (d.playerName) PLAYER_NAME = d.playerName;
  if (d.senderName) SENDER_NAME = d.senderName;
  if (d.welcome) WELCOME = d.welcome;
  for (const [k, v] of Object.entries(d.enigmes || {})) if (v?.text && v.answers?.length) ENIGMES[k] = { ...ENIGMES[k], ...v, answers: splitAnswers(v.answers), title: v.title || ENIGMES[k]?.title || "Énigme", hint: v.hint || "", todo: false };
  for (const [k, v] of Object.entries(d.quiz || {})) if (v?.questions?.length >= 3) QUIZ[k] = { ...v, title: v.title || QUIZ[k]?.title || "Interrogatoire", todo: false };
  for (const [k, v] of Object.entries(d.chrono || {})) if (v?.events?.length >= 3) CHRONO[k] = { ...v, title: v.title || CHRONO[k]?.title || "Reconstitution", todo: false };
  if (d.mots?.length) MOTS_PERSO.splice(0, MOTS_PERSO.length, ...d.mots);
  if (d.final?.text) replace(FINAL_MESSAGE, { ...d.final, todo: false });
  photos.forEach((src, i) => { PHOTOS[i] = src || undefined; });
}

export const PERSO_DEFAULTS = { ENIGMES, QUIZ, CHRONO };
