import { h, normalize } from "../util.js";
import { icon } from "../icons.js";
import { sfx } from "../sfx.js";
import { typewrite } from "../fx.js";
import { ENIGMES } from "../content/perso.js";
import { tuned } from "./tune.js";

const CFG = { 1: { hint: 90000 }, 2: { hint: 150000 }, 3: { hint: 240000 }, 4: { hint: 360000 } };

function lev(a, b) {
  const m = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) m[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return m[a.length][b.length];
}

export function checkAnswer(input, answers) {
  const v = normalize(input);
  return answers.some((a) => {
    const n = normalize(a);
    return v === n || v.replace(/ /g, "") === n.replace(/ /g, "") || (n.length >= 6 && lev(v, n) <= 1);
  });
}

export default {
  cfg: CFG,
  id: "enigme",
  name: "L'énigme",
  icon: "question",
  cat: "Souvenirs",
  resumable: true,
  titles: ["L'énigme"],
  perso: (opts) => ENIGMES[opts.set],
  brief(level, opts) {
    const e = ENIGMES[opts.set];
    return {
      title: e?.title,
      story: "Une lettre anonyme a été glissée sous votre porte. Elle parle de vous… et de quelqu'un que vous connaissez très bien.",
      rules: [
        "Une seule réponse par essai : réfléchissez bien avant de la soumettre.",
        "Majuscules et accents ne comptent pas.",
        e?.hint ? `Un indice se débloque après ${tuned(CFG, level, opts).hint / 1000} secondes.` : null,
      ].filter(Boolean),
    };
  },
  mount(board, g) {
    const e = ENIGMES[g.opts.set];
    if (!e) { board.append(h("div", { class: "g-msg bad" }, "Énigme introuvable.")); return; }
    const st = g.state.load() || { start: Date.now(), draft: "" };
    g.state.save(st);
    let ended = false;

    const text = h("div", { style: { fontFamily: "var(--f-type)", fontSize: "19px", lineHeight: 1.55, whiteSpace: "pre-line", minHeight: "4em" } });
    const letter = h("div", { class: "paper lined", style: { padding: "26px 20px 22px", transform: "rotate(-.6deg)" } },
      h("div", { class: "tape", style: { top: "-12px", left: "40%" } }),
      h("div", { class: "muted small", style: { marginBottom: "10px" } }, "Lettre anonyme"),
      text,
      h("div", { class: "hand", style: { textAlign: "right", marginTop: "10px" } }, "— Un admirateur"));
    const input = h("input", { class: "field", placeholder: "Votre réponse…", autocomplete: "off", spellcheck: "false", value: st.draft || "" });
    input.addEventListener("input", () => { st.draft = input.value; g.state.save(st); });
    const ok = h("button", { class: "btn ink", style: { flex: "0 0 auto" } }, icon("check"));
    const hintBox = h("div", { class: "mt" });
    board.append(letter, h("div", { class: "row mt" }, input, ok), hintBox);
    typewrite(text, e.text, 18);

    let hintTimer;
    if (e.hint) {
      const wait = tuned(CFG, g.level, g.opts).hint || 60000;
      const showHint = () => {
        hintBox.innerHTML = "";
        hintBox.append(h("div", { class: "paper fade-in", style: { padding: "12px 16px", transform: "rotate(1deg)", background: "#fff8c8" } }, h("span", { class: "hand" }, "Indice : " + e.hint)));
      };
      const left = wait - (Date.now() - st.start);
      if (left <= 0) showHint();
      else {
        const btn = h("div", { class: "g-msg small" });
        hintBox.append(btn);
        hintTimer = setInterval(() => {
          const l = wait - (Date.now() - st.start);
          if (l <= 0) { clearInterval(hintTimer); sfx.paper(); showHint(); }
          else btn.textContent = `Indice disponible dans ${Math.ceil(l / 1000)} s`;
        }, 500);
      }
    }
    const submit = () => {
      if (ended || !input.value.trim()) return;
      ended = true;
      const win = checkAnswer(input.value, e.answers);
      if (win) sfx.win(); else sfx.bad();
      g.done(win, win ? "bonne réponse" : `réponse : ${input.value.trim()}`);
    };
    ok.onclick = submit;
    input.addEventListener("keydown", (ev) => ev.key === "Enter" && submit());
    return () => clearInterval(hintTimer);
  },
};
