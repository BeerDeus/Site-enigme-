import { h } from "../util.js";
import { icon } from "../icons.js";
import { sfx } from "../sfx.js";
import { tuned, vary } from "./tune.js";

const CFG = {
  1: { cols: 5, rows: 5, rounds: 7, time: 55000, mode: ["icon", "rot"] },
  2: { cols: 6, rows: 6, rounds: 8, time: 60000, mode: ["rot", "color", "mirror"] },
  3: { cols: 6, rows: 7, rounds: 10, time: 60000, mode: ["rot", "color", "mirror", "size"] },
  4: { cols: 7, rows: 8, rounds: 12, time: 65000, mode: ["rot", "color", "mirror", "size"] },
};
const PAIRS = [["loupe", "cible"], ["cadenas", "coffre"], ["cle", "crochet"], ["horloge", "piece"], ["enveloppe", "dossier"], ["oeil", "appareil"], ["coeur", "etoile"], ["sablier", "lampe"], ["plume", "eclair"], ["empreinte", "question"]];
const ASYM = ["cle", "crochet", "plume", "eclair", "pas", "loupe", "lampe", "empreinte", "sablier"];

export default {
  cfg: CFG,
  id: "intrus",
  name: "L'intrus",
  icon: "intrus",
  cat: "Observation",
  titles: ["Le faussaire", "La fausse pièce", "Le sosie", "La contrefaçon parfaite"],
  brief(level, opts) {
    const c = tuned(CFG, level, opts);
    return {
      story: "Un faussaire a glissé une contrefaçon dans chaque lot de preuves. Trouvez-la avant qu'elle ne disparaisse dans les archives.",
      rules: [
        `${c.rounds} lots à inspecter en ${c.time / 1000} secondes.`,
        "Touchez l'élément différent des autres.",
        "Une erreur coûte 4 secondes.",
      ],
    };
  },
  howto: [
    { icon: "loupe", text: "Dans chaque lot, toutes les pièces sont identiques… sauf une." },
    { icon: "intrus", text: "Touchez la contrefaçon : autre forme, penchée, inversée, plus petite ou d'autre teinte." },
    { icon: "sablier", text: "Une erreur coûte 4 secondes : mieux vaut viser juste." },
  ],
  tips(m, level) {
    if (!m?.progress) return null;
    const [n, total] = m.progress;
    if (m.errors >= 3) return `${m.errors} erreurs, soit ${m.errors * 4} s envolées : prends une seconde de plus et touche juste.`;
    const byMode = {
      rot: "Pour la pièce penchée, balaie la grille ligne par ligne, comme on lit un texte.",
      mirror: "Repère de quel côté pointe l'objet : la contrefaçon regarde dans l'autre sens.",
      color: "Pour une teinte différente, éloigne un peu le téléphone : l'intrus ressort mieux de loin.",
      size: "Pour la pièce plus petite, regarde les espaces entre les icônes : un vide plus large la trahit.",
      icon: "Ne regarde pas les icônes une à une : laisse ton regard flotter, la forme différente saute aux yeux.",
    };
    if (m.mode && byMode[m.mode] && n < total) return byMode[m.mode];
    return vary([
      `${n} lots sur ${total} : balaie la grille ligne par ligne, sans sauter d'une case à l'autre.`,
      "Laisse ton regard flotter sur toute la grille : la différence saute aux yeux plus vite que case par case.",
    ], n, level);
  },
  mount(board, g) {
    const c = tuned(CFG, g.level, g.opts);
    let round = 0, ended = false, errors = 0, mode;
    const grid = h("div", { class: "g-card grid", style: { gridTemplateColumns: `repeat(${c.cols}, 1fr)`, gap: "4px", padding: "12px", maxWidth: "420px", margin: "0 auto" } });
    board.append(grid);
    const upd = () => g.info(`Lot ${Math.min(round + 1, c.rounds)}/${c.rounds}`);

    function next() {
      upd();
      grid.innerHTML = "";
      mode = g.rng.pick(c.mode);
      const total = c.cols * c.rows;
      const odd = g.rng.int(0, total - 1);
      let base, other, style = "", oddStyle = "";
      const col = "#1f3a5f";
      if (mode === "icon") {
        [base, other] = g.rng.shuffle(g.rng.pick(PAIRS));
      } else {
        base = other = g.rng.pick(ASYM);
        if (mode === "rot") oddStyle = `transform: rotate(${g.level >= 3 ? g.rng.pick([25, -25, 35]) : 90}deg)`;
        if (mode === "mirror") oddStyle = "transform: scaleX(-1)";
        if (mode === "color") oddStyle = `color: ${g.level >= 4 ? "#2f4a6f" : "#3b5f8f"}`;
        if (mode === "size") oddStyle = "transform: scale(.82)";
      }
      for (let i = 0; i < total; i++) {
        const ic = icon(i === odd ? other : base);
        ic.style.cssText = `width:78%;height:78%;color:${col};${style};${i === odd ? oddStyle : ""}`;
        const cell = h("button", { class: "tile", style: { aspectRatio: "1", boxShadow: "none", background: "transparent", padding: 0 } }, ic);
        cell.onclick = () => {
          if (ended || g.paused) return;
          if (i === odd) {
            sfx.good(); cell.style.background = "#cfe8c9";
            round++;
            if (round >= c.rounds) { ended = true; t.stop(); return g.timeout(() => g.done(true, `${(t.elapsed() / 1000).toFixed(1)} s`, { progress: [round, c.rounds], errors }), 400); }
            g.timeout(next, 250);
          } else {
            sfx.bad(); cell.classList.add("bad"); t.add(-4000); errors++;
            g.timeout(() => cell.classList.remove("bad"), 400);
          }
        };
        grid.append(cell);
      }
      grid.animate([{ opacity: 0, transform: "scale(.97)" }, { opacity: 1, transform: "none" }], { duration: 220 });
    }
    const t = g.countdown(c.time, () => { if (!ended) { ended = true; g.done(false, `${round}/${c.rounds} lots`, { progress: [round, c.rounds], errors, mode }); } });
    next();
    return () => t.stop();
  },
};
