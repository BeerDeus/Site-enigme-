import { h, today, frDate, frDateShort, msUntilParisMidnight, euros, stars, num, diffDays, sleep } from "../util.js";
import { icon } from "../icons.js";
import { createJar } from "../jar.js";
import { countUp, typewrite, confetti } from "../fx.js";
import { sfx } from "../sfx.js";
import { START_DAY, FINAL_DAY, OPENING_DAY, LEVEL_NAMES, LATE_MULT, BONUS_ALL } from "../config.js";
import { GAMES, caseTitle } from "../games/index.js";
import { ctx, caseInfo, todayCase, stats, SCHEDULE, isAdmin, homeView, setHomeView } from "../logic.js";
import { WELCOME, PLAYER_NAME, FINAL_MESSAGE, SENDER_NAME } from "../content/perso.js";
import { topbar, installHint, legalNote } from "./common.js";
import { tilt, flipClock, sparkles, mugEl } from "../decor.js";
import { treasureSVG, spill } from "../treasure.js";
import { chapterOf, openBoard, unpinned } from "../board.js";
import { CHAPTERS, DAYS, BIRTHDAY, FINALE } from "../content/story.js";
import { deskLetter, pendingLetters } from "../letters.js";
import { birthdayCard, weekCard } from "../birthday.js";
import { weeks, recapRead, addShake, lateLifted, letterRead, found0603 } from "../agent.js";
import { openRecap } from "./carnet.js";
import { celebrate } from "../ceremony.js";
import { backend } from "../backend.js";
import { toast } from "../fx.js";
import { hashStr } from "../util.js";

function clockText(ms) {
  const t = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(t / 86400), hh = Math.floor((t % 86400) / 3600), mm = Math.floor((t % 3600) / 60), ss = t % 60;
  const p = (n) => String(n).padStart(2, "0");
  return d > 0 ? [`${p(d)}:${p(hh)}:${p(mm)}:${p(ss)}`, "jours · heures · min · sec"] : [`${p(hh)}:${p(mm)}:${p(ss)}`, "heures · min · sec"];
}
function flipCountdown(label, msFn, timers, dark = false) {
  const clock = flipClock();
  const unit = h("div", { class: "unit" });
  const tick = () => { const [t, u] = clockText(msFn()); clock.set(t); unit.textContent = u; };
  tick(); timers.push(setInterval(tick, 1000));
  return h("div", { class: "countdown", style: dark ? { color: "var(--ink-soft)" } : {} }, label, h("div", {}, clock.el), unit);
}

const fmtPot = (v) => (Math.round(v * 100) / 100).toLocaleString("fr-FR", { minimumFractionDigits: Number.isInteger(Math.round(v * 100) / 100) ? 0 : 2, maximumFractionDigits: 2 });

export function levelMarks(level) {
  return h("span", { class: "level-marks", title: LEVEL_NAMES[level] },
    [1, 2, 3, 4].map((i) => { const ic = icon("empreinte"); if (i <= Math.min(4, level)) ic.classList.add("on"); return ic; }));
}

// Admin : regarder sa partie (lecture seule) ou jouer son propre test
function viewSwitch() {
  const cur = homeView();
  const btn = (v, label) => { const b = h("button", { class: v === cur ? "on" : "", "aria-pressed": String(v === cur) }, label); b.onclick = () => { if (v === cur) return; sfx.click(); setHomeView(v); ctx.rerender?.(); }; return b; };
  return h("div", { class: "view-sw" }, h("div", {}, btn("elle", "Sa partie"), btn("test", "Mon test")),
    h("p", {}, cur === "elle" ? "En direct, lecture seule. Ouvrir une affaire lance ton test." : "Ton parcours test, séparé du sien."));
}

