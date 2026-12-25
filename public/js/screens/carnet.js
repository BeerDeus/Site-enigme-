// ======================================================
//  Carnet de l'agent : menu ouvert depuis l'insigne (en haut à gauche)
//  Tableau · Calendrier · Médailles · Courrier · Rapports · Réglages
// ======================================================
import { h, today, frDate, frDateShort, stars, addDays, diffDays } from "../util.js";
import { icon } from "../icons.js";
import { sfx, sound } from "../sfx.js";
import { modal, confirmBox } from "../fx.js";
import { ctx, SCHEDULE, byDay, caseInfo } from "../logic.js";
import { GAMES, caseTitle } from "../games/index.js";
import { backend } from "../backend.js";
import { gradeBadge, medalSVG, GRADES, MEDALS } from "../insignes.js";
import { gradeInfo, streaks, weeks, recapRead, markRecapRead, pref, setPref, letterRead, sealBroken } from "../agent.js";
import { buildBoard, chapterOf, openBoard } from "../board.js";
import { CHAPTERS, DAYS, BIRTHDAY, FINALE, SEALS, WEEKLY } from "../content/story.js";
import { LETTERS, letterTitle, openLetter, pendingLetters } from "../letters.js";
import { OPENING_DAY, LEVEL_NAMES } from "../config.js";
import { SENDER_NAME, PLAYER_NAME } from "../content/perso.js";
import { installHint } from "./common.js";

let uid = 0;
const TABS = [
  ["tableau", "Tableau", "empreinte"],
  ["calendrier", "Calendrier", "calendrier"],
  ["medailles", "Médailles", "trophee"],
  ["courrier", "Courrier", "enveloppe"],
  ["rapports", "Rapports", "registre"],
  ["reglages", "Réglages", "engrenage"],
];

export function badgeButton() {
  const gi = gradeInfo();
  const b = h("button", { class: "badge-btn", title: `Carnet de l'agent · ${gi.grade.name}`, "aria-label": "Carnet de l'agent", html: gradeBadge(gi.level, { size: 40, uid: "tb" + ++uid }) });
  const unread = weeks().filter((w) => w.available && !recapRead(w.id)).length + Object.values(ctx.agent?.medals || {}).filter((m) => !m.seen).length;
  if (unread) b.append(h("i", { class: "badge-dot" }));
  b.onclick = () => openCarnet();
  return b;
}

// Bouton « menu » (roue crantée) de la barre du haut : ouvre le même carnet que l'insigne
export function menuButton(ic = "engrenage") {
  const b = h("button", { class: "icon-btn menu-btn", title: "Menu", "aria-label": "Menu" }, icon(ic));
  const unread = weeks().filter((w) => w.available && !recapRead(w.id)).length + Object.values(ctx.agent?.medals || {}).filter((m) => !m.seen).length;
  if (unread) b.append(h("i", { class: "badge-dot" }));
  b.onclick = () => openCarnet();
  return b;
}

