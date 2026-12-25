// Tableau de bord d'activité (admin) : ce qu'elle fait et où elle bloque
import { h, today, frDate, frDateShort, addDays, euros, stars } from "../util.js";
import { icon } from "../icons.js";
import { ctx, SCHEDULE, caseInfo } from "../logic.js";
import { backend } from "../backend.js";
import { GAMES } from "../games/index.js";
import { GRADES, MEDALS, gradeOf, streaks } from "../agent.js";
import { LETTERS, letterTitle } from "../letters.js";
import { fold, tile } from "./admin-ui.js";

const ago = (t) => {
  if (!t) return "jamais";
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 2) return "à l'instant";
  if (m < 60) return `il y a ${m} min`;
  const hh = Math.round(m / 60);
  if (hh < 24) return `il y a ${hh} h`;
  const d = Math.round(hh / 24);
  return `il y a ${d} jour${d > 1 ? "s" : ""}`;
};
const hm = (x) => x == null ? "" : `${Math.floor(x)} h ${String(Math.round((x % 1) * 60)).padStart(2, "0")}`;
const when = (t) => new Date(t).toLocaleString("fr-FR", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

// el : l'essentiel (aujourd'hui, alertes, chiffres) ; more : volets statistiques et journal
export function activityPanel() {
  const el = h("div", { class: "paper act" }, h("p", { class: "small muted" }, "Chargement…"));
  const more = h("div", { class: "ad-body" });
  let agent = null, boosts = [];
  const draw = () => { if (!agent) return; el.replaceChildren(...essentials(agent, boosts)); more.replaceChildren(...details(agent, boosts)); };
  const u1 = backend.admin.watchAgentOf("player", (a) => { agent = a || {}; draw(); });
  const u2 = backend.admin.watchBoostsAll((b) => { boosts = (b || []).filter((x) => x.to === "player"); draw(); });
  return { el, more, stop: () => { u1?.(); u2?.(); } };
}

function essentials(A, boosts) {
  const S = ctx.realState, P = S.progress || {}, now = today();
  // ---------- Aujourd'hui ----------
  const c = SCHEDULE.find((x) => x.day === now);
  const letter = [...LETTERS].reverse().find((l) => l.day <= now);
  let todayTxt = "Pas d'affaire aujourd'hui.", tone = "";
  if (c) {
    const x = caseInfo(c, S), lg = A.log?.[c.day];
    if (x.won) { todayTxt = `Résolue${lg?.hour != null ? ` à ${hm(lg.hour)}` : ""}, au ${x.attempts === 1 ? "1er" : x.attempts + "e"} essai.`; tone = "ok"; }
    else if (x.open) { todayTxt = `Essai n°${x.attempts} en cours.`; tone = "warn"; }
    else if (x.attempts) { todayTxt = `${x.attempts} essai${x.attempts > 1 ? "s" : ""} raté${x.attempts > 1 ? "s" : ""}, pas encore résolue.`; tone = x.attempts >= 3 ? "ko" : "warn"; }
    else todayTxt = "Pas encore ouverte.";
  }
  const won = SCHEDULE.filter((x) => P[x.day]?.success).length;
  const avail = SCHEDULE.filter((x) => x.day <= now).length;

  // ---------- Alertes ----------
  const alerts = [];
  const overdue = SCHEDULE.filter((x) => x.day < now && !P[x.day]?.success);
  if (overdue.length) alerts.push(["ko", `${overdue.length} affaire${overdue.length > 1 ? "s" : ""} en souffrance : ${overdue.slice(-6).map((x) => frDateShort(x.day)).join(", ")}${overdue.length > 6 ? "…" : ""}`]);
  SCHEDULE.filter((x) => x.day <= now && !P[x.day]?.success && (P[x.day]?.attempts || 0) >= 3)
    .forEach((x) => alerts.push(["warn", `Elle bloque sur le n°${x.n} (${GAMES[x.game].name}, ${P[x.day].attempts} essais) : un télégramme ?`]));
  if (A.lastSeen && Date.now() - A.lastSeen > 2 * 86400000 && now <= SCHEDULE[SCHEDULE.length - 1].day) alerts.push(["warn", `Pas venue depuis ${ago(A.lastSeen).replace("il y a ", "")}.`]);
  const unread = boosts.filter((b) => !b.read).length;
  if (unread) alerts.push(["", `${unread} télégramme${unread > 1 ? "s" : ""} pas encore lu${unread > 1 ? "s" : ""}.`]);
  if (letter) alerts.push(A.letters?.[letter.id] ? ["ok", `Pli n°${letter.n} ouvert ${ago(A.letters[letter.id])}.`] : ["", `Pli n°${letter.n} livré, pas encore ouvert.`]);

  return [
    h("div", { class: "act-today " + tone },
      h("div", { class: "act-k" }, frDate(now, true), h("span", { class: "act-live" }, h("i"), "en direct")),
      h("b", {}, c ? `N°${c.n} · ${GAMES[c.game].name}` : "—"),
      h("div", {}, todayTxt)),
    alerts.map(([t, txt]) => h("div", { class: "act-alert " + t }, icon(t === "ko" ? "croix" : t === "warn" ? "sablier" : t === "ok" ? "check" : "enveloppe", "", true), h("span", {}, txt))),
    h("div", { class: "act-tiles" },
      tile(stars(S.pot), "étoiles"), tile(euros(S.pot / 7), "par cadeau (8 → 14 mars)"),
      tile(`${won}/${avail}`, "résolues"), tile(ago(A.lastSeen), "dernière visite")),
  ].flat();
}

function details(A, boosts) {
  const S = ctx.realState, P = S.progress || {}, now = today();
  return [
    fold("stats", "Statistiques", "", () => {
      const won = SCHEDULE.filter((x) => P[x.day]?.success);
      const first = won.filter((x) => P[x.day].attempts === 1).length;
      const st = streaks(S, now);
      const hours = Array(24).fill(0);
      Object.values(A.log || {}).forEach((l) => { if (l.hour != null) hours[Math.floor(l.hour) % 24]++; });
      const max = Math.max(1, ...hours);
      const days = Array.from({ length: 14 }, (_, i) => addDays(now, i - 13));
      const vmax = Math.max(1, ...days.map((d) => A.visits?.[d] || 0));
      return [
        h("div", { class: "act-tiles" },
          tile(won.length ? `${Math.round((first / won.length) * 100)} %` : "—", "au 1er essai"),
          tile(`${st.current} j`, `série (record ${st.best} j)`),
          tile(GRADES[gradeOf(won.length)]?.name || "—", "grade"),
          tile(`${Object.keys(A.medals || {}).length}/${MEDALS.length}`, "médailles"),
          tile(`${LETTERS.filter((l) => A.letters?.[l.id]).length}/${LETTERS.length}`, "plis ouverts")),
        h("div", { class: "ad-k" }, "Heure des affaires résolues"),
        h("div", { class: "act-hours" }, hours.map((n, i) => h("i", { title: `${i} h : ${n} affaire${n > 1 ? "s" : ""}`, style: { opacity: n ? 0.25 + 0.75 * (n / max) : 1 }, class: n ? "on" : "" }))),
        h("div", { class: "act-axis" }, h("span", {}, "0 h"), h("span", {}, "6 h"), h("span", {}, "12 h"), h("span", {}, "18 h"), h("span", {}, "24 h")),
        h("div", { class: "ad-k" }, "Visites, 14 derniers jours"),
        h("div", { class: "act-visits" }, days.map((d) => {
          const n = A.visits?.[d] || 0, ok = P[d]?.success;
          return h("div", { title: `${frDate(d)} : ${n} ouverture${n > 1 ? "s" : ""}${ok ? " · affaire résolue" : ""}` },
            h("i", { class: n ? "on" : "", style: { opacity: n ? 0.3 + 0.7 * (n / vmax) : 1 } }, ok ? "✓" : ""), h("span", {}, d.slice(8)));
        }))];
    }),
    fold("journal", "Journal", "", () => {
      const ev = [];
      Object.entries(A.log || {}).forEach(([d, l]) => { const x = SCHEDULE.find((s) => s.day === d); if (x && l.at) ev.push([l.at, `Affaire n°${x.n} résolue (${GAMES[x.game].name}${l.attempt > 1 ? `, ${l.attempt}e essai` : ""}${l.late ? ", en retard" : ""})`]); });
      Object.entries(A.medals || {}).forEach(([id, m]) => { const md = MEDALS.find((x) => x.id === id); if (md && m.at > 1) ev.push([m.at, `Médaille « ${md.name} »`]); });
      if (A.found0603) ev.push([A.found0603, "Dossier 0603 : boîte trouvée"]);
      Object.entries(A.seals || {}).forEach(([d, t]) => ev.push([t, `Scellé du ${frDate(d)} : rompu`]));
      Object.entries(A.letters || {}).forEach(([id, t]) => { const l = LETTERS.find((x) => x.id === id); if (l) ev.push([t, `${letterTitle(l)} : ouvert`]); });
      boosts.filter((b) => b.read && b.readAt).forEach((b) => ev.push([b.readAt, `Télégramme lu (${b.type})`]));
      ev.sort((a, b) => b[0] - a[0]);
      return ev.length ? h("ul", { class: "act-log" }, ev.slice(0, 20).map(([t, txt]) => h("li", {}, h("time", {}, when(t)), h("span", {}, txt)))) : h("p", { class: "small muted" }, "Rien pour l'instant.");
    })];
}
