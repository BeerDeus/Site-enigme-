import { h } from "../util.js";
import { icon } from "../icons.js";
import { sfx } from "../sfx.js";
import { tuned } from "./tune.js";

const CFG = {
  1: { goal: 14, time: 60000, ops: ["+", "-", "×"], max: 50 },
  2: { goal: 16, time: 60000, ops: ["+", "-", "×"], max: 99 },
  3: { goal: 18, time: 65000, ops: ["+", "-", "×", "2"], max: 99 },
  4: { goal: 20, time: 65000, ops: ["+", "-", "×", "2"], max: 150 },
};

export default {
  cfg: CFG,
  id: "calcul",
  name: "Comptabilité suspecte",
  icon: "registre",
  cat: "Calcul",
  titles: ["Le registre trafiqué", "Les comptes du casino", "La caisse noire", "Le blanchisseur"],
  brief(level, opts) {
    const c = tuned(CFG, level, opts);
    return {
      story: "Le registre du suspect est truffé de calculs. Vérifiez chaque ligne de tête : les chiffres ne mentent jamais.",
      rules: [
        `Résolvez ${c.goal} opérations en ${c.time / 1000} secondes.`,
        "Une erreur n'est pas éliminatoire mais vous fait perdre du temps.",
        c.ops.includes("2") ? "Certaines lignes cachent deux opérations." : null,
      ].filter(Boolean),
    };
  },
  mount(board, g) {
    const c = tuned(CFG, g.level, g.opts);
    let good = 0, input = "", answer = 0, ended = false;
    const R = g.rng;
    const line = h("div", { class: "g-big", style: { fontSize: "44px", minHeight: "60px" } });
    const ans = h("div", { style: { fontFamily: "var(--f-stamp)", fontSize: "44px", textAlign: "center", minHeight: "56px", borderBottom: "2px solid var(--ink)", margin: "4px 30px 0", color: "var(--ink-blue)" } });
    const card = h("div", { class: "paper lined margin", style: { padding: "18px 18px 18px 46px" } }, h("div", { class: "muted small" }, "Ligne de compte"), line, ans);
    const pad = h("div", { class: "keypad mt" });
    [1, 2, 3, 4, 5, 6, 7, 8, 9, "-", 0, "del"].forEach((k) => {
      const b = h("button", { class: "tile" }, k === "del" ? icon("retour") : String(k));
      b.onclick = () => press(k);
      pad.append(b);
    });
    board.append(card, pad);

    function gen() {
      const op = R.pick(c.ops);
      let a, b, txt;
      if (op === "+") { a = R.int(2, c.max); b = R.int(2, c.max); answer = a + b; txt = `${a} + ${b}`; }
      else if (op === "-") { a = R.int(5, c.max); b = R.int(1, a); answer = a - b; txt = `${a} − ${b}`; }
      else if (op === "×") { a = R.int(2, g.level >= 3 ? 12 : 9); b = R.int(2, 9); answer = a * b; txt = `${a} × ${b}`; }
      else { a = R.int(2, 9); b = R.int(2, 9); const d = R.int(1, 30); const plus = R() < 0.5; answer = a * b + (plus ? d : -d); txt = `${a} × ${b} ${plus ? "+" : "−"} ${d}`; }
      line.textContent = txt + " =";
      input = ""; ans.textContent = "";
      line.animate([{ opacity: 0, transform: "translateX(20px)" }, { opacity: 1, transform: "none" }], { duration: 200 });
      g.info(`Lignes vérifiées ${good}/${c.goal}`);
    }
    function press(k) {
      if (ended) return;
      sfx.click();
      if (k === "del") input = input.slice(0, -1);
      else if (k === "-") input = input.startsWith("-") ? input.slice(1) : "-" + input;
      else if (input.replace("-", "").length < 4) input += k;
      ans.textContent = input;
      const v = parseInt(input, 10);
      if (!isNaN(v) && String(v).length === String(answer).length && input !== "-") {
        if (v === answer) {
          good++; sfx.good();
          ans.style.color = "var(--green)";
          if (good >= c.goal) { ended = true; t.stop(); return setTimeout(() => g.done(true, `${(t.elapsed() / 1000).toFixed(1)} s`), 400); }
          setTimeout(() => { ans.style.color = ""; gen(); }, 220);
        } else {
          sfx.bad(); ans.style.color = "var(--red)"; t.add(-3000);
          card.classList.remove("shake"); void card.offsetWidth; card.classList.add("shake");
          setTimeout(() => { ans.style.color = ""; input = ""; ans.textContent = ""; }, 400);
        }
      }
    }
    const t = g.countdown(c.time, () => { if (!ended) { ended = true; g.done(false, `${good}/${c.goal} lignes`); } });
    gen();
    return () => t.stop();
  },
};
