import { h } from "../util.js";
import { icon } from "../icons.js";
import { sfx } from "../sfx.js";
import { tuned, vary } from "./tune.js";

const CFG = {
  1: { cols: 4, rows: 3, objects: 8, show: 8000, questions: 5, need: 4 },
  2: { cols: 4, rows: 4, objects: 10, show: 8000, questions: 5, need: 5 },
  3: { cols: 4, rows: 4, objects: 12, show: 7000, questions: 6, need: 5 },
  4: { cols: 4, rows: 5, objects: 12, show: 6000, questions: 6, need: 6 },
};
const COLORS = { rouge: "#b3261e", bleu: "#1f3a5f", vert: "#2f6b3a", doré: "#b98a19", noir: "#26201a" };
const ITEMS = { loupe: "loupe", cle: "clé", cadenas: "cadenas", horloge: "horloge", enveloppe: "enveloppe", lampe: "lampe", plume: "plume", appareil: "appareil photo", coeur: "cœur", piece: "pièce", sablier: "sablier", tampon: "tampon" };

export default {
  cfg: CFG,
  id: "temoin",
  name: "Le témoin",
  icon: "oeil",
  cat: "Observation",
  titles: ["La photo du crime", "Le bureau fouillé", "La vitrine brisée", "La scène figée"],
  brief(level, opts) {
    const c = tuned(CFG, level, opts);
    return {
      story: "Une photo de la scène de crime ne vous sera montrée qu'une seule fois. Ensuite, l'inspecteur vous interroge. Soyez un témoin parfait.",
      rules: [
        `Observez la scène pendant ${c.show / 1000} secondes.`,
        `Répondez ensuite à ${c.questions} questions : ${c.need === c.questions ? "sans faute" : `au moins ${c.need} justes`}.`,
        "Retenez les objets, leurs couleurs et leurs positions.",
      ],
    };
  },
  howto: [
    { icon: "appareil", text: "Une photo de la scène s'affiche quelques secondes : observez-la bien." },
    { icon: "oeil", text: "Retenez les objets, leur nombre, leur couleur et leur place." },
    { icon: "question", text: "La photo disparaît : répondez aux questions de l'inspecteur." },
  ],
  tips(m, level) {
    if (!m?.total) return null;
    const miss = m.missed || {};
    const worst = ["color", "where", "count", "absent"].sort((a, b) => (miss[b] || 0) - (miss[a] || 0))[0];
    if (!miss[worst]) return null;
    return vary({
      color: ["Les couleurs t'ont piégée : nomme-les dans ta tête pendant l'observation, « clé rouge, loupe bleue »…", "Pour les couleurs, retiens surtout les objets uniques : ce sont eux que l'inspecteur interroge."],
      where: ["Pour les positions, découpe la photo en quatre coins et retiens qui habite où.", "Les positions t'ont échappé : parcours la photo ligne par ligne, comme une page de livre."],
      count: ["Repère les objets en double : l'inspecteur adore demander « combien ».", "Compte chaque sorte d'objet pendant l'observation, « deux loupes, une clé » : ça sauve les « combien »."],
      absent: ["Fais l'inventaire des objets présents, un par un, avant de t'attarder sur les détails.", "Récite la liste des objets vus : celui qui manque sautera aux yeux à la question."],
    }[worst], miss[worst], m.good, level);
  },
  mount(board, g) {
    const c = tuned(CFG, g.level, g.opts);
    const R = g.rng;
    const cells = c.cols * c.rows;
    const positions = R.sample([...Array(cells).keys()], c.objects);
    const names = Object.keys(ITEMS);
    const kinds = R.sample(names, Math.ceil(c.objects * 0.6));
    const colorNames = Object.keys(COLORS);
    // objets : quelques doublons pour les questions de comptage
    const objs = positions.map((p, i) => ({ pos: p, name: i < kinds.length ? kinds[i] : R.pick(kinds), color: R.pick(colorNames) }));
    const count = (n) => objs.filter((o) => o.name === n).length;
    const uniques = kinds.filter((k) => count(k) === 1);
    const absent = names.filter((n) => !kinds.includes(n));

    const scene = h("div", {
      class: "g-card",
      style: { display: "grid", gridTemplateColumns: `repeat(${c.cols}, 1fr)`, gap: "6px", padding: "14px", position: "relative", maxWidth: "400px", margin: "0 auto" },
    });
    const cellEls = [];
    for (let i = 0; i < cells; i++) {
      const cell = h("div", { style: { aspectRatio: "1", borderRadius: "3px", background: "rgba(0,0,0,.04)", border: "1px dashed rgba(0,0,0,.12)", display: "grid", placeItems: "center", cursor: "default" } });
      cellEls.push(cell); scene.append(cell);
    }
    objs.forEach((o) => {
      const ic = icon(o.name);
      ic.style.cssText = `width:72%;height:72%;color:${COLORS[o.color]};transform:rotate(${(R() - 0.5) * 30}deg)`;
      cellEls[o.pos].append(ic);
    });
    const polaroid = h("div", { style: { background: "#fbf7ee", padding: "10px 10px 34px", boxShadow: "var(--shadow)", transform: "rotate(-1.5deg)", maxWidth: "430px", margin: "0 auto", position: "relative" } },
      scene, h("div", { class: "hand", style: { position: "absolute", bottom: "4px", left: "14px" } }, "Scène n°" + (100 + R.int(0, 899))));
    board.append(polaroid);
    const msg = h("div", { class: "g-msg" }, "Mémorisez…");
    board.append(msg);
    const qbox = h("div", { class: "mt" });
    board.append(qbox);

    // Questions
    const qs = [];
    const types = R.shuffle(["count", "color", "absent", "where", "count2", "color2", "where2"]);
    for (const t of types) {
      if (qs.length >= c.questions) break;
      if (t.startsWith("count")) {
        const n = R.pick(kinds);
        if (qs.some((q) => q.ref === n)) continue;
        const ans = count(n);
        const opts = R.shuffle([...new Set([ans, ans + 1, Math.max(0, ans - 1), ans + 2])]).slice(0, 4);
        if (!opts.includes(ans)) opts[0] = ans;
        qs.push({ ref: n, q: `Combien y avait-il d'objets « ${ITEMS[n]} » ?`, choices: opts.sort((a, b) => a - b).map(String), answer: String(ans) });
      } else if (t.startsWith("color") && uniques.length) {
        const n = R.pick(uniques);
        if (qs.some((q) => q.ref === n)) continue;
        const o = objs.find((x) => x.name === n);
        qs.push({ ref: n, q: `De quelle couleur était l'objet « ${ITEMS[n]} » ?`, choices: colorNames, answer: o.color, colors: true });
      } else if (t === "absent" && absent.length) {
        const a = R.pick(absent);
        const present = R.sample(kinds, 3);
        qs.push({ ref: a, q: "Lequel de ces objets n'était PAS sur la photo ?", choices: R.shuffle([a, ...present]), answer: a, icons: true });
      } else if (t.startsWith("where") && uniques.length) {
        const n = R.pick(uniques);
        if (qs.some((q) => q.ref === n)) continue;
        qs.push({ ref: n, q: `Où se trouvait l'objet « ${ITEMS[n]} » ? Touchez la case.`, where: objs.find((x) => x.name === n).pos });
      }
    }
    while (qs.length < c.questions) {
      const n = R.pick(kinds);
      qs.push({ ref: n, q: `Combien y avait-il d'objets « ${ITEMS[n]} » ?`, choices: ["1", "2", "3", "4"], answer: String(count(n)) });
    }

    let qi = 0, good = 0, ended = false;
    const t = g.countdown(c.show, () => startQuestions());
    g.info(`Observation`);

    async function startQuestions() {
      sfx.stamp();
      polaroid.animate([{ filter: "none" }, { filter: "brightness(3) blur(4px)" }, { filter: "brightness(0)" }], { duration: 500, fill: "forwards" });
      await new Promise((r) => g.timeout(r, 500));
      cellEls.forEach((cel) => (cel.innerHTML = ""));
      polaroid.animate([{ filter: "brightness(0)" }, { filter: "none" }], { duration: 300, fill: "forwards" });
      g.time(null);
      ask();
    }
    function ask() {
      if (qi >= qs.length) {
        ended = true;
        const missed = {};
        qs.forEach((q) => { if (!q.ok) { const k = q.where != null ? "where" : q.colors ? "color" : q.icons ? "absent" : "count"; missed[k] = (missed[k] || 0) + 1; } });
        const meta = { noClock: true, good, total: qs.length, need: c.need, errors: qs.length - good, progress: [good, c.need], missed };
        return g.timeout(() => g.done(good >= c.need, `${good}/${qs.length} bonnes réponses`, meta), 500);
      }
      const q = qs[qi];
      g.info(`Question ${qi + 1}/${qs.length}`);
      msg.textContent = "";
      qbox.innerHTML = "";
      const card = h("div", { class: "g-card fade-in" }, h("div", { style: { fontFamily: "var(--f-type)", fontSize: "17px", marginBottom: "12px" } }, q.q));
      const answer = (ok, el) => {
        if (ended) return;
        q.ok = ok;
        if (ok) { good++; sfx.good(); el?.classList.add("good"); } else { sfx.bad(); el?.classList.add("bad"); }
        qi++;
        g.timeout(ask, 550);
      };
      if (q.where != null) {
        cellEls.forEach((cel, i) => {
          cel.style.cursor = "pointer";
          cel.onclick = () => {
            cellEls.forEach((x) => { x.onclick = null; x.style.cursor = "default"; });
            cel.style.background = i === q.where ? "#cfe8c9" : "#f2c1bb";
            if (i !== q.where) cellEls[q.where].style.background = "#cfe8c9";
            g.timeout(() => cellEls.forEach((x) => (x.style.background = "rgba(0,0,0,.04)")), 500);
            answer(i === q.where);
          };
        });
      } else {
        const row = h("div", { class: "grid", style: { gridTemplateColumns: `repeat(${Math.min(q.choices.length, q.icons ? 4 : 3)}, 1fr)` } });
        q.choices.forEach((ch) => {
          let content = ch;
          if (q.icons) { content = icon(ch); content.style.cssText = "width:40px;height:40px"; }
          const b = h("button", { class: "tile", style: { height: "58px", fontSize: q.colors ? "17px" : "26px", color: q.colors ? COLORS[ch] : "" } }, content);
          if (q.colors) b.prepend(h("span", { style: { display: "inline-block", width: "14px", height: "14px", borderRadius: "50%", background: COLORS[ch], marginRight: "6px" } }));
          if (q.colors) b.style.display = "flex", b.style.alignItems = "center", b.style.justifyContent = "center";
          b.onclick = () => { row.querySelectorAll("button").forEach((x) => (x.disabled = true)); answer(ch === q.answer, b); };
          row.append(b);
        });
        card.append(row);
      }
      qbox.append(card);
    }
    return () => t.stop();
  },
};
