import { mugEl } from "../decor.js";
import { h, today, frDate, stars, makeRng, sleep } from "../util.js";
import { icon } from "../icons.js";
import { sfx } from "../sfx.js";
import { typewrite, stopTyping, confetti, countUp, toast, confirmBox } from "../fx.js";
import { createJar } from "../jar.js";
import { computeGain, attemptMult, MAX_PAID_ATTEMPTS, LATE_MULT, LEVEL_NAMES, REWARDS, OPENING_DAY, meritOf } from "../config.js";
import { GAMES, caseTitle } from "../games/index.js";
import { ctx, caseInfo, byDay, isAdmin, stats, SCHEDULE } from "../logic.js";
import { backend } from "../backend.js";
import { lateLifted, boostsFor, hasHeard, markHeard, hasSeenGame, markSeenGame, pref, recordWin, syncMedals } from "../agent.js";
import { chapterOf, openBoard, isPivot } from "../board.js";
import { CHAPTERS } from "../content/story.js";
import { tapeDeck, hasAudio } from "../tape.js";
import { practiceOpts } from "../games/practice.js";
import { celebrate } from "../ceremony.js";
import { redacted } from "./home.js";
import { topbar } from "./common.js";
import { levelMarks } from "./home.js";
import { FINAL_MESSAGE } from "../content/perso.js";

const fmtPot = (v) => (Math.round(v * 100) / 100).toLocaleString("fr-FR", { maximumFractionDigits: 2 });

