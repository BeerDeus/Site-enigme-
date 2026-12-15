import { h, today, realToday, frDateShort, euros } from "../util.js";
import { icon } from "../icons.js";
import { toast } from "../fx.js";
import { BASE_POT, LEVEL_NAMES } from "../config.js";
import { GAMES } from "../games/index.js";
import { ctx, caseInfo, stats, SCHEDULE } from "../logic.js";
import { backend } from "../backend.js";
const admin = new Proxy({}, { get: (_, k) => backend.admin[k] });
import { topbar } from "./common.js";

export function renderAdmin(root) {
  const S = ctx.state;
  const st = stats();
  root.append(topbar({ title: "Admin" }));

  // ---------- Résumé ----------
  root.append(h("div", { class: "paper" },
    h("h2", { class: "h-stamp", style: { fontSize: "28px" } }, "Tableau de bord"),
    h("div", { class: "grid mt", style: { gridTemplateColumns: "1fr 1fr" } },
      kv("Cagnotte", euros(S.pot)),
      kv("Max théorique", euros(st.maxPot)),
      kv("Gains jeux", euros(S.gains)),
      kv("Ajustements", euros(S.adj)),
      kv("Résolues", `${st.solved}/${st.total}`),
      kv("Ouvertes à date", `${st.available}`)),
    h("p", { class: "small muted" }, `Base : ${euros(BASE_POT)} · Date réelle : ${realToday()} · Date affichée : ${today()}`)));

  // ---------- Date simulée ----------
  const dateIn = h("input", { class: "field", type: "date", value: today() });
  const setD = h("button", { class: "btn small ink" }, "Simuler");
  const resetD = h("button", { class: "btn small dark" }, "Date réelle");
  setD.onclick = () => { sessionStorage.setItem("simDay", dateIn.value); toast("Date simulée : " + dateIn.value); ctx.rerender(); };
  resetD.onclick = () => { sessionStorage.removeItem("simDay"); ctx.rerender(); };
  root.append(h("div", { class: "paper mt" },
    h("h3", { class: "h-type" }, "Voyager dans le temps"),
    h("p", { class: "small muted" }, "Change la date vue par TOI (admin) pour prévisualiser l'accueil. Ne change rien pour elle."),
    h("div", { class: "row" }, dateIn, setD, resetD)));

  // ---------- Ajustements ----------
  const amt = h("input", { class: "field", type: "number", step: "0.5", placeholder: "± €" });
  const lbl = h("input", { class: "field", placeholder: "Motif (ex : bonus sourire)" });
  const add = h("button", { class: "btn small" }, "Ajouter");
  add.onclick = async () => {
    const v = parseFloat(amt.value);
    if (!v) return toast("Montant invalide");
    try { await admin.addAdjustment(v, lbl.value || "Ajustement"); amt.value = lbl.value = ""; toast("Ajustement ajouté"); } catch (e) { toast("Erreur : " + e.code); }
  };
  const adjList = h("div", { class: "mt" }, S.adjustments.length ? S.adjustments.map((a) => {
    const del = h("button", { class: "link-btn", style: { color: "var(--red)" } }, "Suppr.");
    del.onclick = async () => { if (confirm("Supprimer ?")) await admin.removeAdjustment(a.id); };
    return h("div", { class: "row small", style: { borderBottom: "1px dashed rgba(0,0,0,.2)", padding: "4px 0" } }, h("span", {}, a.label), h("b", { style: { flex: "0 0 auto" } }, (a.amount > 0 ? "+" : "") + euros(a.amount)), del);
  }) : h("div", { class: "small muted" }, "Aucun ajustement."));
  root.append(h("div", { class: "paper mt" }, h("h3", { class: "h-type" }, "Bonus / malus manuels"), h("div", { class: "row" }, amt, lbl, add), adjList));

  // ---------- Accès rapides ----------
  const animBtn = h("button", { class: "btn small gold" }, icon("piece", "", true), "Voir l'animation du coffre");
  animBtn.onclick = () => { sessionStorage.setItem("potAnimFrom", String(Math.max(0, S.pot - 7.5))); location.hash = "#/"; };
  root.append(h("div", { class: "paper mt" },
    h("h3", { class: "h-type" }, "Raccourcis"),
    h("div", { class: "row mt" }, h("a", { class: "btn small ink", href: "#/admin/perso" }, icon("dossier", "", true), "Dossier perso"), animBtn),
    h("p", { class: "small muted" }, "Astuce : en testant une affaire et en la réussissant, tu vois aussi l'animation de gain (simulation, rien n'est enregistré).")));

  // ---------- Contenu perso à compléter ----------
  const todos = SCHEDULE.filter((c) => GAMES[c.game].perso?.(c.opts)?.todo);
  root.append(h("div", { class: "paper mt" },
    h("h3", { class: "h-type" }, "Contenu perso"),
    todos.length
      ? h("p", { class: "small" }, h("span", { class: "tag todo" }, "À FAIRE"), ` ${todos.length} affaire(s) utilisent encore du contenu d'exemple : `, todos.map((c) => `${frDateShort(c.day)} (${c.opts.set})`).join(", "), ". À remplir dans « Dossier perso ».")
      : h("p", { class: "small" }, h("span", { class: "tag ok" }, "OK"), " Tout le contenu perso est renseigné.")));

  // ---------- Calendrier ----------
  const now = today();
  const table = h("table", { class: "admin-table" },
    h("tr", {}, h("th", {}, "N°"), h("th", {}, "Date"), h("th", {}, "Jeu"), h("th", {}, "Niv."), h("th", {}, "État"), h("th", {}, "")));
  SCHEDULE.forEach((c) => {
    const x = caseInfo(c);
    const g = GAMES[c.game];
    const p = x.prog;
    const state = p
      ? h("span", {}, h("span", { class: "tag " + (p.success ? "ok" : "ko") }, p.success ? euros(p.gain) : "×"), ` ${p.attempts} ess.${p.open ? " (en cours)" : ""}${p.late ? " · retard" : ""}`)
      : h("span", { class: "muted" }, x.locked ? "—" : "à faire");
    const test = h("a", { class: "link-btn", href: `#/affaire/${c.day}` }, "Tester");
    const menu = h("button", { class: "link-btn" }, "…");
    menu.onclick = () => actions(c, x);
    table.append(h("tr", { class: c.day === now ? "today-row" : "" },
      h("td", {}, c.n), h("td", {}, frDateShort(c.day)),
      h("td", {}, g.name, g.perso?.(c.opts)?.todo ? h("span", { class: "tag todo", style: { marginLeft: "4px" } }, "perso") : null),
      h("td", { title: LEVEL_NAMES[c.level] }, `${c.level} · ${euros(c.reward)}`),
      h("td", {}, state), h("td", {}, test, menu)));
  });
  root.append(h("div", { class: "paper mt", style: { overflowX: "auto" } }, h("h3", { class: "h-type mb" }, "Calendrier des affaires"), table));

  // ---------- Export ----------
  const exp = h("button", { class: "btn small dark mt" }, "Exporter les données (JSON)");
  exp.onclick = async () => {
    const data = await admin.exportAll();
    const a = h("a", { href: URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })), download: "operation-8-mars.json" });
    a.click();
  };
  root.append(h("div", { class: "center" }, exp));
}

function kv(k, v) {
  return h("div", { class: "stat" }, h("div", { class: "k" }, k), h("div", { class: "v", style: { fontSize: "22px" } }, v));
}

async function actions(c, x) {
  const choice = prompt(`Affaire n°${c.n} (${c.day})\n1 = Réinitialiser (efface essais)\n2 = Marquer résolue (prime pleine ${c.reward} €)\n3 = Fixer un nombre d'essais`, "");
  try {
    if (choice === "1") { if (confirm("Effacer la progression de cette affaire ?")) { await admin.reset(c.day); toast("Réinitialisée"); } }
    else if (choice === "2") { await admin.set(c.day, { attempts: Math.max(1, x.attempts), open: false, success: true, gain: c.reward, late: false, score: "validé par l'admin" }); toast("Marquée résolue"); }
    else if (choice === "3") {
      const n = parseInt(prompt("Nombre d'essais déjà utilisés :", x.attempts), 10);
      if (!isNaN(n)) { await admin.set(c.day, { attempts: n, open: false, success: x.won, gain: x.prog?.gain || 0, late: !!x.prog?.late, score: x.prog?.score || "" }); toast("Mis à jour"); }
    }
  } catch (e) { toast("Erreur : " + (e.code || e.message)); }
}
