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
    const sc = h("div", { class: "scanner" }, h("div", {}, h("div", { class: "pad" }, icon("empreinte", "", true)), h("div", { class: "txt" }, "IDENTIFICATION…")));
    document.body.append(sc);
    await new Promise((r) => setTimeout(r, 1500));
    sc.querySelector(".txt").textContent = "EMPREINTE RECONNUE";
    sfx.good();
    await new Promise((r) => setTimeout(r, 500));
    sc.remove();
    try { await backend.login(); }
    catch (e) {
      console.error(e);
      toast(e.code === "auth/unauthorized-domain" ? "Domaine non autorisé dans Firebase Auth." : "Connexion impossible : " + (e.code || e.message));
    }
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
        h("div", {}, "Durée :", h("b", {}, "74 jours")),
        h("div", {}, "Objectif :", h("b", {}, "remplir le coffre")))),
    btn,
    installHint()));
  setTimeout(() => { stamp.classList.add("slam"); sfx.stamp(); }, 900);
}

export function renderDenied(root, user) {
  const out = h("button", { class: "btn dark block" }, icon("sortie"), "Changer de compte");
  out.onclick = () => backend.logout();
  root.append(h("div", { class: "login" },
    h("div", { class: "paper center", style: { maxWidth: "380px" } },
      h("div", { class: "stamp slam", style: { fontSize: "40px", margin: "10px 0 20px" } }, "Accès refusé"),
      h("p", { style: { fontFamily: "var(--f-type)" } }, "Ce badge n'est pas habilité pour cette opération."),
      h("p", { class: "small muted" }, user.email)),
    out));
  sfx.stamp();
}
