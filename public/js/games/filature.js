import { h } from "../util.js";
import { sfx } from "../sfx.js";
import { tuned, vary } from "./tune.js";

const CFG = {
  1: { cols: 3, rows: 4, goal: 15, time: 30000, show: 850, innocent: 0.3, multi: 1 },
  2: { cols: 4, rows: 4, goal: 18, time: 30000, show: 750, innocent: 0.35, multi: 2 },
  3: { cols: 4, rows: 4, goal: 20, time: 30000, show: 650, innocent: 0.4, multi: 2 },
  4: { cols: 4, rows: 5, goal: 22, time: 30000, show: 580, innocent: 0.45, multi: 3 },
};

// Silhouettes SVG : suspect (chapeau + col relevé + écharpe rouge) / passant
const SUSPECT = `<svg viewBox="0 0 60 70"><path d="M14 22h32l-3-10c-1-3-4-5-7-5H24c-3 0-6 2-7 5Z" fill="#1d1612"/><rect x="8" y="20" width="44" height="5" rx="2" fill="#1d1612"/><ellipse cx="30" cy="34" rx="11" ry="12" fill="#2c221b"/><rect x="20" y="32" width="20" height="4" fill="#111"/><path d="M8 70c0-14 8-24 22-24s22 10 22 24Z" fill="#1d1612"/><path d="M20 47h20l-4 8h-12Z" fill="#b3261e"/><path d="M32 52l4 14 4-2-4-12Z" fill="#b3261e"/></svg>`;
const INNOCENT = `<svg viewBox="0 0 60 70"><ellipse cx="30" cy="30" rx="11" ry="12" fill="#8a6a50"/><path d="M19 26c0-9 5-14 11-14s11 5 11 14c-3-4-7-6-11-6s-8 2-11 6Z" fill="#5a3d2a"/><path d="M8 70c0-14 8-24 22-24s22 10 22 24Z" fill="#7d8b97"/><circle cx="26" cy="31" r="1.3" fill="#222"/><circle cx="34" cy="31" r="1.3" fill="#222"/><path d="M26 37q4 3 8 0" stroke="#222" stroke-width="1.2" fill="none"/></svg>`;