export function openCarnet(tab = "tableau") {
  document.querySelector(".carnet-ov")?.remove();
  sfx.paper();
  const gi = gradeInfo();
  const st = streaks();
  const medalsN = Object.keys(ctx.agent?.medals || {}).length;
  const close = () => { ov.classList.add("out"); setTimeout(() => ov.remove(), 300); };
  const shut = h("button", { class: "icon-btn", title: "Fermer" }, icon("croix"));
  shut.onclick = close;
  const head = h("div", { class: "cn-head" },
    h("div", { class: "cn-badge", html: gradeBadge(gi.level, { size: 92, uid: "cn" + ++uid }) }),
    h("div", { class: "cn-id" },
      h("div", { class: "cn-k" }, "Carte d'agent · Brigade spéciale"),
      h("div", { class: "cn-name" }, PLAYER_NAME),
      h("div", { class: "cn-grade" }, gi.grade.name),
      h("div", { class: "cn-prog" }, h("i", { style: { transform: `scaleX(${gi.pct})` } })),
      h("div", { class: "cn-k" }, gi.next ? `Encore ${gi.left} affaire${gi.left > 1 ? "s" : ""} avant : ${gi.next.name}` : "Grade maximal atteint")),
    shut);
  const chips = h("div", { class: "cn-chips" },
    chip(`${gi.solved}/${SCHEDULE.length}`, "résolues"), chip(st.current, "jours de suite"), chip(`${medalsN}/${MEDALS.length}`, "médailles"));
  const nav = h("div", { class: "cn-tabs", role: "tablist" });
  const body = h("div", { class: "cn-body" });
  const sheet = h("div", { class: "cn-sheet" }, head, chips, nav, body);
  const ov = h("div", { class: "carnet-ov" }, sheet);
  ov.addEventListener("click", (e) => { if (e.target === ov) close(); });
  document.body.append(ov);
  const show = (t) => {
    nav.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.t === t));
    body.innerHTML = "";
    body.scrollTop = 0;
    const fn = { tableau: tabBoard, calendrier: tabCalendar, medailles: tabMedals, courrier: tabMail, rapports: tabReports, reglages: tabSettings }[t];
    body.append(fn(close));
    body.firstChild?.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: "ease-out" });
  };
  for (const [t, label, ic] of TABS) {
    const b = h("button", { "data-t": t, role: "tab" }, icon(ic), h("span", {}, label));
    if (t === "rapports" && weeks().some((w) => w.available && !recapRead(w.id))) b.append(h("i", { class: "badge-dot" }));
    if (t === "courrier" && pendingLetters().length) b.append(h("i", { class: "badge-dot" }));
    if (t === "medailles" && Object.values(ctx.agent?.medals || {}).some((m) => !m.seen)) b.append(h("i", { class: "badge-dot" }));
    b.onclick = () => { sfx.click(); show(t); };
    nav.append(b);
  }
  show(tab);
  return close;
}
const chip = (v, k) => h("div", { class: "cn-chip" }, h("b", {}, String(v)), h("span", {}, k));

// ---------- Tableau ----------
function tabBoard(close) {
  const wrap = h("div", { class: "cn-board" });
  const big = h("button", { class: "btn small ink" }, icon("loupe"), "Plein écran");
  big.onclick = () => { close(); openBoard(); };
  wrap.append(h("div", { class: "row", style: { justifyContent: "space-between", alignItems: "center", marginBottom: "8px" } }, h("div", { class: "small muted" }, "Touchez une fiche pour la relire."), big));
  const holder = h("div", { class: "cn-cork" });
  wrap.append(holder);
  requestAnimationFrame(() => {
    const B = buildBoard({ width: holder.clientWidth - 16, onNav: close });
    holder.append(B.el);
  });
  return wrap;
}

// ---------- Calendrier + historique ----------
const MONTHS = [["2026-12", "Décembre 2026"], ["2027-01", "Janvier 2027"], ["2027-02", "Février 2027"], ["2027-03", "Mars 2027"]];
function tabCalendar(close) {
  const now = today();
  const out = h("div", { class: "cn-cal" });
  out.append(h("div", { class: "cal-legend" },
    leg("gold", "1er essai"), leg("won", "résolue"), leg("late", "en souffrance"), leg("today", "aujourd'hui"), leg("locked", "scellée")));
  for (const [ym, label] of MONTHS) {
    const first = ym + "-01";
    const startDow = (new Date(first + "T12:00:00Z").getUTCDay() + 6) % 7;
    const days = new Date(Date.UTC(+ym.slice(0, 4), +ym.slice(5, 7), 0)).getUTCDate();
    const grid = h("div", { class: "cal-grid" }, ...["L", "M", "M", "J", "V", "S", "D"].map((d) => h("div", { class: "cal-dow" }, d)));
    for (let i = 0; i < startDow; i++) grid.append(h("div", { class: "cal-cell empty" }));
    for (let d = 1; d <= days; d++) {
      const day = `${ym}-${String(d).padStart(2, "0")}`;
      const c = byDay[day];
      if (!c) {
        const isOpen = day === OPENING_DAY;
        // Le 6 mars et les scellés n'apparaissent que le moment venu
        const mark = (day === BIRTHDAY.day && now >= day) ? "etoile" : SEALS[day] && now >= OPENING_DAY && !isOpen ? (sealBroken(day) ? "check" : "cadenas") : null;
        grid.append(h("div", { class: "cal-cell off" + (isOpen || mark ? " opening" : "") }, h("span", { class: "d" }, d), isOpen ? icon("coffre") : mark ? icon(mark) : null));
        continue;
      }
      const x = caseInfo(c, ctx.state, now);
      const cls = x.won ? (x.prog.attempts === 1 ? "gold" : "won") : x.locked ? "locked" : x.overdue ? "late" : x.attempts ? "tried" : "";
      const cell = h("button", { class: `cal-cell ${cls}${day === now ? " today" : ""}${c.theme ? " themed" : ""}` },
        h("span", { class: "d" }, d), x.locked ? null : icon(GAMES[c.game].icon), c.theme ? h("i", { class: "cal-theme" }) : null);
      cell.onclick = () => calDetail(c, close);
      grid.append(cell);
    }
    out.append(h("div", { class: "cal-month" }, h("div", { class: "cal-title" }, label), grid));
  }
  return out;
}
const leg = (cls, t) => h("span", { class: "cal-leg" }, h("i", { class: "cal-cell " + cls }), t);