export function renderHome(root) {
  const now = today();
  const st = stats();
  const S = ctx.state;
  const timers = [];

  root.append(topbar());
  if (isAdmin()) root.append(viewSwitch());

  // ---------- Courrier livré ----------
  // 6 mars : la surprise passe avant tout le reste (son pli est dans la carte)
  if (now >= BIRTHDAY.day && now < OPENING_DAY) root.append(birthdayCard());
  // Semaine du 8 au 14 mars : une fois le dernier pli lu, les scellés du jour d'abord
  const weekOn = now >= OPENING_DAY && letterRead(FINALE.letter.id);
  if (weekOn) root.append(weekCard());
  const mail = pendingLetters(now).find((l) => l !== BIRTHDAY.letter);
  if (mail) root.append(deskLetter(mail, { note: ctx.mirror ? "Pas encore ouvert par elle" : undefined, onRead: () => ctx.rerender?.() }));

  // ---------- Coffre ----------
  const jar = createJar({ width: Math.min(210, window.innerWidth - 120), capacity: Math.max(st.maxStars, S.pot) + 12 });
  const amount = h("span", {}, num(S.pot));
  const vault = h("div", { class: "paper vault" },
    h("div", { class: "clip" }),
    jar.el,
    h("div", {},
      h("div", { class: "pot-label" }, "Étoiles de mérite"),
      h("div", { class: "pot-amount" }, amount, h("span", { class: "cur" }, "★")),
      h("div", { class: "pot-sub" }, `${st.solved} affaire${st.solved > 1 ? "s" : ""} résolue${st.solved > 1 ? "s" : ""}`),
      h("div", { class: "small muted", style: { marginTop: "4px" } }, `Primes versées en étoiles · Ouverture des scellés : ${frDate(OPENING_DAY)}`)));
  root.append(vault);
  const mug = mugEl("vault-mug");
  vault.append(mug);
  requestAnimationFrame(() => { if (jar.el.isConnected) mug.style.top = jar.el.offsetTop + jar.el.offsetHeight - mug.offsetHeight + 6 + "px"; });

  // ---------- Objectif « dossier parfait » ----------
  if (now >= START_DAY) {
    const tot = SCHEDULE.length, ok = st.solved, done = ok >= tot;
    const bar = h("div", { class: "goal-bar" }, h("i", { style: { transform: `scaleX(${ok / tot})` } }));
    root.append(h("div", { class: "goal" + (done ? " done" : "") },
      h("div", { class: "goal-head" }, icon(done ? "trophee" : "etoile", "", true),
        h("div", {}, h("b", {}, "Objectif : dossier parfait"), h("div", { class: "small" }, done ? `Toutes les affaires sont résolues : +${BONUS_ALL} ★ dans le coffre !` : `Résoudre les ${tot} affaires (même en retard) = +${BONUS_ALL} ★ de bonus`)),
        h("span", { class: "goal-n" }, `${ok}/${tot}`)),
      bar));
  }
  tilt(vault, 4);
  const slot = notifSlot(now);
  if (slot) root.append(slot);
  // toucher le bocal le secoue
  jar.el.addEventListener("click", (e) => { e.stopPropagation(); jar.shake(); sparkles(e.clientX, e.clientY, 8); if (addShake() === 20) setTimeout(celebrate, 600); });

  const lastKey = "lastStars:" + (ctx.mirror ? "elle" : ctx.user?.uid || "x");
  const simFrom = isAdmin() ? parseFloat(sessionStorage.getItem("potAnimFrom")) : NaN;
  sessionStorage.removeItem("potAnimFrom");
  const last = !isNaN(simFrom) ? simFrom : parseFloat(localStorage.getItem(lastKey) ?? S.pot);
  if (S.pot > last + 0.001) {
    amount.textContent = num(last);
    jar.fill(last);
    setTimeout(async () => {
      if (!jar.el.isConnected) return;
      vault.append(h("div", { class: "pot-delta" }, "+" + stars(S.pot - last)));
      const counting = countUp(amount, last, S.pot, Math.min(4000, 900 + (S.pot - last) * 180), num);
      await jar.drop(S.pot, { x: window.innerWidth / 2, y: window.innerHeight - 40 });
      await counting;
      jar.bump();
      amount.parentElement.classList.add("bump");
      sparkles(amount.getBoundingClientRect().right, amount.getBoundingClientRect().top + 20, 14);
      if (isNaN(simFrom)) localStorage.setItem(lastKey, S.pot);
    }, 700);
  } else {
    jar.fill(S.pot);
    localStorage.setItem(lastKey, S.pot);
  }

  // ---------- Avant le début ----------
  if (now < START_DAY) {
    const typed = h("div", { style: { fontFamily: "var(--f-type)", lineHeight: 1.6, minHeight: "6em" } });
    root.append(h("div", { class: "folder", "data-tab": "PROLOGUE" },
      h("div", { class: "paper", style: { transform: "rotate(.8deg)" } },
        h("div", { class: "hand", style: { marginBottom: "8px" } }, `À l'attention de ${PLAYER_NAME}`),
        typed,
        flipCountdown("Premier dossier dans", () => (diffDays(now, START_DAY) - 1) * 86400000 + msUntilParisMidnight(), timers, true))));
    typewrite(typed, WELCOME, 20);
    if (!isAdmin()) {
      root.append(installHint());
      return () => timers.forEach(clearInterval);
    }
  }

  // ---------- Affaire du jour / fin de partie ----------
  const tc = todayCase(now);
  if (now >= OPENING_DAY) {
    root.append(ceremonyCard(S, st, { scroll: !weekOn }));
    if (!found0603()) root.append(birthdayCard());
  }
  else if (tc) root.append(caseCard(tc));
  else if (now > FINAL_DAY) {
    root.append(sealedCard(now, timers));
  }

  // Compte à rebours prochaine affaire
  if (now < FINAL_DAY && now >= START_DAY) root.append(flipCountdown("Prochain dossier sur votre bureau dans", msUntilParisMidnight, timers));

  // ---------- Affaires en souffrance ----------
  const pending = st.pending.filter((x) => x.c.day !== now);
  if (pending.length && now < OPENING_DAY) {
    root.append(h("div", { class: "section-title" }, "En souffrance"));
    root.append(h("div", { class: "small", style: { color: "var(--paper-2)", margin: "-4px 2px 10px", fontFamily: "var(--f-type)" } },
      `Affaires non résolues à temps : la prime est réduite de ${Math.round((1 - LATE_MULT) * 100)} %.`));
    const list = h("div", { style: { display: "grid", gap: "8px" } });
    pending.slice(-6).reverse().forEach((x) => {
      const g = GAMES[x.c.game];
      list.append(h("a", {
        href: `#/affaire/${x.c.day}`,
        class: "paper",
        style: { display: "flex", alignItems: "center", gap: "12px", padding: "10px 14px", textDecoration: "none", color: "inherit" },
      }, icon(g.icon, "", "hover"), h("div", { style: { flex: 1 } }, h("div", { style: { fontFamily: "var(--f-type)" } }, `N°${x.c.n} — ${caseTitle(x.c)}`), h("div", { class: "small muted" }, frDate(x.c.day, true))),
      h("span", { class: "prime-tag", style: { fontSize: "16px" } }, x.nextGain ? "+" + stars(x.nextGain) : "0 ★")));
    });
    root.append(list);
  }

  // ---------- À venir : demain (caviardé) + dossiers scellés ----------
  const upcoming = SCHEDULE.filter((c) => c.day > now).slice(0, 4);
  if (upcoming.length && now >= addDaysSafe(START_DAY, -1)) {
    root.append(h("div", { class: "section-title" }, "À venir"));
    root.append(teaserCard(upcoming[0]));
    const row = h("div", { class: "archive upcoming" });
    upcoming.slice(1).forEach((c) => row.append(sealedItem(c)));
    const rest = SCHEDULE.filter((c) => c.day > now).length - upcoming.length;
    if (rest > 0) row.append(h("div", { class: "arch-more" }, `+ ${rest} scellés`));
    if (upcoming.length > 1) root.append(row);
  }

  // ---------- Tableau de l'enquête (entrée discrète) ----------
  if (now >= START_DAY && CHAPTERS.some((ch) => ch.from <= now)) root.append(boardEntry(now));

  // ---------- Dossiers passés : admin seulement (la joueuse a le calendrier du carnet) ----------
  const past = isAdmin() ? SCHEDULE.filter((c) => c.day < now) : [];
  if (past.length) {
    const won = past.filter((c) => caseInfo(c).won).length;
    root.append(lazyFold(`Dossiers résolus / classés`, `${won} résolu${won > 1 ? "s" : ""} sur ${past.length}`, () => {
      const grid = h("div", { class: "archive" });
      past.slice().reverse().forEach((c) => grid.append(archItem(c, now)));
      return grid;
    }));
  }
  if (isAdmin()) {
    root.append(lazyFold("Tous les dossiers (admin)", `${SCHEDULE.length} affaires`, () => {
      const grid = h("div", { class: "archive" });
      SCHEDULE.forEach((c) => grid.append(archItem(c, now)));
      return grid;
    }));
  }

  root.append(installHint());
  // Promotions / médailles en attente, et pièces gagnées hors animation
  const ct = setTimeout(celebrate, 1400);
  return () => { timers.forEach(clearInterval); clearTimeout(ct); };
}

