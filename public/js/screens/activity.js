// Tableau de bord d'activité (admin) : ce qu'elle fait, où elle bloque, ce qu'il reste à préparer
import { h, today, frDate, frDateShort, addDays } from "../util.js";
import { icon } from "../icons.js";
import { ctx, SCHEDULE, caseInfo } from "../logic.js";
import { backend } from "../backend.js";
import { GAMES } from "../games/index.js";
import { GRADES, MEDALS, gradeOf, streaks, AUDIO_IDS } from "../agent.js";
import { CHAPTERS, FINALE } from "../content/story.js";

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

export function activityPanel() {
  const box = h("div", { class: "paper mt act" }, h("h3", { class: "h-type" }, "Activité de l'agent"), h("p", { class: "small muted" }, "Chargement…"));
  let agent = null, boosts = [];
  const draw = () => { if (agent) box.replaceChildren(...build(agent, boosts)); };
  const u1 = backend.admin.watchAgentOf("player", (a) => { agent = a || {}; draw(); });
  const u2 = backend.admin.watchBoostsAll?.((b) => { boosts = (b || []).filter((x) => x.to === "player"); draw(); });
  return { el: box, stop: () => { u1?.(); u2?.(); } };
}

function build(A, boosts) {
  const S = ctx.realState, P = S.progress || {};
  const now = today();
  const out = [h("h3", { class: "h-type" }, "Activité de l'agent", h("span", { class: "act-live" }, h("i"), "en direct"))];

  // ---------- Aujourd'hui ----------
  const c = SCHEDULE.find((x) => x.day === now);
  const tape = CHAPTERS.find((ch) => ch.audio?.day === now)?.audio || (FINALE.day === now ? FINALE.audio : null);
  let todayTxt = "Pas d'affaire aujourd'hui.";
  let tone = "";
  if (c) {
    const x = caseInfo(c, S), lg = A.log?.[c.day];
    if (x.won) { todayTxt = `Résolue${lg?.hour != null ? ` à ${hm(lg.hour)}` : ""}, au ${x.attempts === 1 ? "1er" : x.attempts + "e"} essai.`; tone = "ok"; }
    else if (x.open) { todayTxt = `Essai n°${x.attempts} en cours.`; tone = "warn"; }
    else if (x.attempts) { todayTxt = `${x.attempts} essai${x.attempts > 1 ? "s" : ""} raté${x.attempts > 1 ? "s" : ""}, pas encore résolue.`; tone = x.attempts >= 3 ? "ko" : "warn"; }
    else todayTxt = "Pas encore ouverte.";
  }
  out.push(h("div", { class: "act-today " + tone },
    h("div", { class: "act-k" }, frDate(now, true)),
    h("b", {}, c ? `N°${c.n} · ${GAMES[c.game].name}` : "—"),
    h("div", {}, todayTxt),
    tape ? h("div", { class: "small" }, icon("son", "", true), A.heard?.[tape.id] ? ` Bande « ${tape.title} » écoutée (${ago(A.heard[tape.id])})` : ctx.media?.audios?.[tape.id] ? ` Bande « ${tape.title} » pas encore écoutée` : ` Bande « ${tape.title} » NON ENREGISTRÉE : rien ne bloque, mais elle ne l'entendra pas`) : null));

  // ---------- Chiffres clés ----------
  const won = SCHEDULE.filter((x) => P[x.day]?.success);
  const avail = SCHEDULE.filter((x) => x.day <= now).length;
  const first = won.filter((x) => P[x.day].attempts === 1).length;
  const st = streaks(S, now);
  const g = GRADES[gradeOf(won.length)];
  const heardN = AUDIO_IDS.filter((id) => A.heard?.[id]).length;
  const tile = (v, k) => h("div", { class: "act-tile" }, h("b", {}, v), h("span", {}, k));
  out.push(h("div", { class: "act-tiles" },
    tile(ago(A.lastSeen), "dernière visite"),
    tile(`${won.length}/${avail}`, "résolues / ouvertes"),
    tile(won.length ? `${Math.round((first / won.length) * 100)} %` : "—", "au 1er essai"),
    tile(`${st.current} j`, `série (record ${st.best} j)`),
    tile(g?.name || "—", "grade"),
    tile(`${Object.keys(A.medals || {}).length}/${MEDALS.length}`, "médailles"),
    tile(`${heardN}/${AUDIO_IDS.length}`, "bandes écoutées")));

  // ---------- Alertes ----------
  const alerts = [];
  const overdue = SCHEDULE.filter((x) => x.day < now && !P[x.day]?.success);
  if (overdue.length) alerts.push(["ko", `${overdue.length} affaire${overdue.length > 1 ? "s" : ""} en souffrance : ${overdue.slice(-6).map((x) => frDateShort(x.day)).join(", ")}${overdue.length > 6 ? "…" : ""}`]);
  const stuck = SCHEDULE.filter((x) => x.day <= now && !P[x.day]?.success && (P[x.day]?.attempts || 0) >= 3);
  stuck.forEach((x) => alerts.push(["warn", `Elle bloque sur le n°${x.n} (${GAMES[x.game].name}, ${P[x.day].attempts} essais) : un coup de pouce ?`, "#/admin/dossier"]));
  if (A.lastSeen && Date.now() - A.lastSeen > 2 * 86400000 && now <= SCHEDULE[SCHEDULE.length - 1].day) alerts.push(["warn", `Pas venue depuis ${ago(A.lastSeen).replace("il y a ", "")}.`]);
  const unread = boosts.filter((b) => !b.read);
  if (unread.length) alerts.push(["", `${unread.length} télégramme${unread.length > 1 ? "s" : ""} pas encore lu${unread.length > 1 ? "s" : ""}.`]);
  out.push(h("div", { class: "act-sec" }, h("div", { class: "act-k" }, "À surveiller"),
    alerts.length ? alerts.map(([t, txt, href]) => h(href ? "a" : "div", { class: "act-alert " + t, href }, icon(t === "ko" ? "croix" : t === "warn" ? "sablier" : "enveloppe", "", true), h("span", {}, txt)))
      : h("div", { class: "act-alert ok" }, icon("check", "", true), h("span", {}, "Rien à signaler."))));

  // ---------- Quand elle joue ----------
  const hours = Array(24).fill(0);
  Object.values(A.log || {}).forEach((l) => { if (l.hour != null) hours[Math.floor(l.hour) % 24]++; });
  const max = Math.max(1, ...hours);
  const peak = hours.indexOf(Math.max(...hours));
  out.push(h("div", { class: "act-sec" }, h("div", { class: "act-k" }, "Heure des affaires résolues"),
    h("div", { class: "act-hours" }, hours.map((n, i) => h("i", { title: `${i} h : ${n} affaire${n > 1 ? "s" : ""}`, style: { opacity: n ? 0.25 + 0.75 * (n / max) : 1 }, class: n ? "on" : "" }))),
    h("div", { class: "act-axis" }, h("span", {}, "0 h"), h("span", {}, "6 h"), h("span", {}, "12 h"), h("span", {}, "18 h"), h("span", {}, "24 h")),
    h("p", { class: "small muted" }, won.length ? `Le plus souvent vers ${peak} h.` : "Aucune affaire résolue pour l'instant.")));

  // ---------- Visites (14 jours) ----------
  const days = Array.from({ length: 14 }, (_, i) => addDays(now, i - 13));
  const vmax = Math.max(1, ...days.map((d) => A.visits?.[d] || 0));
  out.push(h("div", { class: "act-sec" }, h("div", { class: "act-k" }, "Visites · 14 derniers jours"),
    h("div", { class: "act-visits" }, days.map((d) => {
      const n = A.visits?.[d] || 0, ok = P[d]?.success;
      return h("div", { title: `${frDate(d)} : ${n} ouverture${n > 1 ? "s" : ""}${ok ? " · affaire résolue" : ""}` },
        h("i", { class: n ? "on" : "", style: { opacity: n ? 0.3 + 0.7 * (n / vmax) : 1 } }, ok ? "✓" : ""), h("span", {}, d.slice(8)));
    }))));

  // ---------- Journal ----------
  const ev = [];
  Object.entries(A.log || {}).forEach(([d, l]) => { const x = SCHEDULE.find((s) => s.day === d); if (x && l.at) ev.push([l.at, `Affaire n°${x.n} résolue (${GAMES[x.game].name}${l.attempt > 1 ? `, ${l.attempt}e essai` : ""}${l.late ? ", en retard" : ""})`]); });
  Object.entries(A.medals || {}).forEach(([id, m]) => { const md = MEDALS.find((x) => x.id === id); if (md && m.at > 1) ev.push([m.at, `Médaille « ${md.name} »`]); });
  Object.entries(A.heard || {}).forEach(([id, t]) => { const a = [...CHAPTERS.map((c) => c.audio), FINALE.audio].find((x) => x?.id === id); if (a) ev.push([t, `Bande écoutée : « ${a.title} »`]); });
  boosts.filter((b) => b.read && b.readAt).forEach((b) => ev.push([b.readAt, `Télégramme lu (${b.type})`]));
  ev.sort((a, b) => b[0] - a[0]);
  out.push(h("div", { class: "act-sec" }, h("div", { class: "act-k" }, "Journal"),
    ev.length ? h("ul", { class: "act-log" }, ev.slice(0, 10).map(([t, txt]) => h("li", {}, h("time", {}, when(t)), h("span", {}, txt)))) : h("p", { class: "small muted" }, "Rien pour l'instant.")));

  // ---------- À préparer (pour toi) ----------
  const todo = [];
  CHAPTERS.forEach((ch) => {
    if (ch.piece && !ctx.media?.pieces?.[ch.piece.slot]) todo.push([ch.pivot, `Photo · ${ch.piece.label.replace(/^Pièce /, "pièce ")}`]);
    if (ch.audio && !ctx.media?.audios?.[ch.audio.id]) todo.push([ch.audio.day, ch.audio.title]);
  });
  if (FINALE.audio && !ctx.media?.audios?.[FINALE.audio.id]) todo.push([FINALE.day, `${FINALE.audio.title} (finale)`]);
  todo.sort((a, b) => (a[0] < b[0] ? -1 : 1));
  out.push(h("div", { class: "act-sec" }, h("div", { class: "act-k" }, "À préparer"),
    todo.length ? h("ul", { class: "act-todo" }, todo.map(([d, txt]) => {
      const late = d <= now, soon = !late && d <= addDays(now, 7);
      return h("li", { class: late ? "ko" : soon ? "warn" : "" }, h("time", {}, frDateShort(d)), h("span", {}, txt), late ? h("em", {}, "manquante") : soon ? h("em", {}, "bientôt") : null);
    })) : h("div", { class: "act-alert ok" }, icon("check", "", true), h("span", {}, "Toutes les photos et bandes sont en place.")),
    h("a", { class: "btn small mt", href: "#/admin/dossier" }, icon("empreinte", "", true), "Dossier 0803")));
  return out;
}
