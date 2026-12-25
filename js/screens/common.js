import { h } from "../util.js";
import { icon } from "../icons.js";
import { confirmBox } from "../fx.js";
import { sound } from "../sfx.js";
import { backend } from "../backend.js";
import { isAdmin, ctx } from "../logic.js";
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

// Pourquoi l'audience passe du samedi 6 au lundi 8 mars : le vrai texte, avec sa source
export function legalNote() {
  return h("blockquote", { class: "law-note" },
    h("p", {}, "« Le délai qui expirerait normalement un samedi, un dimanche ou un jour férié ou chômé est prorogé jusqu'au premier jour ouvrable suivant. »"),
    h("a", { href: "https://www.legifrance.gouv.fr/loda/article_lc/LEGIARTI000006411003/2024-11-22", target: "_blank", rel: "noopener noreferrer" }, "Code de procédure civile, article 642 · Légifrance"));
}