async function calDetail(c, closeCarnet) {
  const x = caseInfo(c);
  const g = GAMES[c.game];
  const p = x.prog;
  const at = p?.updatedAt?.seconds ? new Date(p.updatedAt.seconds * 1000) : null;
  const log = ctx.agent?.log?.[c.day];
  const rows = [
    ["Épreuve", `${g.name} · ${LEVEL_NAMES[c.level]}`],
    ["Prime de base", stars(c.reward)],
    ["Essais", x.locked ? "—" : String(x.attempts)],
    ["Statut", x.won ? "Résolue" : x.locked ? `Scellée jusqu'au ${frDate(c.day)}` : x.overdue ? "En souffrance" : "À résoudre"],
    x.won ? ["Prime touchée", stars(p.gain || 0) + (p.late ? " (en retard)" : "")] : null,
    x.won && (log?.at || at) ? ["Résolue le", new Date(log?.at || at).toLocaleString("fr-FR", { timeZone: "Europe/Paris", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })] : null,
    p?.score ? ["Dernier rapport", p.score] : null,
    ctx.agent?.records?.[c.game]?.day === c.day ? ["Record", "★ " + ctx.agent.records[c.game].label] : null,
  ].filter(Boolean);
  const note = x.won ? DAYS[c.day]?.note : null;
  const go = await modal({
    title: x.locked && ctx.role !== "admin" ? `Affaire n°${c.n}` : caseTitle(c),
    text: frDate(c.day, true) + (chapterOf(c.day) ? ` · Chapitre ${chapterOf(c.day).n}` : ""),
    body: h("div", {},
      h("table", { class: "kv-table" }, rows.map(([k, v]) => h("tr", {}, h("th", {}, k), h("td", {}, v)))),
      note ? h("div", { class: "cb-detail-note mt" }, note) : null),
    actions: x.locked && ctx.role !== "admin" ? [{ label: "Fermer", value: false, kind: "ghost" }] : [{ label: "Fermer", value: false, kind: "ghost" }, { label: x.won ? "Revoir le dossier" : "Ouvrir le dossier", value: true, kind: "ink" }],
  });
  if (go) { closeCarnet(); location.hash = `#/affaire/${c.day}`; }
}

// ---------- Médailles ----------
function tabMedals() {
  const have = ctx.agent?.medals || {};
  const grid = h("div", { class: "md-grid" });
  for (const m of MEDALS) {
    const got = have[m.id];
    const secret = m.secret && !got;
    const el = h("button", { class: "md-item" + (got ? " got" : "") + (got && !got.seen ? " new" : "") },
      h("div", { class: "md-svg", html: medalSVG(m.id, { size: 78, locked: !got, uid: "md" + ++uid }) }),
      h("b", {}, secret ? "???" : m.name),
      h("span", {}, secret ? "Médaille secrète" : m.desc));
    el.onclick = () => medalCard(m, got);
    grid.append(el);
  }
  // les nouvelles sont maintenant vues
  const unseen = Object.entries(have).filter(([, v]) => !v.seen).map(([k]) => k);
  if (unseen.length) {
    const patch = { medals: {} };
    unseen.forEach((k) => (patch.medals[k] = { seen: true }));
    import("../agent.js").then((a) => a.saveAgent(patch));
  }
  return h("div", {}, h("p", { class: "small muted", style: { margin: "0 0 10px" } }, `${Object.keys(have).length} sur ${MEDALS.length} · touchez une médaille pour la voir en grand`), grid);
}
function medalCard(m, got) {
  const secret = m.secret && !got;
  modal({
    title: secret ? "Médaille secrète" : m.name,
    body: h("div", { class: "center" },
      h("div", { class: "md-big", html: medalSVG(m.id, { size: 190, locked: !got, uid: "mb" + ++uid }) }),
      h("p", { style: { fontFamily: "var(--f-type)" } }, secret ? "Elle se dévoilera le moment venu…" : m.desc),
      got ? h("p", { class: "small muted" }, `Obtenue le ${frDate(got.day || today())}`) : h("p", { class: "small muted" }, "Pas encore obtenue.")),
    actions: [{ label: "Fermer", value: true, kind: "ghost" }],
  });
}

