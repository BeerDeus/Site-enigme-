import { h, today, frDate, frDateShort, msUntilParisMidnight, euros, diffDays } from "../util.js";
import { icon } from "../icons.js";
import { createJar } from "../jar.js";
import { countUp, coinsTo, typewrite, confetti } from "../fx.js";
import { sfx } from "../sfx.js";
import { START_DAY, FINAL_DAY, LEVEL_NAMES, BASE_POT, LATE_MULT } from "../config.js";
import { GAMES, caseTitle } from "../games/index.js";
import { ctx, caseInfo, todayCase, stats, SCHEDULE, isAdmin } from "../logic.js";
import { WELCOME, PLAYER_NAME, FINAL_MESSAGE } from "../content/perso.js";
import { topbar, installHint } from "./common.js";
import { tilt, flipClock, sparkles } from "../decor.js";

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

export function renderHome(root) {
  const now = today();
  const st = stats();
  const S = ctx.state;
  const timers = [];

  root.append(topbar());
  if (isAdmin()) root.append(h("div", { class: "g-msg small", style: { color: "var(--gold-2)" } }, "Mode admin : les parties ne sont pas enregistrées."));

  // ---------- Coffre ----------
  const jar = createJar();
  const amount = h("span", {}, fmtPot(S.pot));
  const vault = h("div", { class: "paper vault" },
    h("div", { class: "clip" }),
    jar.el,
    h("div", {},
      h("div", { class: "pot-label" }, "Cagnotte saisie"),
      h("div", { class: "pot-amount" }, amount, h("span", { class: "cur" }, "€")),
      h("div", { class: "pot-sub" }, `${st.solved} affaire${st.solved > 1 ? "s" : ""} résolue${st.solved > 1 ? "s" : ""}`),
      h("div", { class: "small muted", style: { marginTop: "4px" } }, `Ouverture du coffre : ${frDate(FINAL_DAY)}`)));
  root.append(vault);
  tilt(vault, 5);
  // une pièce tombe de temps en temps dans le bocal
  const dropCoin = () => {
    if (!jar.el.isConnected) return;
    const c = h("i", { class: "idle-coin", style: { left: 52 + Math.random() * 26 + "px", top: "-6px" } });
    jar.el.append(c);
    c.animate([{ transform: "translateY(0) rotateY(0)", opacity: 0 }, { opacity: 1, offset: .15 }, { transform: "translateY(118px) rotateY(720deg)", opacity: 1, offset: .9 }, { transform: "translateY(112px) rotateY(720deg)", opacity: 0 }],
      { duration: 1300, easing: "cubic-bezier(.5,0,.8,.6)" }).finished.then(() => { c.remove(); jar.bump(); });
  };
  timers.push(setInterval(dropCoin, 6500));
  vault.addEventListener("click", (e) => { sparkles(e.clientX, e.clientY, 10); dropCoin(); sfx.coin(); });

  const lastKey = "lastPot:" + (ctx.user?.uid || "x");
  const last = parseFloat(localStorage.getItem(lastKey) ?? BASE_POT);
  const frac = (v) => (v - 0) / st.maxPot;
  if (!isAdmin() && S.pot > last + 0.001) {
    amount.textContent = fmtPot(last);
    jar.set(frac(last), false);
    setTimeout(async () => {
      vault.append(h("div", { class: "pot-delta" }, "+" + euros(S.pot - last)));
      await coinsTo(jar.el, Math.min(14, 4 + Math.round(S.pot - last)), { x: window.innerWidth / 2, y: window.innerHeight });
      jar.set(frac(S.pot)); jar.bump();
      countUp(amount, last, S.pot, 1400, fmtPot).then(() => { amount.parentElement.classList.add("bump"); sparkles(amount.getBoundingClientRect().right, amount.getBoundingClientRect().top + 20, 14); });
      localStorage.setItem(lastKey, S.pot);
    }, 700);
  } else {
    jar.set(0, false);
    setTimeout(() => jar.set(frac(S.pot)), 250);
    if (!isAdmin()) localStorage.setItem(lastKey, S.pot);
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

  // ---------- Affaire du jour ----------
  const tc = todayCase(now);
  if (tc) root.append(caseCard(tc));
  else if (now > FINAL_DAY) {
    const fin = SCHEDULE[SCHEDULE.length - 1];
    root.append(h("div", { class: "folder", "data-tab": "DOSSIER CLOS" },
      h("div", { class: "paper" },
        h("h2", { class: "h-type" }, FINAL_MESSAGE.title),
        h("p", { style: { fontFamily: "var(--f-type)", lineHeight: 1.6 } }, FINAL_MESSAGE.text),
        h("div", { class: "stamp green slam", style: { marginTop: "10px" } }, "Affaire classée"))));
    if (caseInfo(fin).won && !sessionStorage.getItem("confettiDone")) { sessionStorage.setItem("confettiDone", 1); setTimeout(() => { confetti(140); sfx.win(); }, 600); }
  }

  // Compte à rebours prochaine affaire
  if (now < FINAL_DAY) root.append(flipCountdown("Prochain dossier sur votre bureau dans", msUntilParisMidnight, timers));

  // ---------- Affaires en souffrance ----------
  const pending = st.pending.filter((x) => x.c.day !== now);
  if (pending.length) {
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
      h("span", { class: "prime-tag", style: { fontSize: "16px" } }, x.nextGain ? "+" + euros(x.nextGain) : "0 €")));
    });
    root.append(list);
  }

  // ---------- Archives ----------
  root.append(h("div", { class: "section-title" }, "Archives"));
  const grid = h("div", { class: "archive" });
  let lockedShown = 0;
  const lockedTotal = SCHEDULE.filter((c) => c.day > now).length;
  SCHEDULE.forEach((c, i) => {
    const x = caseInfo(c);
    if (x.locked && !isAdmin() && ++lockedShown > 4) return;
    const clickable = !x.locked || isAdmin();
    const cls = ["arch", x.won ? "won" : x.locked ? "locked" : x.attempts ? "lost" : x.late ? "late" : "", c.day === now ? "today" : ""].join(" ");
    const mini = x.won ? "Résolu" : x.locked ? "" : x.attempts ? `${x.attempts} essai${x.attempts > 1 ? "s" : ""}` : "";
    const el = h(clickable ? "a" : "div", { class: cls + (clickable && x.locked ? " admin-peek" : ""), href: clickable ? `#/affaire/${c.day}` : null, style: { animationDelay: Math.min(i, 30) * 0.015 + "s" } },
      h("div", { class: "d" }, frDateShort(c.day)),
      h("div", { class: "n" }, `N°${c.n}`),
      x.locked ? icon("cadenas") : icon(GAMES[c.game].icon, "", c.day === now ? true : "hover"),
      mini ? h("div", { class: "mini-stamp" }, mini) : null);
    grid.append(el);
  });
  if (lockedTotal > 4 && !isAdmin()) grid.append(h("div", { class: "arch-more" }, `+ ${lockedTotal - 4} dossiers encore scellés`));
  root.append(grid);
  // remonter jusqu'au jour courant dans les archives : rien à faire, grille compacte
  root.append(installHint());
  return () => timers.forEach(clearInterval);
}

