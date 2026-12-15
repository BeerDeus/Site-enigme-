import { h } from "../util.js";
import { icon } from "../icons.js";
import { sfx } from "../sfx.js";
import { tuned } from "./tune.js";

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
  mount(board, g) {
    const c = tuned(CFG, g.level, g.opts);
    let round = 0, ended = false;
    const grid = h("div", { class: "g-card grid", style: { gridTemplateColumns: `repeat(${c.cols}, 1fr)`, gap: "4px", padding: "12px", maxWidth: "420px", margin: "0 auto" } });
    board.append(grid);
    const upd = () => g.info(`Lot ${Math.min(round + 1, c.rounds)}/${c.rounds}`);

    function next() {
      upd();
      grid.innerHTML = "";
      const mode = g.rng.pick(c.mode);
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
          if (ended) return;
          if (i === odd) {
            sfx.good(); cell.style.background = "#cfe8c9";
            round++;
            if (round >= c.rounds) { ended = true; t.stop(); return setTimeout(() => g.done(true, `${(t.elapsed() / 1000).toFixed(1)} s`), 400); }
            setTimeout(next, 250);
          } else {
            sfx.bad(); cell.classList.add("bad"); t.add(-4000);
            setTimeout(() => cell.classList.remove("bad"), 400);
          }
        };
        grid.append(cell);
      }
      grid.animate([{ opacity: 0, transform: "scale(.97)" }, { opacity: 1, transform: "none" }], { duration: 220 });
    }
    const t = g.countdown(c.time, () => { if (!ended) { ended = true; g.done(false, `${round}/${c.rounds} lots`); } });
    next();
    return () => t.stop();
  },
};
