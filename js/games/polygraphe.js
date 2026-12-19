import { h } from "../util.js";
import { sfx } from "../sfx.js";
import { tuned, vary } from "./tune.js";

const CFG = {
  1: { goal: 18, time: 40000, errors: 2, colors: 4, swap: 0.2 },
  2: { goal: 20, time: 40000, errors: 2, colors: 5, swap: 0.3 },
  3: { goal: 22, time: 40000, errors: 2, colors: 5, swap: 0.4 },
  4: { goal: 24, time: 40000, errors: 1, colors: 5, swap: 0.45 },
};
const COLS = [["ROUGE", "#b3261e"], ["BLEU", "#1f4f8f"], ["VERT", "#2f6b3a"], ["JAUNE", "#c99a12"], ["VIOLET", "#5b3570"]];

export default {
  cfg: CFG,
  id: "polygraphe",
  name: "Détecteur de mensonges",
  icon: "polygraphe",
  cat: "Concentration",
  titles: ["Le polygraphe", "L'aiguille qui s'affole", "Vérité ou mensonge", "Le grand déballage"],
  brief(level, opts) {
    const c = tuned(CFG, level, opts);
    return {
      story: "Branchée au polygraphe, vous devez rester parfaitement concentrée. Les mots mentent, les couleurs disent la vérité.",
      rules: [
        "Touchez la COULEUR DE L'ENCRE du mot, pas ce qu'il dit.",
        c.swap ? "Si le mot est entre « guillemets », touchez au contraire ce que dit le mot." : null,
        `${c.goal} bonnes réponses en ${c.time / 1000} secondes, ${c.errors} erreurs max.`,
      ].filter(Boolean),
    };
  },
  howto: [
    { icon: "polygraphe", text: "Un nom de couleur s'affiche, écrit dans une encre souvent différente." },
    { icon: "eclair", text: "Touchez la couleur de l'ENCRE, pas ce que dit le mot." },
    { icon: "lettres", text: "Mot entre « guillemets » ? Là, touchez au contraire ce que dit le mot." },
  ],
  tips(m, level) {
    if (!m?.progress) return null;
    const [n, goal] = m.progress;
    if (m.reason === "errors" && m.swapErrors > m.inkErrors) return "Les guillemets t'ont piégée : « MOT » = lis le mot ; sans guillemets = regarde l'encre.";
    if (m.reason === "errors") return vary([
      "Ne lis pas le mot : fixe sa couleur comme une simple tache d'encre, puis touche.",
      "Plisse légèrement les yeux : le mot devient flou, seule la couleur de l'encre reste nette.",
    ], n, level);
    if (goal - n <= 3) return `${n} réponses sur ${goal} : l'aiguille était presque calmée, encore un peu de rythme !`;
    return vary([
      `Il fallait une réponse toutes les ${(m.secs / goal).toFixed(1).replace(".", ",")} s : garde le pouce au centre des boutons, prêt à bondir.`,
      "Ne vérifie pas après chaque touche : enchaîne, le polygraphe te signale tout seul les erreurs.",
    ], n, level);
  },
  mount(board, g) {
    const c = tuned(CFG, g.level, g.opts);
    const cols = COLS.slice(0, c.colors);
    let good = 0, bad = 0, ended = false, answer = -1, swapped = false, swapErrors = 0;
    const meta = (reason) => ({ progress: [good, c.goal], errors: bad, maxErrors: c.errors, swapErrors, inkErrors: bad - swapErrors, secs: c.time / 1000, reason });
    // tracé du polygraphe
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 300 60");
    svg.style.cssText = "width:100%;height:60px;display:block";
    const path = document.createElementNS(NS, "path");
    path.setAttribute("fill", "none"); path.setAttribute("stroke", "#b3261e"); path.setAttribute("stroke-width", "1.6");
    svg.append(path);
    const pts = Array(60).fill(30);
    const word = h("div", { style: { fontFamily: "var(--f-stamp)", fontSize: "clamp(36px, 13vw, 62px)", textAlign: "center", letterSpacing: ".05em", height: "80px", lineHeight: "80px", whiteSpace: "nowrap", overflow: "hidden" } });
    const btns = h("div", { class: "grid mt", style: { gridTemplateColumns: `repeat(${c.colors === 5 ? 3 : 2}, 1fr)` } });
    cols.forEach(([name, col], i) => {
      const b = h("button", { class: "tile", style: { height: "56px", fontSize: "20px", display: "flex", gap: "8px", alignItems: "center", justifyContent: "center" } },
        h("span", { style: { width: "18px", height: "18px", borderRadius: "50%", background: col, display: "inline-block" } }), name);
      b.onpointerdown = (e) => { e.preventDefault(); pick(i); };
      btns.append(b);
    });
    board.append(h("div", { class: "paper", style: { padding: "10px 14px" } }, svg, word), btns);

    let spike = 0, alive = true;
    const tick = () => {
      if (!alive) return;
      pts.shift();
      pts.push(30 + (Math.random() - 0.5) * (6 + spike * 40));
      spike *= 0.9;
      path.setAttribute("d", pts.map((y, i) => `${i ? "L" : "M"}${i * 5} ${y}`).join(" "));
    };
    tick();
    g.interval(tick, 50);

    function next() {
      const ink = g.rng.int(0, cols.length - 1);
      let txt = g.rng.int(0, cols.length - 1);
      if (g.rng() < 0.75) while (txt === ink) txt = g.rng.int(0, cols.length - 1);
      const swap = g.rng() < c.swap;
      answer = swap ? txt : ink; swapped = swap;
      word.textContent = swap ? `« ${cols[txt][0]} »` : cols[txt][0];
      word.style.color = cols[ink][1];
      word.animate([{ transform: "scale(.85)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 140 });
      g.info(`Réponses ${good}/${c.goal} · erreurs ${bad}/${c.errors}`);
    }
    function pick(i) {
      if (ended || g.paused) return;
      if (i === answer) { good++; sfx.good(); spike = 0.2; }
      else { bad++; if (swapped) swapErrors++; sfx.bad(); spike = 1; word.classList.remove("shake"); void word.offsetWidth; word.classList.add("shake"); }
      if (good >= c.goal) { ended = true; t.stop(); return g.timeout(() => g.done(true, `${bad} erreur(s)`, meta()), 300); }
      if (bad > c.errors) { ended = true; t.stop(); return g.timeout(() => g.done(false, `${good}/${c.goal}`, meta("errors")), 500); }
      next();
    }
    const t = g.countdown(c.time, () => { if (!ended) { ended = true; g.done(false, `${good}/${c.goal}`, meta("time")); } });
    next();
    return () => { alive = false; t.stop(); };
  },
};
