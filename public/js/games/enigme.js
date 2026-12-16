import { h, normalize } from "../util.js";
import { icon } from "../icons.js";
import { sfx } from "../sfx.js";
import { typewrite } from "../fx.js";
import { ENIGMES } from "../content/perso.js";
import { tuned, vary } from "./tune.js";

const CFG = { 1: { hint: 90000, props: 3 }, 2: { hint: 150000, props: 3 }, 3: { hint: 240000, props: 3 }, 4: { hint: 360000, props: 3 } };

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
        `${tuned(CFG, level, opts).props} propositions par essai, sans limite de temps.`,
        "Majuscules et accents ne comptent pas.",
        e?.hint ? `Un indice se débloque après ${tuned(CFG, level, opts).hint / 1000} secondes.` : null,
      ].filter(Boolean),
    };
  },
  howto: [
    { icon: "enveloppe", text: "Lisez attentivement la lettre anonyme : elle parle de vous deux." },
    { icon: "plume", text: "Tapez votre réponse et validez. Majuscules et accents ne comptent pas." },
    { icon: "lampe", text: "Pas de chrono, mais peu de propositions : prenez le temps de réfléchir." },
  ],
  tips(m, level, opts) {
    return vary([
      "Relis la lettre mot à mot : un détail qui semble anodin est souvent la clé.",
      "Pense aux lieux, aux dates, aux petites manies… c'est souvent là que se cache la réponse.",
      m?.hint ? "Relis l'indice à voix haute, puis la lettre : ils se répondent." : m?.hasHint ? "Laisse mûrir l'énigme : un indice se débloque avec le temps." : "Lis la lettre à voix haute : les jeux de mots s'entendent mieux qu'ils ne se lisent.",
      "Une réponse courte suffit souvent : un mot, un nom, un lieu.",
    ], m?.errors, level, String(opts?.set || "").length);
  },
  mount(board, g) {
    const e = ENIGMES[g.opts.set];
    if (!e) { board.append(h("div", { class: "g-msg bad" }, "Énigme introuvable.")); return; }
    const c = tuned(CFG, g.level, g.opts);
    const st = g.state.load() || { start: Date.now(), draft: "" };
    st.wrong ||= [];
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
    const tried = h("div", { class: "mt", style: { display: "flex", flexWrap: "wrap", gap: "6px 12px", fontFamily: "var(--f-type)" } });
    board.append(tried);
    const showTried = () => {
      tried.replaceChildren(...st.wrong.map((w) => h("span", { style: { textDecoration: "line-through", textDecorationColor: "var(--red)", textDecorationThickness: "2px", color: "var(--paper-2)" } }, w)));
      g.info(`${c.props - st.wrong.length} proposition${c.props - st.wrong.length > 1 ? "s" : ""}`);
    };
    showTried();
    const meta = () => ({ errors: st.wrong.length, maxProps: c.props, progress: [st.wrong.length, c.props], hasHint: !!e.hint, hint: !!e.hint && Date.now() - st.start >= (c.hint || 60000) });
    const submit = () => {
      const val = input.value.trim();
      if (ended || g.paused || !val) return;
      if (checkAnswer(val, e.answers)) {
        ended = true; sfx.win();
        g.done(true, st.wrong.length ? `trouvé en ${st.wrong.length + 1} propositions` : "bonne réponse", meta());
        return;
      }
      sfx.bad();
      st.wrong.push(val); st.draft = ""; input.value = ""; g.state.save(st); showTried();
      letter.classList.remove("shake"); void letter.offsetWidth; letter.classList.add("shake");
      if (st.wrong.length >= c.props) { ended = true; g.done(false, `propositions : ${st.wrong.join(", ")}`.slice(0, 170), meta()); }
      else g.msg(`Ce n'est pas ça… encore ${c.props - st.wrong.length} proposition${c.props - st.wrong.length > 1 ? "s" : ""}.`, "bad");
    };
    ok.onclick = submit;
    input.addEventListener("keydown", (ev) => ev.key === "Enter" && submit());
    return () => clearInterval(hintTimer);
  },
};
