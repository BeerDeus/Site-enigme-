import { h } from "../util.js";
import { icon } from "../icons.js";
import { sfx, sound } from "../sfx.js";
import { backend } from "../backend.js";
import { toast } from "../fx.js";
import { installHint } from "./common.js";

export function renderLogin(root) {
  const btn = h("button", { class: "btn block pulse" }, icon("empreinte", "", true), "Présenter son badge");
  btn.onclick = async () => {
    sound.unlock(); sfx.click();
    btn.disabled = true;
    const txt = h("div", { class: "txt" }, "IDENTIFICATION…");
    const sc = h("div", { class: "scanner" }, h("div", { class: "scan-box" }, h("div", { class: "pad" }, icon("empreinte", "", true)), txt));
    document.body.append(sc);
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    // La connexion part tout de suite (sinon la popup est bloquée sur iPhone) ; l'animation tourne en parallèle
    const minShow = wait(1400);
    try {
      await backend.login();
      await minShow;
      sc.classList.add("ok");
      txt.textContent = "EMPREINTE RECONNUE";
      sfx.good();
      await wait(700);
    } catch (e) {
      console.error(e);
      await minShow;
      sc.classList.add("ko");
      txt.textContent = "ACCÈS REFUSÉ";
      sfx.bad();
      await wait(900);
      if (!["auth/popup-closed-by-user", "auth/cancelled-popup-request"].includes(e.code))
        toast(e.code === "auth/unauthorized-domain" ? "Domaine non autorisé dans Firebase Auth." : "Connexion impossible : " + (e.code || e.message));
    }
    sc.remove();
    btn.disabled = false;
  };
  const stamp = h("div", { class: "stamp" }, "Confidentiel");
  root.append(h("div", { class: "login" },
    h("div", { class: "folder cover", "data-tab": "DOSSIER N°0803" },
      h("div", { class: "clip" }),
      h("div", {},
        h("div", { class: "small", style: { fontFamily: "var(--f-type)", color: "var(--ink-soft)", letterSpacing: ".2em" } }, "BRIGADE SPÉCIALE"),
        h("div", { class: "title", style: { marginTop: "10px" } }, "Opération", h("br"), h("span", {}, "8 mars"))),
      stamp,
      h("div", { class: "lines" },
        h("div", {}, "Agent :", h("b", {}, "classé secret")),
        h("div", {}, "Durée :", h("b", {}, "67 affaires")),
        h("div", {}, "Objectif :", h("b", {}, "remplir le coffre")))),
    btn,
    installHint()));
  setTimeout(() => { stamp.classList.add("slam"); sfx.stamp(); }, 900);
}

export function renderDenied(root, user) {
  const out = h("button", { class: "btn dark block mt" }, icon("sortie"), "Changer de compte");
  out.onclick = () => backend.logout();
  root.append(h("div", { class: "login" },
    h("div", { class: "paper center", style: { maxWidth: "380px" } },
      h("div", { class: "stamp slam", style: { fontSize: "34px", margin: "10px 0 16px" } }, "Badge inconnu"),
      h("p", { style: { fontFamily: "var(--f-type)" } }, "Ce compte n'est pas habilité pour cette opération."),
      h("p", { class: "small muted" }, user.email),
      h("p", { class: "small", style: { marginTop: "14px" } }, "Reviens avec le compte Google qui a reçu l'ordre de mission.")),
    out));
  sfx.stamp();
}