// ---------- Courrier (plis du Commissaire) ----------
function tabMail() {
  const now = today();
  const out = h("div", { class: "pl-list" });
  const fill = () => {
    out.replaceChildren();
    const here = LETTERS.filter((l) => l.day <= now && (l.day !== FINALE.day || letterRead(l.id)));
    here.slice().reverse().forEach((l) => {
      const read = letterRead(l.id);
      const b = h("button", { class: "pl-row" + (read ? "" : " new") }, icon("enveloppe"),
        h("div", {}, h("b", {}, read ? letterTitle(l) : `Pli n°${l.n}`), h("div", { class: "small" }, read ? frDate(l.day, true) : "Cachet intact")),
        read ? icon("suivant") : h("span", { class: "tag todo" }, "À OUVRIR"));
      b.onclick = () => openLetter(l).then(() => { fill(); ctx.rerender?.(); });
      out.append(b);
    });
    const next = LETTERS.find((l) => l.day > now && !l.surprise);
    if (next) out.append(h("p", { class: "small muted center" }, `Prochain pli attendu le ${frDate(next.day)}.`));
  };
  fill();
  return out;
}

// ---------- Rapports hebdo ----------
function tabReports() {
  const out = h("div", { class: "rp-list" });
  const ws = weeks().filter((w) => w.available);
  if (!ws.length) {
    const first = weeks()[0];
    out.append(h("p", { class: "small muted" }, `Premier rapport hebdomadaire : le ${frDate(first.end)} au soir.`));
  }
  ws.slice().reverse().forEach((w, i) => {
    const n = ws.length - i;
    const b = h("button", { class: "rp-row" + (recapRead(w.id) ? "" : " new") }, icon("registre"),
      h("div", {}, h("b", {}, `Rapport n°${n}`), h("div", { class: "small" }, `Du ${frDate(w.from)} au ${frDate(w.to)}`)),
      recapRead(w.id) ? null : h("span", { class: "tag todo" }, "NOUVEAU"));
    b.onclick = () => openRecap(w, n);
    out.append(b);
  });
  return out;
}

