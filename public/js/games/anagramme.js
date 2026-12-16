import { h, normalize } from "../util.js";
import { icon } from "../icons.js";
import { sfx } from "../sfx.js";
import { wordsOfLength } from "../content/words.js";
import { MOTS_PERSO } from "../content/perso.js";
import { tuned, vary } from "./tune.js";

const CFG = {
  1: { words: 4, lens: [6], time: 120000 },
  2: { words: 5, lens: [6, 7], time: 140000 },
  3: { words: 5, lens: [7, 8], time: 150000 },
  4: { words: 6, lens: [8], time: 160000 },
};

export default {
  cfg: CFG,
  id: "anagramme",
  name: "Lettres anonymes",
  icon: "lettres",
  cat: "Lettres",
  titles: ["La lettre anonyme", "Le corbeau", "Les coupures de journaux", "Le message du corbeau"],
  brief(level, opts) {
    const c = tuned(CFG, level, opts);
    return {
      story: "Le corbeau a découpé ses mots dans les journaux et mélangé les lettres. Remettez-les dans l'ordre pour lire son message.",
      rules: [
        `${c.words} mots à reconstituer en ${Math.round(c.time / 1000)} secondes.`,
        "Touchez les lettres dans l'ordre. Touchez une lettre placée pour la retirer.",
        "« Passer » change de mot mais coûte 15 secondes.",
      ],
    };
  },
  howto: [
    { icon: "lettres", text: "Les lettres d'un mot ont été mélangées : touchez-les dans le bon ordre." },
    { icon: "retour", text: "Touchez une lettre déjà placée pour la remettre dans le tas." },
    { icon: "suivant", text: "Bloquée ? « Passer » donne un autre mot, mais coûte 15 secondes." },
  ],
  tips(m, level) {
    if (!m?.progress) return null;
    const [n, goal] = m.progress;
    if (m.skips >= 2) return `${m.skips} « Passer » = ${m.skips * 15} s envolées : insiste un peu avant de changer de mot.`;
    if (goal - n <= 1) return `${n} mots sur ${goal} : le message du corbeau était presque lisible !`;
    return vary([
      "Cherche d'abord une fin de mot courante (-TION, -EUR, -ETTE, -ER) et pars de la fin.",
      "Place d'abord les lettres rares (K, Z, X, J…) : les voyelles se caseront autour.",
      "Repère les duos qui vont ensemble (CH, QU, OU, AN) : le mot se reconstruit par morceaux.",
    ], n, m.errors, level);
  },
  mount(board, g) {
    const c = tuned(CFG, g.level, g.opts);
    const pool = c.lens.flatMap((n) => wordsOfLength(n, g.opts.practice ? [] : MOTS_PERSO));
    // opts.words : mots imposés (thème), joués en premier et dans l'ordre, puis le tirage habituel
    const forced = (g.opts.words || []).map((w) => normalize(w).replace(/[^a-z]/g, "").toUpperCase()).filter((w) => new Set(w).size > 1);
    const words = [...new Set([...forced, ...g.rng.shuffle(pool)])];
    let wi = 0, done = 0, word = "", letters = [], placed = [], ended = false, skips = 0, errors = 0;
    const meta = () => ({ progress: [done, c.words], errors, skips });

    const slots = h("div", { style: { display: "flex", justifyContent: "center", gap: "5px", flexWrap: "wrap", minHeight: "62px", margin: "10px 0 16px" } });
    const bank = h("div", { style: { display: "flex", justifyContent: "center", gap: "8px", flexWrap: "wrap", minHeight: "60px" } });
    const skip = h("button", { class: "btn dark small mt" }, icon("rafraichir"), "Passer (−15 s)");
    board.append(h("div", { class: "paper", style: { padding: "16px 10px" } }, h("div", { class: "muted small center" }, "Reconstituez le mot"), slots, bank), h("div", { class: "center" }, skip));

    const tileStyle = (paperish) => ({
      width: "40px", height: "50px", display: "grid", placeItems: "center", fontFamily: "var(--f-stamp)", fontSize: "28px",
      background: paperish ? "#fbf7ee" : "#26201a", color: paperish ? "var(--ink)" : "#f4ecd8", boxShadow: "0 2px 4px rgba(0,0,0,.35)",
      cursor: "pointer", border: 0, borderRadius: "2px",
    });

    function load() {
      word = words[wi++ % words.length];
      do { letters = g.rng.shuffle(word.split("").map((ch, i) => ({ ch, i }))); } while (letters.map((l) => l.ch).join("") === word);
      placed = [];
      render();
      g.info(`Mot ${done + 1}/${c.words}`);
    }
    function render() {
      slots.innerHTML = ""; bank.innerHTML = "";
      for (let i = 0; i < word.length; i++) {
        const l = placed[i];
        const s = h("button", { style: { ...tileStyle(true), background: l ? "#fbf7ee" : "transparent", boxShadow: l ? tileStyle(true).boxShadow : "none", borderBottom: "3px solid var(--ink)", transform: l ? `rotate(${((l.i * 37) % 9) - 4}deg)` : "" } }, l ? l.ch : "");
        if (l) s.onclick = () => { sfx.paper(); placed.splice(i, 1); render(); };
        slots.append(s);
      }
      letters.forEach((l) => {
        if (placed.includes(l)) return;
        const b = h("button", { style: { ...tileStyle(l.i % 3 !== 0), transform: `rotate(${((l.i * 53) % 13) - 6}deg)`, fontFamily: l.i % 2 ? "var(--f-stamp)" : "var(--f-type)" } }, l.ch);
        b.onclick = () => { if (ended || g.paused) return; sfx.type(); placed.push(l); render(); check(); };
        bank.append(b);
      });
    }
    function check() {
      if (placed.length !== word.length) return;
      const guess = placed.map((l) => l.ch).join("");
      if (guess === word) {
        sfx.good(); done++;
        slots.animate([{ transform: "scale(1)" }, { transform: "scale(1.08)" }, { transform: "scale(1)" }], { duration: 300 });
        if (done >= c.words) { ended = true; t.stop(); return g.timeout(() => g.done(true, `${(t.elapsed() / 1000).toFixed(0)} s`, meta()), 500); }
        g.timeout(load, 450);
      } else {
        sfx.bad(); errors++;
        slots.classList.remove("shake"); void slots.offsetWidth; slots.classList.add("shake");
      }
    }
    skip.onclick = () => { if (ended || g.paused) return; skips++; t.add(-15000); g.msg(`C'était « ${word} »`, "bad"); load(); };
    const t = g.countdown(c.time, () => { if (!ended) { ended = true; g.done(false, `${done}/${c.words} mots`, meta()); } });
    load();
    return () => t.stop();
  },
};