export function renderCase(root, day) {
  const c = byDay[day];
  if (!c) { location.hash = "#/"; return; }
  const game = GAMES[c.game];
  let x = caseInfo(c);
  const cleanups = [];

  root.append(topbar({ back: "#/", title: `Affaire n°${c.n}` }));

  if (x.locked && !isAdmin()) {
    root.append(h("div", { class: "folder", "data-tab": `N°${c.n}` },
      h("div", { class: "paper center" }, icon("cadenas"), h("p", { style: { fontFamily: "var(--f-type)" } }, `Ce dossier est scellé jusqu'au ${frDate(c.day)}.`),
        h("div", { class: "stamp" }, "Scellé"))));
    return;
  }

  // Essai interrompu d'un jeu non reprenable : compté comme échec,
  // sauf si l'app a été fermée par iOS pendant une pause (annulé, une fois par affaire)
  let pendingClose = Promise.resolve();
  if (x.open && !game.resumable && !x.won) {
    const bgKey = `bg:${day}:${x.attempts}`;
    const canVoid = !!localStorage.getItem(bgKey) && !((x.prog?.voids || 0) >= 1);
    localStorage.removeItem(bgKey);
    pendingClose = (canVoid
      ? backend.voidAttempt(day, x.prog).then(() => toast("L'app a été fermée pendant l'épreuve : cet essai est annulé, il ne compte pas (une fois par affaire).", 5200))
      : backend.endAttempt(day, { success: false, gain: 0, late: x.late, score: "essai interrompu" }).then(() => toast("L'essai précédent a été interrompu : il compte comme un échec.")))
      .catch(console.error);
  }

  const brief = game.brief(c.level, c.opts || {});
  if (c.opts?.story) brief.story = c.opts.story;
  const typed = h("div", { class: "typed" });
  const resume = x.open && game.resumable && !x.won && !(today() >= OPENING_DAY && !isAdmin());
  const closed = today() >= OPENING_DAY && !isAdmin(); // après l'ouverture du coffre : entraînement seulement
  const sandbox = x.won || closed;

  // Points d'essais
  const dots = h("div", { class: "attempt-dots", title: "Essais" },
    Array.from({ length: MAX_PAID_ATTEMPTS }, (_, i) => h("i", { class: (i < x.attempts ? "used" : "") + (i >= 3 ? " pen" : "") })));

  const primeLine = h("div", { class: "prime" });
  if (x.won) {
    primeLine.append(h("span", { class: "prime-tag" }, stars(x.prog.gain)), h("span", { class: "small muted" }, x.prog.score || ""));
  } else {
    const g = resume ? computeGain(c.level, x.attempts, x.late) : x.nextGain;
    primeLine.append(h("span", { class: "prime-tag" }, g ? "+" + stars(g) : "Sans prime"));
    const notes = [];
    const n = resume ? x.attempts : x.nextAttempt;
    if (n > MAX_PAID_ATTEMPTS) notes.push("Plus de prime : l'honneur seulement.");
    else if (attemptMult(n) < 1) notes.push(`Essai n°${n} : prime à ${attemptMult(n) * 100} %.`);
    if (x.late) notes.push(`Affaire en retard : prime ×${LATE_MULT}.`);
    else if (x.overdue && lateLifted(c.day)) notes.push("Malus de retard levé par le QG.");
    if (notes.length) primeLine.append(h("span", { class: "warn-note" }, notes.join(" ")));
  }

  const startLabel = x.won || closed ? "Rejouer (pour le plaisir)" : resume ? "Reprendre l'essai en cours" : isAdmin() ? "Commencer (parcours test)" : "Commencer l'enquête";
  const startBtn = h("button", { class: "btn block mt" + (sandbox ? " dark" : " pulse") }, icon(resume ? "suivant" : "loupe"), startLabel);

  // Fil rouge : chapitre du dossier 0803
  const ch = chapterOf(c.day);
  const thread = ch ? h("div", { class: "case-thread" }, h("span", {}, "Dossier 0803"), `Chapitre ${ch.n} · ${ch.title}${ch.pivot === c.day ? " · pièce maîtresse" : ""}`) : null;

  // Bande du Commissaire : à écouter avant de pouvoir commencer
  const tapeCh = CHAPTERS.find((k) => k.audio?.day === c.day);
  let tapeBox = null;
  if (tapeCh && hasAudio(tapeCh.audio.id)) {
    const id = tapeCh.audio.id;
    if (!hasHeard(id)) {
      startBtn.disabled = true;
      startBtn.classList.remove("pulse");
      startBtn.replaceChildren(icon("cadenas"), "Écoutez d'abord la bande");
      tapeBox = h("div", { class: "brief-tape" },
        h("div", { class: "brief-tape-k" }, "Pièce jointe au dossier"),
        tapeDeck({ id, title: tapeCh.audio.title, label: "à écouter avant d'ouvrir l'enquête", required: true, onEnded: () => {
          markHeard(id);
          startBtn.disabled = false;
          startBtn.classList.add("pulse");
          startBtn.replaceChildren(icon(resume ? "suivant" : "loupe"), startLabel);
          startBtn.animate([{ transform: "scale(1.06)" }, { transform: "none" }], { duration: 400 });
        } }));
    } else {
      const again = h("button", { class: "link-btn" }, icon("son"), "Réécouter la bande du Commissaire");
      tapeBox = h("div", { class: "brief-tape done" }, again);
      again.onclick = () => again.replaceWith(tapeDeck({ id, title: tapeCh.audio.title, heard: true }));
    }
  }

  // Télégramme « indice » pour cette affaire
  const hints = boostsFor(c.day, "indice").filter((b) => b.text);
  const hintBox = hints.length ? h("div", { class: "brief-hint" }, h("div", { class: "tip-k" }, "Télégramme du QG"), hints.map((b) => h("div", { class: "hand" }, b.text))) : null;

  // Première fois sur ce type d'épreuve : fiche technique + essai blanc gratuit
  let howBox = null;
  if (!hasSeenGame(c.game) && !x.won && !closed && !resume && game.howto?.length && c.game !== "finale") {
    const practice = h("button", { class: "btn block dark mt" }, icon("cible"), "Essai blanc (exercice différent, rien n'est compté)");
    practice.onclick = async () => {
      practice.disabled = true;
      sfx.unlock();
      await pendingClose.catch(() => {});
      play(root, c, { resume: false, sandbox: true, practice: true }).finally(() => (practice.disabled = false));
    };
    howBox = h("div", { class: "howto" },
      h("div", { class: "howto-k" }, h("span", {}, "Nouveau"), "Fiche technique : première affaire de ce type"),
      h("ol", {}, game.howto.map((st, i) => h("li", {}, h("i", {}, String(i + 1)), icon(st.icon || "loupe", "", true), h("span", {}, st.text)))),
      practice);
  }

  const paper = h("div", { class: "paper lined margin briefing" },
    h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" } },
      h("span", { class: "small muted" }, frDate(c.day, true)),
      h("span", { class: "small", style: { display: "flex", gap: "6px", alignItems: "center" } }, LEVEL_NAMES[c.level], levelMarks(c.level))),
    h("h2", {}, caseTitle(c)),
    h("div", { class: "hand", style: { marginBottom: "8px", display: "flex", alignItems: "center", gap: "8px" } }, icon(game.icon, "", true), game.name),
    thread,
    tapeBox,
    typed,
    h("ul", { class: "rules" }, brief.rules.map((r) => h("li", {}, r))),
    hintBox,
    howBox,
    primeLine,
    h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "14px" } },
      h("span", { class: "small muted" }, "Essais"), dots),
    !x.won ? h("div", { class: "small muted mt" }, game.resumable
      ? "Cette épreuve peut être reprise si vous quittez l'application."
      : "Si l'application est quittée pendant l'épreuve, elle se met en pause. Abandonner compte comme un échec.") : null,
    startBtn);
  if (x.won) paper.append(h("div", { class: "stamp green slam", style: { position: "absolute", right: "14px", top: "54px", fontSize: "34px" } }, "Résolu"));

  const wrap = h("div", { class: "folder-open", style: { position: "relative", marginTop: "28px" } }, paper);
  root.append(wrap, deskFoot());
  const introKey = "intro:" + c.day;
  const full = !sessionStorage.getItem(introKey) && !pref("shortIntro");
  sessionStorage.setItem(introKey, "1");
  paper.classList.add("brief-wait");
  caseIntro(c, game, x, full).then(() => { paper.classList.remove("brief-wait"); paper.classList.add("brief-in"); });
  const briefTimer = setTimeout(() => typewrite(typed, brief.story, 16), full ? 2500 : 700);
  cleanups.push(() => clearTimeout(briefTimer));

  startBtn.onclick = async () => {
    startBtn.disabled = true;
    clearTimeout(briefTimer);
    stopTyping();
    sfx.unlock();
    await pendingClose.catch(() => {});
    if (!sandbox) markSeenGame(c.game);
    play(root, c, { resume, sandbox }).finally(() => (startBtn.disabled = false));
  };
  return () => cleanups.forEach((f) => f());
}

