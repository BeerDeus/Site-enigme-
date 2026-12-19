import { h } from "../util.js";
import { icon } from "../icons.js";
import { sfx } from "../sfx.js";
import { tuned, vary } from "./tune.js";

const CFG = {
  1: { len: 4, tries: 9 },
  2: { len: 4, tries: 7 },
  3: { len: 5, tries: 9 },
  4: { len: 5, tries: 7 },
};

export default {
  cfg: CFG,
  id: "cadenas",
  name: "Le cadenas à code",
  icon: "cadenas",
  cat: "Logique",
  resumable: true,
  titles: ["La valise du suspect", "Le casier 117", "Le coffre de l'antiquaire", "Le cadenas du Dr. Moreau"],
  brief(level, opts) {
    const c = tuned(CFG, level, opts);
    return {
      story: "Une mallette scellée par un cadenas à molettes. Chaque essai fait cliqueter le mécanisme : écoutez bien ce qu'il vous dit.",
      rules: [
        `Le code fait ${c.len} chiffres, tous différents.`,
        `Vous avez ${c.tries} essais.`,
        "Pastille verte : bon chiffre, bonne place. Pastille dorée : bon chiffre, mauvaise place.",
        "Pas de limite de temps : réfléchissez !",
      ],
    };
  },
  howto: [
    { icon: "clavier", text: "Composez un code (chiffres tous différents) puis validez avec la coche verte." },
    { icon: "cadenas", text: "Vert : bon chiffre bien placé. Doré : bon chiffre, mais ailleurs." },
    { icon: "loupe", text: "Croisez les indices de chaque essai pour déduire le code." },
  ],
  tips(m, level) {
    if (!m?.tries) return null;
    if (m.reused) return "Un essai sans aucune pastille élimine tous ses chiffres : ne les rejoue plus jamais.";
    if (m.allDigits) return vary([
      "Tu avais trouvé tous les bons chiffres ! Ensuite, ne déplace que deux chiffres à la fois pour lire l'effet.",
      "Les bons chiffres étaient là : garde ceux qui sont verts en place et fais tourner les autres.",
    ], m.tries, level);
    return vary([
      "Commence par des codes aux chiffres jamais testés : en 2 ou 3 essais, tu sais lesquels sont dans le code.",
      "Change un seul chiffre entre deux essais : la différence de pastilles te dit tout de lui.",
      `Ton meilleur essai : ${m.best} pastille${m.best > 1 ? "s" : ""} sur ${m.len}. Repars de lui et modifie un chiffre à la fois.`,
    ], m.tries, m.best, level);
  },
  mount(board, g) {
    const c = tuned(CFG, g.level, g.opts);
    const code = g.rng.sample([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], c.len);
    const saved = g.state.load() || { history: [] };
    const history = saved.history;
    let cur = [], ended = false;
    // Résumé des essais (sans les chiffres) pour le conseil du Commissaire
    const meta = () => {
      const dead = new Set();
      let reused = 0;
      history.forEach((hh) => { if (hh.g.some((d) => dead.has(d))) reused++; if (!hh.ok && !hh.mid) hh.g.forEach((d) => dead.add(d)); });
      return {
        tries: history.length, maxTries: c.tries, len: c.len, errors: history.filter((hh) => hh.ok < c.len).length, progress: [history.length, c.tries],
        history: history.map((hh) => [hh.ok, hh.mid]), best: Math.max(0, ...history.map((hh) => hh.ok + hh.mid)),
        allDigits: history.some((hh) => hh.ok + hh.mid === c.len), reused,
      };
    };

    const hist = h("div", { class: "g-card", style: { padding: "10px 14px", minHeight: "60px", maxHeight: "34vh", overflowY: "auto" } });
    const display = h("div", { style: { display: "flex", justifyContent: "center", gap: "8px", margin: "14px 0" } });
    const wheels = Array.from({ length: c.len }, () => {
      const w = h("div", {
        style: {
          width: "48px", height: "64px", borderRadius: "6px", display: "grid", placeItems: "center", fontFamily: "var(--f-stamp)", fontSize: "38px",
          background: "linear-gradient(180deg,#7a5510,#f3d27a 30%,#d4a62a 50%,#f3d27a 70%,#7a5510)", color: "#2b1d08",
          boxShadow: "inset 0 0 0 2px rgba(0,0,0,.35), 0 4px 10px rgba(0,0,0,.4)",
        },
      }, "–");
      display.append(w);
      return w;
    });
    const pad = h("div", { class: "keypad" });
    const keys = {};
    [1, 2, 3, 4, 5, 6, 7, 8, 9, "del", 0, "ok"].forEach((k) => {
      const b = h("button", { class: "tile" }, k === "del" ? icon("retour") : k === "ok" ? icon("check") : String(k));
      if (k === "ok") { b.style.background = "#2f6b3a"; b.style.color = "#fff"; }
      b.onclick = () => press(k);
      keys[k] = b;
      pad.append(b);
    });
    board.append(hist, display, pad);

    function renderHist() {
      hist.innerHTML = "";
      if (!history.length) hist.append(h("div", { class: "muted small center", style: { padding: "12px" } }, "Aucun essai pour l'instant."));
      history.forEach((hh, i) => {
        const dots = h("div", { style: { display: "flex", gap: "4px", flexWrap: "wrap", width: "64px" } },
          ...Array.from({ length: hh.ok }, () => h("i", { style: { width: "12px", height: "12px", borderRadius: "50%", background: "#2f6b3a" } })),
          ...Array.from({ length: hh.mid }, () => h("i", { style: { width: "12px", height: "12px", borderRadius: "50%", background: "#d4a62a" } })),
          ...Array.from({ length: c.len - hh.ok - hh.mid }, () => h("i", { style: { width: "12px", height: "12px", borderRadius: "50%", border: "1.5px solid rgba(0,0,0,.25)" } })));
        hist.append(h("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px dashed rgba(0,0,0,.15)" } },
          h("span", { class: "muted small" }, `#${i + 1}`),
          h("span", { style: { fontFamily: "var(--f-stamp)", fontSize: "26px", letterSpacing: ".3em" } }, hh.g.join("")),
          dots));
      });
      hist.scrollTop = hist.scrollHeight;
      g.info(`Essais ${history.length}/${c.tries}`);
    }
    function renderCur() {
      wheels.forEach((w, i) => (w.textContent = cur[i] ?? "–"));
      Object.entries(keys).forEach(([k, b]) => { if (!isNaN(k)) b.disabled = cur.includes(+k); b.style.opacity = b.disabled ? ".35" : ""; });
    }
    function press(k) {
      if (ended) return;
      sfx.click();
      if (k === "del") cur.pop();
      else if (k === "ok") return submit();
      else if (cur.length < c.len && !cur.includes(k)) {
        cur.push(k);
        wheels[cur.length - 1].animate([{ transform: "rotateX(90deg)" }, { transform: "none" }], { duration: 180 });
      }
      renderCur();
    }
    function submit() {
      if (cur.length !== c.len) { g.msg(`Il faut ${c.len} chiffres.`, "bad"); return; }
      let ok = 0, mid = 0;
      cur.forEach((d, i) => { if (code[i] === d) ok++; else if (code.includes(d)) mid++; });
      history.push({ g: cur.slice(), ok, mid });
      g.state.save({ history });
      cur = [];
      renderHist(); renderCur();
      if (ok === c.len) {
        ended = true; sfx.unlock(); sfx.win();
        wheels.forEach((w, i) => { w.textContent = code[i]; w.style.background = "linear-gradient(180deg,#1f4a27,#7be08b 50%,#1f4a27)"; });
        return g.timeout(() => g.done(true, `ouvert en ${history.length} essais`, meta()), 900);
      }
      sfx.bad();
      if (history.length >= c.tries) {
        ended = true;
        wheels.forEach((w, i) => (w.textContent = code[i]));
        return g.timeout(() => g.done(false, `code ${code.join("")}`, meta()), 1200);
      }
      g.msg(ok || mid ? "Le mécanisme réagit…" : "Rien ne bouge.", "");
    }
    renderHist(); renderCur();
    if (history.length >= c.tries) { ended = true; g.timeout(() => g.done(false, `code ${code.join("")}`, meta()), 300); }
  },
};