export function openRecap(w, n) {
  const now = today();
  const S = ctx.state;
  const days = SCHEDULE.filter((c) => c.day >= w.from && c.day <= w.to);
  const solvedHere = days.filter((c) => S.progress[c.day]?.success);
  const gains = solvedHere.reduce((t, c) => t + (S.progress[c.day].gain || 0), 0);
  const firstTry = solvedHere.filter((c) => S.progress[c.day].attempts === 1).length;
  const medals = Object.entries(ctx.agent?.medals || {}).filter(([, m]) => m.day && m.day >= w.from && m.day <= w.end).map(([id]) => MEDALS.find((m) => m.id === id)).filter(Boolean);
  const gi = gradeInfo();
  const chs = CHAPTERS.filter((ch) => ch.from <= w.to && ch.to >= w.from);
  const note = ctx.persoRaw?.dossier?.weekly?.[w.id] || WEEKLY?.[w.id] || "Beau travail cette semaine, Agent. Le dossier avance.";
  const table = h("table", { class: "rp-table" },
    h("tr", {}, h("th", {}, "N°"), h("th", {}, "Affaire"), h("th", {}, "Statut"), h("th", {}, "Prime")),
    days.map((c) => {
      const x = caseInfo(c, S, now);
      return h("tr", {}, h("td", {}, c.n), h("td", {}, h("div", {}, caseTitle(c)), h("div", { class: "small muted" }, frDateShort(c.day))),
        h("td", {}, x.won ? (x.prog.attempts === 1 ? "★ 1er essai" : `résolue (${x.prog.attempts})`) : x.locked ? "—" : x.attempts ? "en cours" : "en souffrance"),
        h("td", {}, x.won ? stars(x.prog.gain) : ""));
    }));
  const body = h("div", { class: "rp" },
    h("div", { class: "rp-head" }, h("div", {}, h("div", { class: "rp-k" }, "Brigade spéciale · Rapport hebdomadaire"), h("div", { class: "rp-t" }, `Rapport n°${n}`), h("div", { class: "small" }, `Semaine du ${frDate(w.from)} au ${frDate(w.to)}`)), h("div", { class: "stamp", style: { fontSize: "20px" } }, "Vu")),
    h("div", { class: "rp-stats" },
      h("div", {}, h("b", {}, `${solvedHere.length}/${days.length}`), h("span", {}, "affaires")),
      h("div", {}, h("b", {}, "+" + stars(gains)), h("span", {}, "au coffre")),
      h("div", {}, h("b", {}, firstTry), h("span", {}, "au 1er essai"))),
    table,
    chs.length ? h("div", { class: "rp-sec" }, h("div", { class: "rp-k" }, "Dossier 0803"), chs.map((ch) => h("div", { class: "small" }, `Chapitre ${ch.n} · ${ch.title} : ${SCHEDULE.filter((c) => c.day >= ch.from && c.day <= ch.to && S.progress[c.day]?.success).length}/${SCHEDULE.filter((c) => c.day >= ch.from && c.day <= ch.to).length} pièces`))) : null,
    medals.length ? h("div", { class: "rp-sec" }, h("div", { class: "rp-k" }, "Décorations"), h("div", { class: "rp-medals" }, medals.map((m) => h("div", { class: "rp-medal" }, h("div", { html: medalSVG(m.id, { size: 54, uid: "rp" + ++uid }) }), h("span", {}, m.name))))) : null,
    h("div", { class: "rp-sec" }, h("div", { class: "rp-k" }, "Grade"), h("div", { class: "small" }, gi.grade.name + (gi.next ? ` · prochain grade (${gi.next.name}) dans ${gi.left} affaire${gi.left > 1 ? "s" : ""}` : ""))),
    h("div", { class: "rp-note" }, h("div", { class: "rp-k" }, "Note du Commissaire"), h("div", { class: "hand" }, note), h("div", { class: "hand", style: { textAlign: "right" } }, "— " + SENDER_NAME)));
  markRecapRead(w.id);
  return modal({ body, actions: [{ label: "Classer le rapport", value: true, kind: "ink" }] }).then(() => ctx.rerender?.());
}

// ---------- Réglages ----------
function tabSettings() {
  const out = h("div", { class: "st-list" });
  const toggle = (label, sub, get, set) => {
    const inp = h("input", { type: "checkbox" });
    inp.checked = get();
    inp.onchange = () => { set(inp.checked); sfx.click(); };
    out.append(h("label", { class: "st-row" }, h("div", {}, h("b", {}, label), sub ? h("div", { class: "small muted" }, sub) : null), inp));
  };
  toggle("Sons", "Machine à écrire, tampons, pièces…", () => sound.on, (v) => { if (v !== sound.on) sound.toggle(); });
  toggle("Ouverture de dossier courte", "Raccourcit l'animation d'ouverture des affaires", () => pref("shortIntro"), (v) => setPref("shortIntro", v));
  const hint = installHint();
  if (hint) out.append(hint);
  const out2 = h("button", { class: "btn block dark mt" }, icon("sortie"), "Se déconnecter");
  out2.onclick = async () => { if (await confirmBox("Tu pourras revenir à tout moment avec ton badge.", { title: "Quitter le QG ?", ok: "Se déconnecter", cancel: "Rester" })) { document.querySelector(".carnet-ov")?.remove(); backend.logout(); } };
  out.append(out2);
  out.append(h("p", { class: "small muted center mt" }, "Opération 8 mars · Brigade spéciale"));
  return out;
}
