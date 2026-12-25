// Panneau admin : ce qu'il reste à remplir (rien d'autre quand tout est prêt)
import { h } from "../util.js";
import { icon } from "../icons.js";
import { ctx } from "../logic.js";
import { PHOTOS } from "../content/perso.js";
import { runChecks } from "../checks.js";

export function checkupPanel() {
  const todo = runChecks({ perso: ctx.persoRaw || {}, photos: PHOTOS.map(Boolean), media: ctx.media || {}, tuning: ctx.tuning || {} })
    .filter((x) => x.status !== "ok").sort((a, b) => (a.status === "ko" ? 0 : 1) - (b.status === "ko" ? 0 : 1));
  if (!todo.length) return h("div", { class: "paper act-alert ok ad-allok" }, icon("check", "", true), h("span", {}, "Tout le contenu est prêt."));
  return h("div", { class: "paper" }, h("div", { class: "ad-k first" }, `Reste à voir · ${todo.length}`),
    todo.map((x) => h(x.link ? "a" : "div", { class: "chk-item " + x.status, href: x.link || null },
      icon(x.status === "warn" ? "sablier" : "croix", "", true), h("div", {}, h("b", {}, x.label), x.detail ? h("span", {}, x.detail) : null))));
}
