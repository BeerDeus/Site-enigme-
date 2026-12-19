// Panneau admin « Vérification avant le grand jour »
import { h } from "../util.js";
import { icon } from "../icons.js";
import { ctx } from "../logic.js";
import { PHOTOS } from "../content/perso.js";
import { runChecks, summary } from "../checks.js";

export function checkupPanel() {
  const list = runChecks({ perso: ctx.persoRaw || {}, photos: PHOTOS.map(Boolean), media: ctx.media || {} });
  const n = summary(list);
  const allOk = !n.ko && !n.warn;
  const body = h("div", { class: "chk-body", hidden: true });
  const groups = [...new Set(list.map((x) => x.group))];
  for (const gname of groups) {
    const items = list.filter((x) => x.group === gname);
    const gn = summary(items);
    body.append(h("div", { class: "chk-group" },
      h("div", { class: "chk-gt" }, gname, h("span", {}, gn.ko ? `${gn.ko} à faire` : gn.warn ? `${gn.warn} à revoir` : "complet")),
      ...items.sort((a, b) => ({ ko: 0, warn: 1, ok: 2 })[a.status] - ({ ko: 0, warn: 1, ok: 2 })[b.status]).map((x) =>
        h(x.link ? "a" : "div", { class: "chk-item " + x.status, href: x.link || undefined },
          icon(x.status === "ok" ? "check" : x.status === "warn" ? "sablier" : "croix", "", true),
          h("div", {}, h("b", {}, x.label), x.detail ? h("span", {}, x.detail) : null)))));
  }
  const toggle = h("button", { class: "btn small mt" + (allOk ? "" : " ink") }, allOk ? "Voir le détail" : "Voir ce qu'il reste");
  toggle.onclick = () => { body.hidden = !body.hidden; toggle.textContent = body.hidden ? (allOk ? "Voir le détail" : "Voir ce qu'il reste") : "Masquer"; };
  return h("div", { class: "paper mt chk" + (allOk ? " done" : "") },
    h("h3", { class: "h-type" }, "Vérification avant le grand jour"),
    h("p", { class: "small muted" }, "Tout ce que tu dois remplir : questions perso, photos, bandes, textes. Vert = prêt, orange = à relire, rouge = à faire. Touche une ligne pour aller la remplir."),
    h("div", { class: "chk-sum" },
      h("div", { class: "ko" }, h("b", {}, n.ko), "à faire"),
      h("div", { class: "warn" }, h("b", {}, n.warn), "à revoir"),
      h("div", { class: "ok" }, h("b", {}, n.ok), "prêts")),
    allOk ? h("p", { class: "chk-done" }, icon("check", "", true), " Tout est prêt. Elle peut commencer.") : null,
    toggle, body);
}
