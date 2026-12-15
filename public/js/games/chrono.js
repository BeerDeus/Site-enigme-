import { h } from "../util.js";
import { icon } from "../icons.js";
import { sfx } from "../sfx.js";
import { CHRONO } from "../content/perso.js";
import { tuned } from "./tune.js";

const CFG = { 1: { checks: 3, detail: true }, 2: { checks: 3, detail: false }, 3: { checks: 2, detail: false }, 4: { checks: 1, detail: false } };

export default {
  cfg: CFG,
  id: "chrono",
  name: "Reconstitution",
  icon: "pellicule",
  cat: "Souvenirs",
  resumable: true,
  titles: ["Reconstitution"],
  perso: (opts) => CHRONO[opts.set],
  brief(level, opts) {
    const c = tuned(CFG, level, opts);
    return {
      title: CHRONO[opts.set]?.title,
      story: "Les photos de l'enquête sont tombées par terre. Remettez les événements dans l'ordre chronologique : le plus ancien en haut.",
      rules: [
        "Faites glisser les fiches (ou utilisez les flèches) pour les ordonner.",
        `Vous pouvez soumettre ${c.checks} fois.`,
        c.detail ? "Après chaque vérification, les fiches bien placées sont marquées." : "Après chaque vérification, seul le nombre de fiches bien placées est indiqué.",
      ],
    };
  },
  mount(board, g) {
    const c = tuned(CFG, g.level, g.opts);
    const set = CHRONO[g.opts.set];
    if (!set) { board.append(h("div", { class: "g-msg bad" }, "Reconstitution introuvable.")); return; }
    const saved = g.state.load();
    let order = saved?.order || g.rng.shuffle(set.events.map((_, i) => i));
    if (order.every((v, i) => v === i)) order = order.reverse();
    let checks = saved?.checks || 0, marks = saved?.marks || [], ended = false;

    const list = h("div", { style: { display: "grid", gap: "8px", position: "relative" } });
    const submit = h("button", { class: "btn block mt" }, icon("tampon"), "Valider la chronologie");
    board.append(list, submit);

    function render() {
      list.innerHTML = "";
      order.forEach((ev, pos) => {
        const item = h("div", {
          class: "paper",
          style: { padding: "12px 10px 12px 14px", display: "flex", alignItems: "center", gap: "10px", touchAction: "none", transform: `rotate(${((ev * 7) % 5) - 2}deg)`, borderLeft: marks[pos] ? "6px solid var(--green)" : "6px solid transparent" },
        },
          h("span", { style: { fontFamily: "var(--f-stamp)", fontSize: "26px", color: "var(--red)", width: "26px" } }, pos + 1),
          h("span", { style: { flex: 1, fontFamily: "var(--f-type)", fontSize: "16px" } }, set.events[ev]),
          h("button", { class: "icon-btn", style: { width: "34px", height: "34px", color: "var(--ink)", transform: "rotate(90deg)" }, onclick: () => move(pos, -1) }, icon("retour")),
          h("button", { class: "icon-btn", style: { width: "34px", height: "34px", color: "var(--ink)", transform: "rotate(90deg)" }, onclick: () => move(pos, 1) }, icon("suivant")));
        dragify(item, pos);
        list.append(item);
      });
      g.info(`Vérifications ${checks}/${c.checks}`);
    }
    function move(pos, d) {
      const np = pos + d;
      if (ended || np < 0 || np >= order.length) return;
      [order[pos], order[np]] = [order[np], order[pos]];
      marks = []; sfx.paper(); persist(); render();
    }
    function persist() { g.state.save({ order, checks, marks }); }

    // Glisser-déposer tactile
    function dragify(item, pos) {
      let startY = 0, dy = 0, dragging = false, h0 = 0;
      item.addEventListener("pointerdown", (e) => {
        if (e.target.closest("button") || ended) return;
        dragging = true; startY = e.clientY; dy = 0; h0 = item.getBoundingClientRect().height + 8;
        item.setPointerCapture(e.pointerId);
        item.style.zIndex = 5; item.style.transition = "none"; item.style.boxShadow = "0 18px 30px rgba(0,0,0,.5)";
      });
      item.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        dy = e.clientY - startY;
        item.style.transform = `translateY(${dy}px) scale(1.03)`;
      });
      const end = () => {
        if (!dragging) return;
        dragging = false;
        const shift = Math.round(dy / h0);
        const np = Math.max(0, Math.min(order.length - 1, pos + shift));
        if (np !== pos) { const [v] = order.splice(pos, 1); order.splice(np, 0, v); marks = []; sfx.paper(); persist(); }
        render();
      };
      item.addEventListener("pointerup", end);
      item.addEventListener("pointercancel", end);
    }

    submit.onclick = () => {
      if (ended) return;
      checks++;
      const correct = order.map((v, i) => v === i);
      const n = correct.filter(Boolean).length;
      if (n === order.length) { ended = true; persist(); sfx.win(); render(); return setTimeout(() => g.done(true, `${checks} vérification(s)`), 600); }
      sfx.bad();
      marks = c.detail ? correct : [];
      persist(); render();
      g.msg(`${n} fiche${n > 1 ? "s" : ""} sur ${order.length} bien placée${n > 1 ? "s" : ""}.`, "bad");
      if (checks >= c.checks) { ended = true; setTimeout(() => g.done(false, `${n}/${order.length}`), 900); }
    };
    render();
    if (checks >= c.checks) { ended = true; setTimeout(() => g.done(false, "vérifications épuisées"), 300); }
  },
};
