import { h } from "../util.js";
import { icon } from "../icons.js";
import { sfx } from "../sfx.js";
import { GAMES } from "./index.js";

// La finale enchaîne trois épreuves ; il faut toutes les réussir.
const STAGES = [
  { game: "crochetage", level: 3, label: "Forcer la porte du bureau" },
  { game: "temoin", level: 3, label: "Se souvenir de la scène" },
  { game: "motmystere", level: 3, opts: { word: "CADEAUX", tries: 7 }, label: "Le mot de passe du coffre" },
];

export default {
  id: "finale",
  name: "L'affaire du 8 mars",
  icon: "coffre",
  cat: "Finale",
  titles: ["L'affaire du 8 mars"],
  brief() {
    return {
      title: "L'affaire du 8 mars",
      story: "Dernier jour de l'enquête : demain, le dossier part chez le juge d'instruction et tout ce qui n'aura pas été prouvé sera classé. Toutes les pistes mènent ici. Derrière cette porte se trouve le coffre. Trois verrous vous séparent de la vérité… et de votre prime.",
      rules: [
        ...STAGES.map((s, i) => `Verrou ${i + 1} : ${s.label}.`),
        "Les trois verrous doivent céder dans le même essai.",
      ],
    };
  },
  mount(board, g) {
    let idx = 0, cleanup = null, alive = true;
    const scores = [];

    function intro() {
      if (!alive) return;
      board.innerHTML = "";
      g.time(null);
      const s = STAGES[idx];
      const game = GAMES[s.game];
      const b = game.brief(s.level, s.opts || {});
      g.info(`Verrou ${idx + 1}/${STAGES.length}`);
      const go = h("button", { class: "btn block mt pulse" }, icon("cle"), "Attaquer ce verrou");
      board.append(h("div", { class: "paper fade-in center" },
        h("div", { class: "stamp slam", style: { fontSize: "30px", margin: "6px 0 14px" } }, `Verrou ${idx + 1}`),
        h("h3", { class: "h-type", style: { fontSize: "22px" } }, s.label),
        h("ul", { class: "small", style: { textAlign: "left", lineHeight: 1.5 } }, b.rules.map((r) => h("li", {}, r))),
        go));
      sfx.stamp();
      go.onclick = () => run(s);
    }
    function run(s) {
      board.innerHTML = "";
      const sub = Object.create(g);
      sub.level = s.level;
      sub.opts = s.opts || {};
      sub.state = { load: () => null, save: () => {}, clear: () => {} };
      sub.done = (win, score) => {
        cleanup?.(); cleanup = null;
        scores.push(score);
        if (!win) return g.done(false, `verrou ${idx + 1} : ${score}`);
        idx++;
        if (idx >= STAGES.length) return g.done(true, scores.join(" | "));
        sfx.unlock();
        setTimeout(intro, 500);
      };
      cleanup = GAMES[s.game].mount(board, sub) || null;
    }
    intro();
    return () => { alive = false; cleanup?.(); };
  },
};
