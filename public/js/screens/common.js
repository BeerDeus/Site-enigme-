import { h, today, realToday, frDate, addDays } from "../util.js";
import { icon } from "../icons.js";
import { confirmBox, toast } from "../fx.js";
import { sound } from "../sfx.js";
import { backend } from "../backend.js";
import { isAdmin, ctx } from "../logic.js";
import { START_DAY, OPENING_DAY } from "../config.js";
import { badgeButton, menuButton } from "./carnet.js";

export function topbar({ back = null, title = null } = {}) {
  const snd = h("button", { class: "icon-btn", title: "Son" }, icon(sound.on ? "son" : "muet"));
  snd.onclick = () => { const on = sound.toggle(); snd.replaceChildren(icon(on ? "son" : "muet")); };
  const left = back
    ? h("a", { class: "icon-btn", href: back, title: "Retour" }, icon("retour"))
    : h("div", { class: "brand-wrap" }, ctx.agent ? badgeButton() : null, h("div", { class: "brand" }, ctx.agent ? null : icon("empreinte", "", true), "Opération 8 mars"));
  const right = h("div", { style: { display: "flex", gap: "8px" } }, snd);
  if (ctx.agent && !back) right.append(menuButton(isAdmin() ? "registre" : "engrenage"));
  if (isAdmin()) right.append(h("a", { class: "icon-btn", href: location.hash.startsWith("#/admin") ? "#/" : "#/admin", title: "Admin" }, icon(location.hash.startsWith("#/admin") ? "dossier" : "engrenage")));
  if (!back && !ctx.agent) {
    const out = h("button", { class: "icon-btn", title: "Déconnexion" }, icon("sortie"));
    out.onclick = async () => { if (await confirmBox("Tu pourras revenir à tout moment avec ton badge.", { title: "Quitter le QG ?", ok: "Se déconnecter", cancel: "Rester" })) backend.logout(); };
    right.append(out);
  }
  return h("div", { class: "topbar" }, left, title ? h("div", { class: "brand", style: { flex: 1, justifyContent: "center" } }, title) : null, right);
}

const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const standalone = () => window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

export function installHint() {
  if (standalone() || localStorage.getItem("hideInstall")) return null;
  const close = h("button", { class: "icon-btn", style: { width: "30px", height: "30px", color: "var(--ink)", position: "absolute", right: "8px", top: "8px" } }, icon("croix"));
  const share = icon("partage"); share.style.cssText = "width:22px;height:22px;color:var(--ink-blue)";
  const add = icon("ajout"); add.style.cssText = "width:22px;height:22px;color:var(--ink-blue)";
  const box = h("div", { class: "paper mt", style: { padding: "16px 44px 16px 16px", transform: "rotate(-.5deg)", marginTop: "28px" } },
    close,
    h("div", { class: "hand" }, "Installer le QG sur ton téléphone"),
    isIOS()
      ? h("div", { class: "small", style: { lineHeight: 1.7, marginTop: "6px" } }, "Dans Safari, touche ", share, " Partager, puis ", add, " « Sur l'écran d'accueil ».")
      : h("div", { class: "small", style: { lineHeight: 1.7, marginTop: "6px" } }, "Dans le menu du navigateur : « Installer l'application » / « Ajouter à l'écran d'accueil »."));
  close.onclick = () => { localStorage.setItem("hideInstall", 1); box.remove(); };
  return box;
}

// Compte modo : choisir la date à laquelle l'app est rendue
export function modoBar() {
  const sim = sessionStorage.getItem("simDay");
  const inp = h("input", { class: "field", type: "date", value: today(), min: addDays(START_DAY, -3), max: addDays(OPENING_DAY, 3) });
  const go = h("button", { class: "btn small ink" }, "Voir");
  const real = h("button", { class: "btn small dark" }, "Réel");
  go.onclick = () => {
    if (!inp.value) return;
    if (inp.value === realToday()) sessionStorage.removeItem("simDay"); else sessionStorage.setItem("simDay", inp.value);
    toast("Date affichée : " + frDate(inp.value));
    ctx.rerender();
  };
  real.onclick = () => { sessionStorage.removeItem("simDay"); ctx.rerender(); };
  return h("div", { class: "modo-bar" },
    h("div", { class: "small" }, h("b", {}, "Modo"), sim ? `date simulée : ${frDate(sim)}` : "date réelle", h("span", { class: "muted small" }, "Ton parcours est séparé du sien.")),
    h("div", { class: "row" }, inp, go, sim ? real : null));
}