const addDaysSafe = (d, n) => { const x = new Date(d + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };

// Titre caviardé : quelques lettres visibles (déterministe)
export function redacted(text, seed, ratio = 0.38) {
  const wrap = h("span", { class: "redact-title" });
  [...text].forEach((ch, i) => {
    const show = /[\s'’·,.:!?«»\-]/.test(ch) || (hashStr(seed + ":" + i) % 100) < ratio * 100;
    wrap.append(show ? ch : h("i", {}, ch));
  });
  return wrap;
}

function teaserCard(c) {
  const g = GAMES[c.game];
  const card = h("div", { class: "teaser paper" },
    h("div", { class: "teaser-k" }, `Demain · ${frDate(c.day, true)}`),
    h("div", { class: "teaser-t" }, `N°${c.n} — `, redacted(caseTitle(c), c.day)),
    h("div", { class: "teaser-m" }, h("span", { class: "teaser-cat" }, icon(g.icon), "catégorie : ", h("i", { class: "redact-word" }, g.cat)), levelMarks(c.level)),
    h("div", { class: "stamp teaser-stamp" }, "Scellé"));
  return card;
}

function sealedItem(c) {
  return h("div", { class: "arch locked sealed-teaser" },
    h("div", { class: "d" }, frDateShort(c.day)),
    h("div", { class: "n" }, `N°${c.n}`),
    icon("cadenas"),
    h("div", { class: "redact-bars" }, h("i"), h("i")));
}

function boardEntry(now) {
  const pinned = SCHEDULE.filter((c) => c.day <= now && ctx.state.progress[c.day]?.success).length - unpinned().length;
  const ch = chapterOf(now) || [...CHAPTERS].reverse().find((x) => x.from <= now);
  const fresh = unpinned().length;
  const b = h("button", { class: "board-entry" },
    h("div", { class: "be-cork" }, h("i"), h("i"), h("i")),
    h("div", { class: "be-txt" }, h("b", {}, "Tableau de l'enquête"), h("span", {}, `Dossier 0803 · ${pinned} pièce${pinned > 1 ? "s" : ""} épinglée${pinned > 1 ? "s" : ""}${ch ? ` · chap. ${ch.n}` : ""}`)),
    fresh ? h("span", { class: "tag todo" }, `+${fresh}`) : icon("suivant"));
  b.onclick = () => openBoard({ animate: unpinned() }).then(() => { ctx.rerender?.(); setTimeout(celebrate, 300); });
  return b;
}

// Un seul emplacement de notification sur l'accueil (télégramme > rapport hebdo)
function notifSlot(now) {
  const tel = (ctx.boosts || []).find((b) => !b.read);
  if (tel) return telegram(tel);
  const w = weeks(now).filter((x) => x.available && !recapRead(x.id)).pop();
  if (w) {
    const n = weeks(now).findIndex((x) => x.id === w.id) + 1;
    const b = h("button", { class: "notif recap" }, icon("registre", "", true),
      h("div", {}, h("b", {}, `Rapport hebdomadaire n°${n}`), h("span", {}, `Semaine du ${frDate(w.from)} au ${frDate(w.to)} · tamponné par le Commissaire`)),
      h("span", { class: "notif-go" }, "Lire"));
    b.onclick = () => openRecap(w, n);
    return b;
  }
  return null;
}

const BOOST_LINE = {
  essai: (c) => `Un essai vous est rendu sur l'affaire n°${c.n}.`,
  indice: (c) => `Indice pour l'affaire n°${c.n} :`,
  retard: (c) => `Le malus de retard est levé sur l'affaire n°${c.n}.`,
};
function telegram(b) {
  const c = b.day ? SCHEDULE.find((x) => x.day === b.day) : null;
  const ok = h("button", { class: "btn small ink" }, "Bien reçu");
  const go = c ? h("a", { class: "btn small dark", href: `#/affaire/${c.day}` }, "Ouvrir l'affaire") : null;
  const strip = (t) => h("div", { class: "tg-strip" }, t);
  const card = h("div", { class: "telegram" },
    h("div", { class: "tg-head" }, h("span", {}, "TÉLÉGRAMME"), h("span", {}, "QG · BRIGADE SPÉCIALE")),
    c && BOOST_LINE[b.type] ? strip(BOOST_LINE[b.type](c).toUpperCase()) : null,
    b.text ? strip(String(b.text).toUpperCase().replace(/\.\s*/g, " STOP ")) : null,
    h("div", { class: "tg-sign" }, "— " + SENDER_NAME),
    h("div", { class: "row", style: { justifyContent: "flex-end", marginTop: "8px" } }, go, ok));
  if (ctx.mirror) ok.replaceWith(h("span", { class: "small muted" }, "Pas encore lu par elle"));
  ok.onclick = async () => { sfx.stamp(); card.animate([{ opacity: 1 }, { opacity: 0, transform: "translateX(40px) rotate(4deg)" }], { duration: 350, fill: "forwards" }); try { await backend.readBoost(b.id); } catch (e) { console.error(e); } };
  if (go && !ctx.mirror) go.onclick = () => backend.readBoost(b.id).catch(() => {});
  setTimeout(() => sfx.type(), 300);
  return card;
}

function caseCard(c) {
  const x = caseInfo(c);
  const g = GAMES[c.game];
  const card = h("div", { class: "folder case-today", "data-tab": `AFFAIRE N°${c.n}` },
    h("div", { class: "meta" }, h("span", {}, frDate(c.day, true)), h("span", { class: "label" }, g.cat)),
    h("div", { class: "title" }, caseTitle(c)),
    h("div", { class: "kind" }, icon(g.icon, "", true), g.name),
    chapterOf(c.day) ? h("div", { class: "case-thread" }, h("span", {}, "Dossier 0803"), `Chapitre ${chapterOf(c.day).n} · ${chapterOf(c.day).title}`) : null,
    h("div", { class: "stats" },
      h("div", { class: "stat" }, h("div", { class: "k" }, "Prime"), h("div", { class: "v gold" }, x.won ? stars(x.prog.gain) : x.nextGain ? "+" + stars(x.nextGain) : "0 ★")),
      h("div", { class: "stat" }, h("div", { class: "k" }, "Difficulté"), h("div", { class: "v", style: { fontSize: "16px", paddingTop: "4px" } }, levelMarks(c.level))),
      h("div", { class: "stat" }, h("div", { class: "k" }, "Essais"), h("div", { class: "v" }, `${x.attempts}`))),
    h("a", { class: "btn block" + (x.won ? " dark" : " pulse"), href: `#/affaire/${c.day}` }, icon(x.won ? "dossier" : "loupe", "", true), x.won ? "Revoir le dossier" : x.attempts ? "Reprendre l'enquête" : "Ouvrir le dossier"));
  if (x.won) {
    const s = h("div", { class: "stamp green result-stamp" }, "Résolu");
    card.append(s);
  } else if (!x.attempts) card.append(h("div", { class: "stamp result-stamp new-stamp" }, "Nouveau"));
  tilt(card, 4);
  return card;
}

function archItem(c, now) {
  const x = caseInfo(c);
  const clickable = !x.locked || isAdmin();
  const cls = ["arch", x.won ? "won" : x.locked ? "locked" : x.attempts ? "lost" : x.late ? "late" : "", c.day === now ? "today" : ""].join(" ");
  const mini = x.won ? "Résolu" : x.locked ? "" : x.attempts ? `${x.attempts} essai${x.attempts > 1 ? "s" : ""}` : "";
  return h(clickable ? "a" : "div", { class: cls + (clickable && x.locked ? " admin-peek" : ""), href: clickable ? `#/affaire/${c.day}` : null },
    h("div", { class: "d" }, frDateShort(c.day)),
    h("div", { class: "n" }, `N°${c.n}`),
    x.locked ? icon("cadenas") : icon(GAMES[c.game].icon),
    mini ? h("div", { class: "mini-stamp" }, mini) : null);
}

// Section repliable dont le contenu n'est construit qu'à la première ouverture
function lazyFold(title, sub, build) {
  const d = h("details", { class: "fold" },
    h("summary", {}, h("span", { class: "fold-t" }, title), h("span", { class: "fold-s" }, sub), icon("suivant", "fold-chev")));
  let built = false;
  d.addEventListener("toggle", () => {
    if (d.open && !built) { built = true; d.append(build()); }
    if (d.open) sfx.paper();
  });
  return d;
}

// ---------- 8 mars : ouverture du coffre ----------
export function sealedCard(now, timers) {
  return h("div", { class: "folder", "data-tab": "COFFRE SOUS SCELLÉS" },
      h("div", { class: "paper center" },
        h("div", { class: "stamp slam" }, "Sous scellés"),
        h("p", { style: { fontFamily: "var(--f-type)", lineHeight: 1.6, marginTop: "14px" } }, "L'enquête est bouclée. Le coffre a été placé sous scellés judiciaires et transmis au juge d'instruction. Le délai légal expire le samedi 6 mars : l'audience est donc reportée au lundi 8."),
        legalNote(),
        h("p", { class: "hand", style: { fontSize: "22px", margin: "4px 0 10px" } }, "Audience : lundi 8 mars. Le Commissaire a protesté. En vain."),
        h("p", { class: "small muted" }, "Les affaires en souffrance peuvent encore être versées au dossier jusqu'à l'audience."),
        flipCountdown("Ouverture des scellés dans", () => (diffDays(now, OPENING_DAY) - 1) * 86400000 + msUntilParisMidnight(), timers, true)));
}

export function ceremonyCard(S, st, { scroll = true } = {}) {
  const box = h("div", { class: "folder ceremony", "data-tab": "AUDIENCE D'OUVERTURE DES SCELLÉS" });
  const paper = h("div", { class: "paper center" });
  box.append(paper);
  const inPreview = () => !!box.closest(".preview-ov");
  let runId = 0;
  const play = async () => {
    const run = ++runId;
    const wait = async (ms) => { await sleep(ms); return run === runId && paper.isConnected; };
    paper.innerHTML = "";
    const merit = S.pot;
    const safe = h("div", { class: "safe" },
      h("div", { class: "safe-body" }, h("div", { class: "safe-inside" }, h("div", { class: "safe-treasure", html: treasureSVG() }), h("div", { class: "safe-glow" }), h("div", { class: "safe-shade" }),
        ...[[22, 58], [64, 30], [80, 74], [40, 86], [70, 52]].map(([x, y], i) => h("i", { class: "glint", style: { left: x + "%", top: y + "%", animationDelay: (2.2 + i * 0.37) + "s" } })))),
      h("div", { class: "safe-door" }, h("div", { class: "safe-wheel" }, icon("roue")), h("div", { class: "safe-plate" }, "N° 0803")));
    const label = h("div", { class: "pot-label" }, "Étoiles de mérite au dossier");
    const value = h("span", {}, "0"), cur = h("span", { class: "cur" }, "★");
    const total = h("div", { class: "pot-amount", style: { justifyContent: "center" } }, value, cur);
    const slip = h("div", { class: "payslip" });
    const msg = h("div", { class: "ceremony-msg" });
    const stage = h("div", { class: "safe-stage" }, safe);
    paper.append(h("div", { class: "small muted" }, "Le juge d'instruction lève les scellés…"), h("div", { class: "hand", style: { fontSize: "28px" } }, `Ton anniversaire continue, ${PLAYER_NAME} !`), stage, label, total, slip, msg);

    // 1. Le total, d'abord en étoiles
    if (!(await wait(700))) return;
    sfx.stamp();
    await countUp(value, 0, merit, 2200, num);
    total.classList.add("bump");

    // 2. Le bulletin de paie
    if (!(await wait(900))) return;
    slip.append(
      h("div", { class: "ps-head" }, h("b", {}, "Bulletin de paie"), h("span", {}, "Brigade spéciale · Dossier n° 0803")),
      h("div", { class: "ps-sub" }, h("span", {}, PLAYER_NAME), h("span", {}, "Période : 25/12/2026 → 01/03/2027")));
    slip.classList.add("in");
    slip.scrollIntoView({ behavior: "smooth", block: "center" });
    const row = (k, v, cls = "") => { slip.append(h("div", { class: "ps-row " + cls }, h("span", {}, k), h("i"), h("b", {}, v))); sfx.clink?.(0.6); };
    const rows = [
      [`Affaires résolues (${st.solved})`, stars(S.gains)],
      S.bonus ? ["Bonus dossier parfait", "+" + stars(S.bonus)] : null,
      S.adj ? ["Primes exceptionnelles", (S.adj > 0 ? "+" : "") + stars(S.adj)] : null,
      ["Total des étoiles", stars(merit), "sum"],
      ["Conversion · 1 ★ = 1 €", euros(merit)],
      ["Prime d'anniversaire", "versée le 6 mars", "gift"],
    ].filter(Boolean);
    for (const r of rows) { if (!(await wait(650))) return; row(...r); }
    if (!(await wait(900))) return;
    row("Net à payer", euros(S.pot), "net");
    if (!(await wait(500))) return;
    row("Versement", "7 scellés, du 8 au 14 mars");
    if (!(await wait(700))) return;
    slip.append(h("div", { class: "stamp slam ps-stamp" }, "Payé"));
    sfx.stamp();

    // 3. Ouverture du coffre : les étoiles deviennent des euros
    if (!(await wait(1400))) return;
    stage.scrollIntoView({ behavior: "smooth", block: "start" });
    if (!(await wait(700))) return;
    safe.classList.add("open"); sfx.stamp();
    label.textContent = "Contenu du coffre";
    cur.textContent = "€"; cur.classList.add("flip");
    total.classList.remove("bump");
    countUp(value, 0, S.pot, 2600, (v) => fmtPot(v)).then(() => total.classList.add("bump"));
    if (!(await wait(1000))) return;
    const sr = stage.getBoundingClientRect(), ir = safe.querySelector(".safe-inside").getBoundingClientRect();
    spill(stage, { mouth: { x: ir.left - sr.left, y: ir.top - sr.top, w: ir.width, h: ir.height }, floorY: ir.bottom - sr.top + 22, coins: Math.min(90, Math.max(40, Math.round(S.pot / 4))), bars: 3 });
    if (!(await wait(200))) return;
    sfx.win(); confetti(160);

    // 4. Le message
    if (!(await wait(3000))) return;
    msg.append(h("h3", { class: "h-type" }, FINAL_MESSAGE.title), h("p", {}, FINAL_MESSAGE.text), h("div", { class: "hand", style: { textAlign: "right" } }, "— " + SENDER_NAME));
    msg.classList.add("in");
    // Dossier 0803 : le dernier pli, puis la dernière page
    const fl = FINALE.letter;
    if (fl) paper.append(h("div", { class: "mt", style: { textAlign: "left" } }, h("div", { class: "brief-k" }, "Dossier 0803 · dernier pli"),
      deskLetter(fl, { note: "Remis en main propre", onRead: () => { showWeek(); setTimeout(celebrate, 800); } })));
    const lp = { ...(FINALE.lastPage || {}), ...Object.fromEntries(Object.entries(ctx.persoRaw?.dossier?.lastPage || {}).filter(([, v]) => v)) };
    if (lp.text && (ctx.persoRaw?.dossier?.lastPage?.text || !/\[/.test(lp.text))) paper.append(h("div", { class: "last-page mt" }, h("div", { class: "lp-k" }, "Dossier 0803 · dernière page"), h("h3", { class: "h-type" }, lp.title || "Dernière page"), h("p", {}, lp.text), /—\s*Commissaire/i.test(lp.text) ? null : h("div", { class: "hand", style: { textAlign: "right" } }, "— " + SENDER_NAME)));
    // Les sept scellés, dès que le dernier pli est lu (ensuite ils passent en haut de l'accueil)
    const wk = h("div", { class: "mt" });
    const showWeek = () => scroll && wk.replaceChildren(weekCard({ preview: inPreview() }));
    if (inPreview()) showWeek();
    paper.append(wk);
    const board = h("button", { class: "btn small ink mt" }, icon("empreinte"), "Voir le tableau complet");
    board.onclick = () => openBoard();
    const again = h("button", { class: "link-btn mt" }, "Revoir l'ouverture");
    again.onclick = () => { if (!inPreview()) box.scrollIntoView({ behavior: "smooth", block: "start" }); play(); };
    paper.append(board, again);
  };
  // L'ouverture ne démarre que quand le coffre est à l'écran (on y fait défiler la page)
  let started = false;
  const io = new IntersectionObserver((es) => {
    if (started || !es.some((e) => e.isIntersecting)) return;
    started = true; io.disconnect(); setTimeout(play, 250);
  }, { threshold: 0.35 });
  setTimeout(() => { if (!box.isConnected) return; io.observe(box); if (scroll && !box.closest(".preview-ov")) box.scrollIntoView({ behavior: "smooth", block: "start" }); }, 900);
  return box;
}
