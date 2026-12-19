import { h } from "../util.js";
import { icon, ICON_NAMES } from "../icons.js";
import { sfx } from "../sfx.js";
import { tuned, vary } from "./tune.js";

const CFG = {
  1: { pairs: 8, cols: 4, time: 60000, moves: 22 },
  2: { pairs: 10, cols: 4, time: 75000, moves: 26 },
  3: { pairs: 12, cols: 4, time: 90000, moves: 30 },
  4: { pairs: 15, cols: 5, time: 110000, moves: 36 },
};
const POOL = ["loupe", "empreinte", "cadenas", "cle", "oeil", "horloge", "sablier", "piece", "tampon", "roue", "puzzle", "cible", "pas", "lampe", "enveloppe", "coffre", "plume", "coeur", "appareil", "registre", "trophee", "eclair", "crochet", "pellicule"];

export default {
  cfg: CFG,
  id: "memoire",
  name: "Pièces à conviction",
  icon: "pellicule",
  cat: "Mémoire",
  titles: ["Le casier des preuves", "Inventaire du labo", "Le scellé n°42", "La salle des scellés"],
  brief(level, opts) {
    const c = tuned(CFG, level, opts);
    return {
      story: "Les pièces à conviction ont été mélangées dans des enveloppes kraft. Reformez les paires avant le passage de l'avocat de la défense.",
      rules: [
        `${c.pairs} paires à retrouver en ${c.time / 1000} secondes.`,
        c.moves ? `Pas plus de ${c.moves} tentatives de paires.` : "Nombre de coups illimité.",
      ],
    };
  },
  howto: [
    { icon: "enveloppe", text: "Touchez deux enveloppes pour révéler les pièces à conviction cachées dessous." },
    { icon: "check", text: "Deux pièces identiques forment une paire et restent découvertes." },
    { icon: "oeil", text: "Sinon elles se referment : retenez bien leur place pour la suite." },
  ],
  tips(m, level) {
    if (!m?.pairs) return null;
    if (m.reason === "time") return m.pairs - m.found <= 2
      ? `${m.found} paires sur ${m.pairs} : il ne manquait que quelques secondes, enchaîne sans hésiter.`
      : "Le chrono a filé : retourne vite les cartes inconnues, ta mémoire fera le tri ensuite.";
    return vary([
      `${m.errors} paires ratées sur ${m.moves} coups : retourne d'abord une carte inconnue, puis cherche sa jumelle.`,
      "Retiens les cartes par rangée, à voix basse : « ligne 2, la clé ; ligne 3, la loupe »…",
      `${m.found} paires sur ${m.pairs} : dès que tu as vu les deux jumelles, ramasse-les avant d'explorer ailleurs.`,
    ], m.errors, m.found, level);
  },
  mount(board, g) {
    const c = tuned(CFG, g.level, g.opts);
    // opts.symbols : icônes imposées (thème), complétées par le tirage habituel si besoin
    const forced = [...new Set((g.opts.symbols || []).filter((n) => ICON_NAMES.includes(n)))].slice(0, c.pairs);
    const icons = [...forced, ...g.rng.sample(POOL.filter((n) => !forced.includes(n)), c.pairs - forced.length)];
    const deck = g.rng.shuffle([...icons, ...icons]);
    let open = [], found = 0, moves = 0, lock = false, ended = false;
    const grid = h("div", { class: "grid", style: { gridTemplateColumns: `repeat(${c.cols}, 1fr)`, maxWidth: c.cols === 3 ? "300px" : "380px", margin: "0 auto" } });
    const upd = () => g.info(`Paires ${found}/${c.pairs}` + (c.moves ? ` · coups ${moves}/${c.moves}` : ` · coups ${moves}`));
    upd();
    deck.forEach((name, i) => {
      const card = h("div", { class: "mem-card", style: { animation: `archIn .4s ${i * 0.025}s both` } },
        h("div", { class: "mem-inner" }, h("div", { class: "mem-face mem-back" }), h("div", { class: "mem-face mem-front" }, icon(name))));
      card.addEventListener("click", () => {
        if (lock || ended || g.paused || card.classList.contains("flip") || card.classList.contains("done")) return;
        sfx.paper();
        card.classList.add("flip");
        open.push({ card, name });
        if (open.length === 2) {
          moves++;
          const [a, b] = open;
          if (a.name === b.name) {
            g.timeout(() => { a.card.classList.add("done"); b.card.classList.add("done"); sfx.good(); }, 250);
            open = []; found++;
            if (found === c.pairs) { ended = true; t.stop(); g.timeout(() => g.done(true, `${moves} coups`, meta()), 700); }
          } else {
            lock = true;
            g.timeout(() => { a.card.classList.remove("flip"); b.card.classList.remove("flip"); open = []; lock = false; }, 800);
          }
          upd();
          if (!ended && c.moves && moves >= c.moves && found < c.pairs) { ended = true; t.stop(); g.timeout(() => g.done(false, `${found}/${c.pairs} paires`, meta("moves")), 900); }
        }
      });
      grid.append(card);
    });
    board.append(grid);
    const meta = (reason) => ({ errors: moves - found, moves, maxMoves: c.moves || null, found, pairs: c.pairs, progress: [found, c.pairs], reason });
    const t = g.countdown(c.time, () => { if (!ended) { ended = true; g.done(false, `${found}/${c.pairs} paires`, meta("time")); } });
    return () => t.stop();
  },
};
