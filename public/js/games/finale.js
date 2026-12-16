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
  howto: [
    { icon: "coffre", text: "Trois verrous protègent le coffre : chacun est une épreuve déjà rencontrée." },
    { icon: "cle", text: "Lisez les règles du verrou, puis touchez « Attaquer ce verrou »." },
    { icon: "cadenas", text: "Les trois doivent céder dans le même essai : un échec, et tout est à refaire." },
  ],
  // Conseil : celui de l'épreuve sur laquelle la joueuse a échoué
  tips(m) {
    const s = STAGES[m?.stage];
    if (!s || !m.sub) return null;
    return GAMES[s.game].tips?.(m.sub, s.level, s.opts || {}) || null;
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
      // Minuteurs et rappels de pause propres à ce verrou : coupés dès qu'il est terminé
      let live = true, clocked = false;
      const timers = [];
      sub.countdown = (...a) => { clocked = true; return g.countdown(...a); };
      sub.timeout = (fn, ms) => { const tm = g.timeout(() => live && fn(), ms); timers.push(tm); return tm; };
      sub.interval = (fn, ms) => { const tm = g.interval(() => live && fn(), ms); timers.push(tm); return tm; };
      sub.onPause = (fn) => g.onPause(() => live && fn());
      sub.onResume = (fn) => g.onResume(() => live && fn());
      const stop = () => { live = false; timers.forEach((tm) => tm.cancel()); cleanup?.(); cleanup = null; };
      sub.done = (win, score, meta = {}) => {
        if (!live) return;
        stop();
        scores.push(score);
        const m = { stage: idx, subGame: s.game, sub: meta, progress: [idx + (win ? 1 : 0), STAGES.length], noClock: !!meta.noClock || !clocked };
        if (!win) return g.done(false, `verrou ${idx + 1} : ${score}`, m);
        idx++;
        if (idx >= STAGES.length) return g.done(true, scores.join(" | "), m);
        sfx.unlock();
        g.timeout(intro, 500);
      };
      const end = GAMES[s.game].mount(board, sub);
      if (live) cleanup = () => { live = false; timers.forEach((tm) => tm.cancel()); end?.(); };
      else end?.();
    }
    intro();
    return () => { alive = false; cleanup?.(); };
  },
};
