import { h } from "../util.js";
import { sfx } from "../sfx.js";
import { QUIZ } from "../content/perso.js";
import { tuned, vary } from "./tune.js";

const CFG = { 1: { per: 15000, miss: 1 }, 2: { per: 12000, miss: 1 }, 3: { per: 10000, miss: 0 }, 4: { per: 8000, miss: 0 } };

export default {
  cfg: CFG,
  id: "quiz",
  name: "Interrogatoire",
  icon: "lampe",
  cat: "Souvenirs",
  titles: ["Interrogatoire"],
  perso: (opts) => QUIZ[opts.set],
  brief(level, opts) {
    const c = tuned(CFG, level, opts);
    const set = QUIZ[opts.set];
    const n = set?.questions.length || 5;
    return {
      title: set?.title,
      story: "Lampe braquée sur le visage, le commissaire vous interroge sur… votre propre histoire. Un vrai témoin n'hésite pas.",
      rules: [
        `${n} questions, ${c.per / 1000} secondes chacune.`,
        c.miss ? `Au maximum ${c.miss} erreur autorisée.` : "Aucune erreur autorisée.",
      ],
    };
  },
  howto: [
    { icon: "lampe", text: "Le commissaire vous pose des questions sur votre propre histoire." },
    { icon: "check", text: "Touchez la bonne réponse parmi les propositions." },
    { icon: "sablier", text: "Chaque question a son propre chrono : sans réponse, elle compte fausse." },
  ],
  tips(m, level) {
    if (!m?.total) return null;
    if (m.timeouts) return "Une question est partie sans réponse : fie-toi à ta première intuition, c'est souvent la bonne.";
    return vary([
      "Relis la question jusqu'au bout avant de répondre : le piège se cache souvent dans un seul mot.",
      "Ferme les yeux une seconde et revis la scène : le souvenir revient souvent tout seul.",
      "Pas de panique, agent : la réponse est dans ta mémoire… et peut-être dans une vieille photo.",
    ], m.wrong, m.progress?.[0], level);
  },
  mount(board, g) {
    const c = tuned(CFG, g.level, g.opts);
    const set = QUIZ[g.opts.set];
    if (!set) { board.append(h("div", { class: "g-msg bad" }, "Questionnaire introuvable.")); return; }
    const qs = set.questions;
    let qi = 0, wrong = 0, ended = false, t, timeouts = 0;
    const meta = () => ({ noClock: true, wrong, errors: wrong, total: qs.length, miss: c.miss, timeouts, progress: [qi, qs.length] });

    const lamp = h("div", { style: { position: "absolute", left: "50%", top: "-40px", width: "120%", height: "260px", transform: "translateX(-50%)", background: "radial-gradient(ellipse at 50% 0, rgba(255,236,170,.35), transparent 70%)", pointerEvents: "none" } });
    const box = h("div", { style: { position: "relative" } }, lamp);
    board.append(box);

    function ask() {
      if (qi >= qs.length) { ended = true; return g.timeout(() => g.done(wrong <= c.miss, `${qs.length - wrong}/${qs.length}`, meta()), 400); }
      const q = qs[qi];
      g.info(`Question ${qi + 1}/${qs.length} · erreurs ${wrong}/${c.miss}`);
      const order = g.rng.shuffle(q.choices.map((ch, i) => ({ ch, i })));
      const card = h("div", { class: "paper fade-in", style: { position: "relative" } },
        h("div", { class: "muted small" }, `Q${qi + 1}`),
        h("div", { style: { fontFamily: "var(--f-type)", fontSize: "20px", margin: "6px 0 16px", lineHeight: 1.3 } }, q.q));
      const list = h("div", { class: "grid" });
      const answer = (i, b) => {
        if (ended || card.dataset.done || (b && g.paused)) return;
        card.dataset.done = 1;
        if (!b) timeouts++;
        t?.stop();
        const ok = i === q.answer;
        list.querySelectorAll("button").forEach((x) => (x.disabled = true));
        if (ok) { sfx.good(); b?.classList.add("good"); }
        else {
          sfx.bad(); wrong++; b?.classList.add("bad");
          const right = [...list.children].find((x) => +x.dataset.i === q.answer);
          right?.classList.add("good");
        }
        if (wrong > c.miss) { ended = true; qi++; return g.timeout(() => g.done(false, `${qi - wrong}/${qs.length}`, meta()), 900); }
        qi++;
        g.timeout(() => { card.remove(); ask(); }, 900);
      };
      order.forEach(({ ch, i }) => {
        const b = h("button", { class: "tile", "data-i": i, style: { minHeight: "54px", fontFamily: "var(--f-type)", fontSize: "17px", padding: "10px", textAlign: "left", justifyContent: "start", display: "flex" } }, ch);
        b.onclick = () => answer(i, b);
        list.append(b);
      });
      card.append(list);
      box.append(card);
      t = g.countdown(c.per, () => answer(-1, null));
    }
    ask();
    return () => t?.stop();
  },
};