function caseCard(c) {
  const x = caseInfo(c);
  const g = GAMES[c.game];
  const card = h("div", { class: "folder case-today", "data-tab": `AFFAIRE N°${c.n}` },
    h("div", { class: "meta" }, h("span", {}, frDate(c.day, true)), h("span", { class: "label" }, g.cat)),
    h("div", { class: "title" }, caseTitle(c)),
    h("div", { class: "kind" }, icon(g.icon, "", true), g.name),
    h("div", { class: "stats" },
      h("div", { class: "stat" }, h("div", { class: "k" }, "Prime"), h("div", { class: "v gold" }, x.won ? euros(x.prog.gain) : x.nextGain ? "+" + euros(x.nextGain) : "0 €")),
      h("div", { class: "stat" }, h("div", { class: "k" }, "Difficulté"), h("div", { class: "v", style: { fontSize: "16px", paddingTop: "4px" } }, levelMarks(c.level))),
      h("div", { class: "stat" }, h("div", { class: "k" }, "Essais"), h("div", { class: "v" }, `${x.attempts}`))),
    h("a", { class: "btn block" + (x.won ? " dark" : " pulse"), href: `#/affaire/${c.day}` }, icon(x.won ? "dossier" : "loupe", "", true), x.won ? "Revoir le dossier" : x.attempts ? "Reprendre l'enquête" : "Ouvrir le dossier"));
  if (x.won) {
    const s = h("div", { class: "stamp green result-stamp" }, "Résolu");
    card.append(s);
  }
  tilt(card, 4);
  return card;
}