export default {
  cfg: CFG,
  id: "filature",
  name: "Filature",
  icon: "pas",
  cat: "Adresse",
  titles: ["L'homme au chapeau", "Filature rue des Martyrs", "Les fenêtres d'en face", "Le suspect insaisissable"],
  brief(level, opts) {
    const c = tuned(CFG, level, opts);
    return {
      story: "Le suspect au chapeau et à l'écharpe rouge se cache dans l'immeuble d'en face. Il apparaît aux fenêtres… une fraction de seconde.",
      rules: [
        `Repérez-le ${c.goal} fois en ${c.time / 1000} secondes.`,
        c.innocent ? "Ne touchez pas les passants innocents (−1 point)." : "Il ne reste jamais longtemps à la même fenêtre.",
      ],
    };
  },
  howto: [
    { icon: "oeil", text: "Le suspect (chapeau, écharpe rouge) surgit une fraction de seconde aux fenêtres." },
    { icon: "cible", text: "Touchez-le avant qu'il ne disparaisse : chaque touche compte un repérage." },
    { icon: "croix", text: "Ne touchez pas les passants innocents : ils vous font perdre un point." },
  ],
  tips(m, level) {
    if (!m?.progress) return null;
    const [n, goal] = m.progress;
    if (m.errors >= 3) return `${m.errors} passants innocents touchés : vise le chapeau noir ET l'écharpe rouge avant de tirer.`;
    if (goal - n <= 3) return `${n} repérages sur ${goal} : encore ${goal - n} et il était à toi, tu le tenais presque !`;
    return vary([
      `${m.escaped} apparitions du suspect t'ont échappé : regarde le centre de la façade, pas une fenêtre précise.`,
      "Ne suis pas le suspect des yeux : fixe le milieu de l'immeuble, tu verras toutes les fenêtres à la fois.",
      "Garde deux doigts prêts, un de chaque côté : tu toucheras plus vite les fenêtres des bords.",
    ], n, m.escaped, level);
  },
  mount(board, g) {
    const c = tuned(CFG, g.level, g.opts);
    let score = 0, alive = true, ended = false, innocents = 0, escaped = 0;
    const facade = h("div", {
      style: {
        display: "grid", gridTemplateColumns: `repeat(${c.cols}, 1fr)`, gap: "12px", padding: "18px 16px 22px",
        background: "linear-gradient(180deg,#5a3f2e,#3d2a1f)", borderRadius: "4px", boxShadow: "var(--shadow)",
        backgroundImage: "var(--noise), repeating-linear-gradient(0deg, rgba(0,0,0,.15) 0 2px, transparent 2px 14px), linear-gradient(180deg,#5a3f2e,#3d2a1f)",
      },
    });
    const wins = [];
    for (let i = 0; i < c.cols * c.rows; i++) {
      const w = h("div", {
        style: {
          aspectRatio: "3/4", position: "relative", overflow: "hidden", borderRadius: "3px 3px 0 0", cursor: "pointer",
          background: "radial-gradient(circle at 50% 30%, #f6d58a, #d49a3a 70%)", boxShadow: "inset 0 0 0 4px #2a1d15, 0 4px 0 #2a1d15",
          touchAction: "manipulation",
        },
      });
      const who = h("div", { style: { position: "absolute", left: "8%", right: "8%", bottom: "-100%", transition: "bottom .14s ease-out" } });
      const blind = h("div", { style: { position: "absolute", inset: "0 0 auto 0", height: "18%", background: "repeating-linear-gradient(180deg,#e9dcbd 0 4px,#cdb98e 4px 6px)", boxShadow: "0 2px 3px rgba(0,0,0,.3)" } });
      const cross = h("div", { style: { position: "absolute", inset: 0, background: "linear-gradient(90deg,transparent 47%,#2a1d15 47% 53%,transparent 53%)", pointerEvents: "none" } });
      w.append(who, blind, cross);
      const slot = { w, who, kind: null, timer: 0 };
      w.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        if (!slot.kind || ended) return;
        if (slot.kind === "s") { score++; sfx.good(); flash(w, "#9fe0a6"); }
        else { score = Math.max(0, score - 1); innocents++; sfx.bad(); flash(w, "#ff8a7a"); }
        hide(slot);
        upd();
        if (score >= c.goal) finish(true);
      });
      wins.push(slot);
      facade.append(w);
    }
    board.append(facade);

    const flash = (el, col) => el.animate([{ filter: `drop-shadow(0 0 0 ${col})` }, { filter: `drop-shadow(0 0 12px ${col}) brightness(1.3)` }, { filter: "none" }], { duration: 300 });
    const upd = () => g.info(`Repérages : ${score}/${c.goal}`);
    upd();

    function hide(slot) {
      slot.timer?.cancel?.();
      slot.who.style.bottom = "-100%";
      slot.kind = null;
    }
    function spawn() {
      if (!alive || ended) return;
      const free = wins.filter((s) => !s.kind);
      const active = wins.length - free.length;
      if (free.length && active < c.multi) {
        const s = g.rng.pick(free);
        s.kind = g.rng() < c.innocent ? "i" : "s";
        s.who.innerHTML = s.kind === "s" ? SUSPECT : INNOCENT;
        requestAnimationFrame(() => (s.who.style.bottom = "0"));
        const dur = c.show * (0.8 + g.rng() * 0.4);
        s.timer = g.timeout(() => { if (s.kind === "s") escaped++; hide(s); }, dur);
      }
      g.timeout(spawn, 260 + g.rng() * (c.show * 0.6));
    }
    const t = g.countdown(c.time, () => finish(score >= c.goal));
    function finish(win) {
      if (ended) return;
      ended = true; t.stop();
      wins.forEach(hide);
      g.done(win, `${score}/${c.goal} repérages`, { progress: [score, c.goal], errors: innocents, escaped });
    }
    g.timeout(spawn, 500);
    return () => { alive = false; t.stop(); wins.forEach((s) => s.timer?.cancel?.()); };
  },
};
