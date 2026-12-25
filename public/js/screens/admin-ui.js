// Petites briques partagées par les écrans admin
import { h } from "../util.js";
import { icon } from "../icons.js";

// Volets ouverts : mémorisés, car l'écran est redessiné en direct quand elle joue
const opened = new Set();
export const openFold = (key) => opened.add(key);

// Volet repliable, contenu construit à la première ouverture. status : { tone: "ok" | "warn" | "ko" | "", text }
export function fold(key, title, status, build) {
  const st = typeof status === "string" ? { text: status } : status || {};
  const body = h("div", { class: "ad-fold-body" });
  const d = h("details", { class: "paper ad-fold", "data-key": key },
    h("summary", {}, h("b", {}, title), st.text ? h("span", { class: "ad-st " + (st.tone || "") }, st.text) : null, icon("suivant", "ad-chev")), body);
  let built = false;
  const fill = () => { if (!built) { built = true; body.append(...[build()].flat().filter(Boolean)); } };
  if (opened.has(key)) { d.open = true; fill(); }
  d.addEventListener("toggle", () => { if (d.open) { opened.add(key); fill(); } else opened.delete(key); });
  return d;
}

export const tile = (v, k) => h("div", { class: "act-tile" }, h("b", {}, v), h("span", {}, k));

export function linkCard(href, ic, title, sub, status) {
  return h("a", { class: "paper ad-link", href }, icon(ic, "", true),
    h("div", {}, h("b", {}, title), h("span", {}, sub), status ? h("span", { class: "ad-st " + (status.tone || "") }, status.text) : null), icon("suivant", "ad-chev"));
}