// ======================================================
//  Partie
// ======================================================
async function play(root, c, { resume, sandbox, practice = false }) {
  const game = GAMES[c.game];
  const x = caseInfo(c);
  let attempt;
  ctx.playing = true; // avant l'écriture : le snapshot ne doit pas re-rendre l'écran
  try {
    if (sandbox) attempt = 0;
    else if (resume) attempt = x.attempts;
    else attempt = await backend.beginAttempt(c.day, x.prog);
  } catch (e) {
    console.error(e);
    ctx.playing = false;
    toast("Impossible de démarrer l'essai (connexion ?)");
    return;
  }
  const seed = sandbox ? `${c.day}#sandbox${Date.now()}` : `${c.day}#${attempt}`;
  const stateKey = `game:${c.day}:${attempt}`;
  const mem = {};
  const store = sandbox
    ? { load: () => mem.v ?? null, save: (v) => (mem.v = v), clear: () => delete mem.v }
    : {
      load: () => { try { return JSON.parse(localStorage.getItem(stateKey)); } catch { return null; } },
      save: (v) => localStorage.setItem(stateKey, JSON.stringify(v)),
      clear: () => { localStorage.removeItem(stateKey); localStorage.removeItem(stateKey + ":deadline"); },
    };

  stopTyping();
  root.innerHTML = "";
  const abandon = h("button", { class: "link-btn" }, "Abandonner");
  const head = h("div", { class: "case-head" }, icon(game.icon, "", true), h("div", { class: "t" }, `N°${c.n} · ${game.name}`), abandon);
  const infoPill = h("span", { class: "pill" });
  const timePill = h("span", { class: "pill invisible" }, icon("sablier"), h("span"));
  const hud = h("div", { class: "game-hud" }, infoPill, timePill);
  const bar = h("i");
  const timebar = h("div", { class: "timebar invisible" }, bar);
  const board = h("div", { class: "board" });
  const msg = h("div", { class: "g-msg" });
  root.append(head, hud, timebar, board, msg, deskFoot());
  window.scrollTo({ top: 0 });

  let finished = false, cleanup = null, activeTimer = null;

  // ---------- Horloge de jeu (s'arrête pendant les pauses) ----------
  let paused = false, pauseStart = 0, pausedTotal = 0, pauseWall = 0, pauseOv = null;
  const pauseCbs = [], resumeCbs = [], timers = new Set();
  const gnow = () => (paused ? pauseStart : performance.now()) - pausedTotal;
  const bgKey = `bg:${c.day}:${attempt}`;
  function gTimeout(fn, ms) {
    const t = { due: gnow() + ms, id: 0 };
    t.arm = () => { clearTimeout(t.id); t.id = setTimeout(() => { if (paused || finished) return; timers.delete(t); fn(); }, Math.max(0, t.due - gnow())); };
    t.cancel = () => { clearTimeout(t.id); timers.delete(t); };
    timers.add(t); t.arm();
    return t;
  }
  function gInterval(fn, ms) {
    let cur = null, stopped = false;
    const loop = () => { cur = gTimeout(() => { if (stopped) return; loop(); fn(); }, ms); };
    loop();
    return { cancel: () => { stopped = true; cur?.cancel(); } };
  }
  function pause() {
    if (paused || finished) return;
    paused = true; pauseStart = performance.now(); pauseWall = Date.now();
    timers.forEach((t) => clearTimeout(t.id));
    if (!sandbox) { localStorage.setItem(bgKey, String(pauseWall)); localStorage.setItem(stateKey + ":paused", String(pauseWall)); }
    board.classList.add("paused");
    pauseCbs.forEach((f) => { try { f(); } catch (e) { console.error(e); } });
  }
  function unpause() {
    if (!paused || finished) return;
    const wall = Date.now() - pauseWall;
    pausedTotal += performance.now() - pauseStart;
    paused = false;
    const dk = stateKey + ":deadline";
    if (!sandbox && localStorage.getItem(dk)) localStorage.setItem(dk, +localStorage.getItem(dk) + wall);
    localStorage.removeItem(bgKey); localStorage.removeItem(stateKey + ":paused");
    board.classList.remove("paused");
    timers.forEach((t) => t.arm());
    resumeCbs.forEach((f) => { try { f(); } catch (e) { console.error(e); } });
  }
  function showPause() {
    if (pauseOv || finished) return;
    const go = h("button", { class: "btn block pulse" }, icon("suivant"), "Reprendre l'épreuve");
    const count = h("div", { class: "pause-count" });
    pauseOv = h("div", { class: "pause-ov" },
      h("div", { class: "paper center pause-card" },
        h("div", { class: "stamp" }, "En pause"),
        h("p", { style: { fontFamily: "var(--f-type)", lineHeight: 1.5 } }, "L'application a été quittée : le chrono est figé et le plateau masqué. Rien n'est perdu."),
        go, count));
    board.parentNode.insertBefore(pauseOv, board);
    pauseOv.style.top = Math.max(0, board.offsetTop) + "px";
    go.onclick = () => {
      go.remove(); sfx.click();
      let n = 3;
      const tick = () => {
        if (finished) return;
        if (n === 0) { pauseOv?.remove(); pauseOv = null; unpause(); return; }
        count.textContent = n; count.animate([{ transform: "scale(1.8)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], { duration: 300 });
        sfx.tick(); n--; setTimeout(tick, 800);
      };
      tick();
    };
  }
  const onVis = () => {
    if (finished) return;
    if (document.visibilityState === "hidden") pause();
    else if (paused) showPause();
  };
  document.addEventListener("visibilitychange", onVis);
  window.addEventListener("pagehide", pause);
  // Reprise d'un jeu reprenable dont l'app a été tuée en arrière-plan : le temps passé dehors ne compte pas
  {
    const pk = stateKey + ":paused", dk = stateKey + ":deadline";
    const pa = +localStorage.getItem(pk);
    if (!sandbox && pa && localStorage.getItem(dk)) localStorage.setItem(dk, +localStorage.getItem(dk) + Math.max(0, Date.now() - pa));
    localStorage.removeItem(pk);
  }

  const g = {
    level: c.level,
    opts: practice ? practiceOpts(c) : c.opts || {},
    day: c.day,
    rng: makeRng(seed),
    test: sandbox,
    state: store,
    get paused() { return paused; },
    onPause: (f) => pauseCbs.push(f),
    onResume: (f) => resumeCbs.push(f),
    now: gnow,
    timeout: gTimeout,
    interval: gInterval,
    info: (t) => (infoPill.textContent = t),
    msg: (t, cls = "") => { msg.textContent = t; msg.className = "g-msg " + cls; },
    time: (ms, total) => {
      if (ms == null) { timePill.classList.add("invisible"); timebar.classList.add("invisible"); return; }
      timePill.classList.remove("invisible"); timebar.classList.remove("invisible");
      const s = Math.ceil(ms / 1000);
      timePill.lastChild.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
      bar.style.transform = `scaleX(${Math.max(0, ms / total)})`;
      timePill.style.color = ms < 5000 ? "#ff9b8f" : "";
    },
    countdown(total, onEnd, persist = false) {
      activeTimer?.stop();
      let extra = 0, lastSec = -1, offset = 0, stopped = false, raf;
      if (persist && !sandbox) {
        const k = stateKey + ":deadline";
        const saved = +localStorage.getItem(k);
        if (saved) offset = Math.max(0, total - (saved - Date.now()));
        else localStorage.setItem(k, Date.now() + total);
      }
      const start = gnow() - offset;
      const left = () => Math.max(0, total + extra - (gnow() - start));
      const loop = () => {
        if (stopped) return;
        const l = left();
        g.time(l, total);
        const sec = Math.ceil(l / 1000);
        if (!paused && l > 0 && sec <= 5 && sec !== lastSec) { lastSec = sec; sfx.tick(); }
        if (l <= 0 && !paused) { stopped = true; onEnd?.(); return; }
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
      const api = {
        stop: () => { stopped = true; cancelAnimationFrame(raf); },
        elapsed: () => gnow() - start - extra,
        left,
        total: () => total + extra,
        add: (ms) => { extra += ms; if (ms < 0) timePill.animate([{ transform: "scale(1.3)", color: "#ff6b5e" }, { transform: "none" }], { duration: 400 }); },
      };
      activeTimer = api;
      return api;
    },
    done: (win, score, meta) => finish(win, score, meta),
  };

  abandon.onclick = async () => { if (await confirmBox("L'essai sera compté comme raté.", { title: "Abandonner l'affaire ?", ok: "Abandonner", cancel: "Continuer", danger: true })) finish(false, "abandon"); };
  ctx.abort = () => finish(false, "abandon");

  async function finish(win, score, meta = {}) {
    if (finished) return;
    finished = true;
    if (meta && activeTimer && meta.leftMs == null) { meta.leftMs = Math.round(activeTimer.left()); meta.totalMs = activeTimer.total(); }
    activeTimer?.stop();
    timers.forEach((t) => clearTimeout(t.id)); timers.clear();
    document.removeEventListener("visibilitychange", onVis);
    window.removeEventListener("pagehide", pause);
    pauseOv?.remove();
    localStorage.removeItem(bgKey); localStorage.removeItem(stateKey + ":paused");
    try { cleanup?.(); } catch {}
    ctx.abort = null;
    const now = today();
    const late = c.day < now && !lateLifted(c.day);
    const gain = win ? computeGain(c.level, sandbox ? 1 : attempt, late) : 0;
    const oldPot = ctx.state.pot;
    let record = null;
    if (!sandbox) {
      store.clear();
      try { await backend.endAttempt(c.day, { success: win, gain, late, score }); }
      catch (e) { console.error(e); toast("Erreur d'enregistrement : vérifiez la connexion puis rouvrez l'affaire."); }
      if (win) { try { record = recordWin(c, meta || {}, { attempt, late }); } catch (e) { console.error(e); } }
    }
    showResult({ c, win, score, meta, gain, attempt, sandbox, practice, record, oldPot, late, retry: () => play(root, c, { resume: false, sandbox, practice }) });
  }

  try {
    cleanup = game.mount(board, g) || null;
  } catch (e) {
    console.error(e);
    board.append(h("div", { class: "g-msg bad" }, "Erreur dans l'épreuve : " + e.message));
  }
}

export function showResult({ c, win, score, meta = {}, gain, attempt, sandbox, practice = false, record = null, oldPot, late, retry, preview = false }) {
  const isFinal = c.game === "finale" && win;
  const close = () => { ov.remove(); if (preview) return; ctx.playing = false; ctx.rerender?.(); };
  const back = preview
    ? h("button", { class: "btn dark block" }, icon("croix"), "Fermer l'aperçu")
    : practice
      ? h("button", { class: "btn block pulse" }, icon("loupe"), "Ouvrir l'enquête pour de vrai")
      : h("a", { class: "btn dark block", href: "#/" }, icon("dossier"), "Retour au bureau");
  back.onclick = preview || practice ? close : () => setTimeout(close);
  // Victoire comptée : la pièce va s'épingler au tableau de l'enquête
  const pinIt = win && !sandbox && !preview && chapterOf(c.day);
  const pinBtn = pinIt ? h("button", { class: "btn block pulse" }, icon("empreinte"), isPivot(c.day) ? "Découvrir la pièce maîtresse" : "Épingler la pièce au tableau") : null;
  if (pinBtn) {
    back.classList.add("ghosty");
    pinBtn.onclick = async () => {
      pinBtn.disabled = true;
      ov.classList.add("out");
      await openBoard({ animate: [c.day] });
      ov.remove();
      ctx.playing = false;
      if (location.hash !== "#/") location.hash = "#/"; else ctx.rerender?.();
      setTimeout(celebrate, 700);
    };
  }
  if (preview) retry = close;
  const card = h("div", { class: "paper result" });
  const ov = h("div", { class: "overlay" }, card);
  document.body.append(ov);

  const stamp = h("div", { class: "stamp slam" + (win ? " green" : "") }, win ? "Affaire résolue" : "Échec");
  card.prepend(icon(win ? "trophee" : "sablier", "", true));
  card.firstChild.style.cssText = `width:56px;height:56px;color:${win ? "var(--gold-3)" : "var(--ink-soft)"};margin:0 auto 4px;display:flex`;
  card.append(h("div", { class: "small muted" }, `Affaire n°${c.n}` + (preview ? " · aperçu" : practice ? " · essai blanc" : sandbox ? " · entraînement" : "")), stamp);
  setTimeout(() => sfx.stamp(), 120);
  if (score) card.append(h("p", { class: "muted small" }, score));

  if (win) {
    setTimeout(() => sfx.win(), 450);
    const simulate = false;
    if (practice) {
      card.append(h("p", {}, "Bien joué ! C'était un essai blanc : rien n'est compté. Vous êtes prête pour le vrai."));
    } else if (sandbox && !simulate) {
      card.append(h("p", {}, "Bien joué ! (Partie d'entraînement : rien n'est enregistré.)"));
    } else {
      if (simulate) card.append(h("p", { class: "small muted" }, "Simulation admin : animation réelle, rien n'est enregistré."));
      const gainEl = h("div", { class: "gain" }, "+0 ★");
      const oldM = meritOf(oldPot);
      const jar = createJar({ width: 170, capacity: Math.max(stats().maxStars, oldM + gain) + 12 });
      jar.el.style.margin = "6px auto 0";
      jar.el.onclick = () => jar.shake();
      const potEl = h("span", {}, fmtPot(oldM));
      card.append(gainEl, jar.el, h("p", {}, "Étoiles de mérite : ", h("b", { style: { fontFamily: "var(--f-stamp)", fontSize: "26px" } }, potEl, " ★")));
      jar.fill(oldM);
      (async () => {
        await sleep(500);
        await countUp(gainEl, 0, gain, 900, (v) => "+" + stars(v));
        const r = gainEl.getBoundingClientRect();
        const counting = countUp(potEl, oldM, oldM + gain, 900 + gain * 200, fmtPot);
        await jar.drop(oldM + gain, { x: r.left + r.width / 2, y: r.top + r.height / 2 });
        await counting; jar.bump();
        if (!simulate && !preview) localStorage.setItem("lastPot:" + (ctx.user?.uid || "x"), oldPot + gain);
        confetti(isFinal ? 200 : 70);
      })();
      if (attempt > 3 || late) card.append(h("p", { class: "small muted" }, [attempt > 3 ? `Essai n°${attempt}` : null, late ? "en retard" : null].filter(Boolean).join(" · ") + " : prime réduite"));
      if (record?.isRecord) card.append(h("div", { class: "record-tag" }, "★ Nouveau record personnel"));
    }
    if (isFinal) {
      card.append(h("div", { class: "paper mt", style: { background: "#fff8e6" } },
        h("div", { class: "stamp", style: { fontSize: "22px" } }, "Placé sous scellés"),
        h("h3", { class: "h-type", style: { marginTop: "12px" } }, "Le coffre part chez le juge"),
        h("p", { style: { fontFamily: "var(--f-type)", lineHeight: 1.55 } }, "Affaire bouclée, agent. Le coffre est placé sous scellés judiciaires et transmis au juge d'instruction. Procédure oblige : 7 jours de délai légal avant l'ouverture des scellés."),
        h("p", { class: "hand", style: { fontSize: "22px" } }, "Le juge a fixé l'audience d'ouverture au 8 mars… curieuse coïncidence."),
        h("p", { class: "small muted" }, "D'ici là, les affaires en souffrance peuvent encore être versées au dossier.")));
    }
    // Teaser du lendemain
    const tomorrow = !preview && !sandbox ? SCHEDULE.find((k) => k.day > today()) : null;
    if (tomorrow && !isFinal) card.append(h("div", { class: "result-teaser" }, h("span", { class: "rt-k" }, `Demain · N°${tomorrow.n}`), redacted(caseTitle(tomorrow), tomorrow.day), levelMarks(tomorrow.level)));
    card.append(h("div", { class: "actions" }, pinBtn, back));
  } else {
    setTimeout(() => sfx.lose(), 450);
    card.classList.add("shake");
    const next = attempt + 1;
    const lines = [];
    if (preview) lines.push("Aperçu : rien n'est enregistré.");
    else if (practice) lines.push("Ce n'était qu'un essai blanc : rien n'est compté. Réessayez autant que vous voulez, ou lancez le vrai.");
    else if (sandbox) lines.push("Partie d'entraînement : rien n'est enregistré.");
    else {
      lines.push(`Essai n°${attempt} consommé.`);
      if (next <= MAX_PAID_ATTEMPTS) lines.push(`Prochain essai : prime de ${stars(computeGain(c.level, next, c.day < today()))}.`);
      else lines.push("Plus de prime possible… mais l'affaire reste à résoudre pour l'honneur.");
    }
    lines.forEach((l) => card.append(h("p", {}, l)));
    let tip = null;
    try { tip = GAMES[c.game].tips?.(meta || {}, c.level, c.opts || {}); } catch (e) { console.error(e); }
    if (tip) card.append(h("div", { class: "tip-note" }, h("div", { class: "tip-k" }, "Note du Commissaire"), h("div", { class: "hand" }, tip)));
    const again = h("button", { class: "btn block" + (practice ? " dark" : "") }, icon("rafraichir"), practice ? "Refaire un essai blanc" : "Réessayer");
    again.onclick = () => { ov.remove(); retry(); };
    card.append(h("div", { class: "actions" }, again, back));
  }
}

// ======================================================
//  Ouverture du dossier (animation d'entrée, touchée = passer)
// ======================================================
export function caseIntro(c, game, x, full) {
  return new Promise((done) => {
    const T = full ? 1 : 0.45; // version courte si déjà vu dans la session
    const stampTxt = x.won ? "Résolu" : x.locked ? "Scellé" : "Confidentiel";
    const ov = h("div", { class: "ci" + (full ? "" : " short"), style: { "--t": T } });
    ov.innerHTML = `
      <div class="ci-folder">
        <div class="ci-back">
          <div class="ci-paper p1"></div><div class="ci-paper p2"></div>
          <div class="ci-photo"><i></i></div>
          <div class="ci-clip"></div>
        </div>
        <div class="ci-cover">
          <div class="ci-front">
            <div class="ci-tab">AFFAIRE N°${c.n}</div>
            <div class="ci-label">
              <div class="ci-l1">BRIGADE SPÉCIALE · DOSSIER N°${String(c.n).padStart(3, "0")}</div>
              <div class="ci-l2"></div>
              <div class="ci-l3">${frDate(c.day)}</div>
            </div>
            <div class="ci-ring"></div>
            <div class="ci-stamp ${x.won ? "green" : ""}">${stampTxt}</div>
            <svg class="ci-string" viewBox="0 0 100 160" preserveAspectRatio="none">
              <circle cx="78" cy="58" r="7" class="btn-a"/><circle cx="78" cy="58" r="2.2" class="btn-b"/>
              <circle cx="78" cy="104" r="7" class="btn-a"/><circle cx="78" cy="104" r="2.2" class="btn-b"/>
              <path class="wind" pathLength="100" d="M78 58 C 96 50, 96 70, 78 64 C 60 58, 60 98, 78 104 C 96 110, 96 92, 78 98 C 66 102, 60 120, 70 146"/>
            </svg>
          </div>
          <div class="ci-inner"><div class="ci-note">À l'attention de l'agent en charge<br>— Ne pas sortir du bureau —</div></div>
        </div>
      </div>
      <div class="ci-skip">toucher pour passer</div>`;
    // Titre tapé lettre à lettre, sur plusieurs lignes si besoin (le reste est réservé en invisible : pas de saut de mise en page)
    const l2 = ov.querySelector(".ci-l2"), title = caseTitle(c);
    const typed = document.createElement("span"), ghost = document.createElement("span");
    ghost.className = "ghost"; ghost.textContent = title; l2.append(typed, ghost);
    const typeStart = 350 * T, typeDur = Math.min(900, 30 * title.length) * T;
    const typeT0 = performance.now();
    const typeStep = (now) => {
      if (!l2.isConnected) return;
      const n = Math.max(0, Math.min(title.length, Math.round(((now - typeT0 - typeStart) / typeDur) * title.length)));
      typed.textContent = title.slice(0, n); ghost.textContent = title.slice(n);
      if (n < title.length) requestAnimationFrame(typeStep);
    };
    requestAnimationFrame(typeStep);
    document.body.append(ov);
    const timers = [];
    const at = (ms, f) => timers.push(setTimeout(f, ms * T));
    at(80, () => sfx.paper());
    at(620, () => sfx.stamp());
    at(1050, () => sfx.click());
    at(1500, () => sfx.paper());
    let finished = false;
    const end = () => {
      if (finished) return;
      finished = true; timers.forEach(clearTimeout);
      ov.classList.add("out");
      setTimeout(() => ov.remove(), 380);
      done();
    };
    at(2350, end);
    ov.addEventListener("pointerdown", end);
  });
}

// Bas de l'écran : la tasse POLICE posée sur le bureau
function deskFoot() {
  return h("div", { class: "desk-foot", "aria-hidden": "true" }, mugEl("foot-mug"));
}
