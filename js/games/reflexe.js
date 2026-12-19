import { h } from "../util.js";
import { icon } from "../icons.js";
import { sfx } from "../sfx.js";
import { tuned, vary } from "./tune.js";

const CFG = {
  1: { rounds: 5, max: 400, decoys: 1 },
  2: { rounds: 5, max: 365, decoys: 1 },
  3: { rounds: 6, max: 335, decoys: 2 },
  4: { rounds: 7, max: 310, decoys: 3 },
};

export default {
  cfg: CFG,
  id: "reflexe",
  name: "Duel à l'aube",
  icon: "cible",
  cat: "Réflexes",
  titles: ["Le duel de minuit", "La gâchette nerveuse", "Le tireur du quai", "L'instinct du flic"],
  brief(level, opts) {
    const c = tuned(CFG, level, opts);
    return {
      story: "Un suspect armé vous fait face. Au signal, dégainez plus vite que lui. Pas avant… sinon c'est vous qu'on embarque.",
      rules: [
        `${c.rounds} duels : touchez la zone dès qu'elle devient ROUGE.`,
        `Votre moyenne doit être sous ${c.max} ms.`,
        "Toucher trop tôt = 1000 ms de pénalité.",
        c.decoys ? `Attention aux faux signaux d'une autre couleur (jusqu'à ${c.decoys} par duel) : ne tirez que sur le ROUGE.` : null,
      ].filter(Boolean),
    };
  },
  howto: [
    { icon: "cible", text: "Touchez la zone pour lancer un duel, puis attendez sans bouger." },
    { icon: "eclair", text: "Dès qu'elle devient ROUGE, touchez-la le plus vite possible." },
    { icon: "croix", text: "Les autres couleurs sont des pièges : toucher avant le rouge coûte cher." },
  ],
  tips(m, level) {
    if (!m?.avgMs) return null;
    if (m.early) return m.errors > 1
      ? `${m.errors} tirs avant le signal ont plombé ta moyenne : seul le ROUGE compte, laisse passer le reste.`
      : vary(["Tu as dégainé avant le signal… patience : le rouge finit toujours par venir.", "Un faux départ t'a coûté 1000 ms : attends le ROUGE, rien que le rouge."], m.avgMs, level);
    const gap = m.avgMs - m.needMs;
    if (gap <= 40) return `${m.avgMs} ms de moyenne, il en fallait ${m.needMs} : tu y es presque, agent.`;
    return vary([
      `${m.avgMs} ms de moyenne pour ${m.needMs} demandées : garde le doigt juste au-dessus de l'écran, prêt à tirer.`,
      `Ton meilleur tir : ${m.bestMs} ms. Vise cette vitesse à chaque duel : regarde le centre, pas tes doigts.`,
    ], m.avgMs, level);
  },
  mount(board, g) {
    const c = tuned(CFG, g.level, g.opts);
    const times = [];
    let state = "idle", t0 = 0, alive = true, rid = 0;
    const wait = (ms) => new Promise((r) => g.timeout(r, ms));
    const DECOYS = [["#2c4f7c", "#fff", "TIREZ ?"], ["#c06a12", "#fff", "TIREZ !"], ["#6b2a5a", "#fff", "FEU ?"], ["#2f6b3a", "#fff", "TIREZ"]];
    const zone = h("div", {
      class: "g-card",
      style: { height: "52vh", maxHeight: "420px", display: "grid", placeItems: "center", textAlign: "center", cursor: "pointer", transition: "background .08s", touchAction: "manipulation" },
    });
    const label = h("div", { class: "g-big" }, "PRÊTE ?");
    const sub = h("div", { class: "muted", style: { fontFamily: "var(--f-type)" } }, "Touchez pour commencer");
    const ic = icon("cible"); ic.style.cssText = "width:70px;height:70px;color:var(--ink-soft)";
    zone.append(h("div", {}, ic, label, sub));
    board.append(zone);
    const results = h("div", { class: "g-msg" });
    board.append(results);

    const setLook = (bg, txt, s, col = "var(--ink)") => {
      zone.style.background = bg; label.textContent = txt; label.style.color = col; sub.textContent = s;
    };
    const info = () => g.info(`Duel ${Math.min(times.length + 1, c.rounds)}/${c.rounds}`);
    info();

    async function round() {
      const id = ++rid;
      const live = (s) => alive && id === rid && state === s;
      state = "wait";
      setLook("", "ATTENDEZ…", "Le suspect hésite…");
      const delay = 1200 + g.rng() * 2800;
      // leurres : de faux signaux de couleur (0 à c.decoys par duel)
      const n = c.decoys ? g.rng.int(c.decoys > 1 ? 1 : 0, c.decoys) : 0;
      const parts = n + 1;
      for (let i = 0; i < n; i++) {
        await wait((delay / parts) * (0.6 + g.rng() * 0.8));
        if (!live("wait")) return;
        state = "decoy";
        const [bg, col, txt] = g.rng.pick(DECOYS.slice(0, Math.min(DECOYS.length, 1 + c.decoys)));
        setLook(bg, txt, "", col);
        await wait(380 + g.rng() * 220);
        if (!live("decoy")) return;
        state = "wait";
        setLook("", "ATTENDEZ…", "…");
      }
      await wait((delay / parts) * (0.6 + g.rng() * 0.8));
      if (!live("wait")) return;
      state = "go";
      setLook("var(--red)", "TIREZ !", "", "#fff");
      t0 = g.now();
    }
    // Interruption (appel, notification…) : le duel en cours est annulé et sera rejoué
    g.onPause(() => {
      if (!["wait", "decoy", "go"].includes(state)) return;
      rid++; state = "between";
      setLook("", "INTERROMPU", "Touchez pour rejouer ce duel");
    });

    function record(ms, txt) {
      times.push(ms);
      const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length);
      results.textContent = times.map((t) => (t >= 1000 ? "×" : t + " ms")).join(" · ") + `  —  moy. ${avg} ms`;
      setLook("", txt, "Touchez pour le duel suivant");
      info();
      if (times.length >= c.rounds) {
        state = "end";
        const win = avg <= c.max;
        const real = times.filter((t) => t < 1000), errors = times.length - real.length;
        g.timeout(() => g.done(win, `moyenne ${avg} ms`, {
          avgMs: avg, bestMs: real.length ? Math.min(...real) : null, needMs: c.max, early: errors > 0, errors, progress: [times.length, c.rounds],
        }), 700);
      } else state = "between";
    }

    zone.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      if (g.paused) return;
      if (state === "idle" || state === "between") { sfx.click(); round(); return; }
      if (state === "go") {
        const ms = Math.round(g.now() - t0);
        sfx.bang();
        zone.classList.remove("shake"); void zone.offsetWidth; zone.classList.add("shake");
        record(ms, ms + " ms");
        return;
      }
      if (state === "wait" || state === "decoy") {
        sfx.bad();
        state = "x";
        record(1000, "TROP TÔT !");
      }
    });
    return () => (alive = false);
  },
};
