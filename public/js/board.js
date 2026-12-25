// ======================================================
//  Tableau de liège du Dossier 0803
//  Une section par chapitre (débloqué), pièce maîtresse = polaroid sortant d'un dossier,
//  fiches des affaires résolues reliées par des fils rouges.
// ======================================================
import { h, today, frDate, frDateShort, hashStr, sleep, stars } from "./util.js";
import { icon } from "./icons.js";
import { sfx } from "./sfx.js";
import { modal } from "./fx.js";
import { ctx, SCHEDULE, byDay, caseInfo } from "./logic.js";
import { GAMES, caseTitle } from "./games/index.js";
import { CHAPTERS, DAYS, DOSSIER } from "./content/story.js";
import { OPENING_DAY } from "./config.js";
import { backend } from "./backend.js";
import { markPinned, isPinned } from "./agent.js";

const THEME_MARK = { noel: "❄", reveillon: "✦", nouvelan: "✧", epiphanie: "♛", chandeleur: "◐", chinois: "✺", mardigras: "◆", valentin: "♥" };

// Textes d'une pièce : version perso (admin → Dossier 0803) sinon texte d'origine
export const pieceCaption = (piece) => ctx.persoRaw?.dossier?.captions?.[piece?.slot] || piece?.caption || piece?.label || `Pièce n°${piece?.slot}`;
export const pieceReveal = (piece) => ctx.persoRaw?.dossier?.reveals?.[piece?.slot] || piece?.reveal || "";
export const chapterOf = (day) => CHAPTERS.find((ch) => day >= ch.from && day <= ch.to) || null;
export const chapterDays = (ch) => SCHEDULE.filter((c) => c.day >= ch.from && c.day <= ch.to);
export const isPivot = (day) => CHAPTERS.some((ch) => ch.pivot === day);
const solvedIn = (state, day) => !!state?.progress?.[day]?.success;
export function chapterClosed(ch, state = ctx.state) { return chapterDays(ch).every((c) => solvedIn(state, c.day)); }

// Netteté des photos : chaque affaire résolue les précise.
// - pièce n°1 (l'inconnue) : sur toute l'enquête, tout à fait nette le 8 mars seulement
// - les autres : sur leur chapitre, nettes quand il est bouclé
const BLUR = 16;
const chapterLeft = (ch, state) => chapterDays(ch).filter((c) => !solvedIn(state, c.day)).length;
export function pieceBlur(slot, state = ctx.state, now = today()) {
  if (now >= OPENING_DAY) return 0;
  if (slot === 1) return Math.max(1.5, BLUR * (1 - SCHEDULE.filter((c) => solvedIn(state, c.day)).length / SCHEDULE.length));
  const ch = CHAPTERS.find((c) => c.piece?.slot === slot);
  const left = ch ? chapterLeft(ch, state) : 0;
  if (!left) return 0;
  // Floue au maximum à sa sortie (affaire maîtresse), puis un cran par affaire restante
  const days = chapterDays(ch), after = days.filter((c) => c.day > ch.pivot).length || days.length - 1;
  return BLUR * Math.min(1, left / after);
}
const pieceFilter = (blur) => (blur ? `blur(${blur}px) sepia(.35)` : "none");
function blurNote(slot, state) {
  if (!pieceBlur(slot, state)) return null;
  if (slot === 1) return "Elle se précise à chaque affaire résolue. Tout à fait nette le 8 mars.";
  const n = chapterLeft(CHAPTERS.find((c) => c.piece?.slot === slot), state);
  return `Encore ${n} affaire${n > 1 ? "s" : ""} de ce chapitre à résoudre pour une image nette.`;
}
// La partie telle qu'elle était avant ces affaires (pour animer la mise au point)
const without = (state, days) => ({ ...state, progress: Object.fromEntries(Object.entries(state.progress || {}).filter(([d]) => !days.includes(d))) });

// Les 3 questions du dossier
export function mysteries(state = ctx.state, now = today()) {
  const ch = (id) => CHAPTERS.find((c) => c.id === id);
  const done = (id) => { const c = ch(id); return c && solvedIn(state, c.pivot); };
  return [
    { q: "Qui a constitué ce dossier ?", a: "Le Commissaire. Mobile : l'amour.", ok: done("mobile") },
    { q: "Qui est l'inconnue du dossier 0803 ?", a: "Vous, Agent.", ok: done("portrait") },
    { q: "Pourquoi « ne pas ouvrir avant le 8 mars » ?", a: "Parce qu'il fallait un lundi : votre anniversaire dure toute la semaine.", ok: now >= OPENING_DAY },
  ];
}

// Photo d'une pièce (chargée à la demande)
const photoCache = new Map();
export function piecePhoto(slot) {
  if (!ctx.media?.pieces?.[slot]) return Promise.resolve(null);
  if (!photoCache.has(slot)) photoCache.set(slot, (backend.loadBlob?.("piece_" + slot) || Promise.resolve(null)).catch(() => null));
  return photoCache.get(slot);
}
export const clearPieceCache = (slot) => photoCache.delete(slot);

// Silhouette sépia quand la photo n'est pas (encore) fournie
const PLACEHOLDER = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400"><defs><radialGradient id="g" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#d8c09a"/><stop offset="1" stop-color="#7d6243"/></radialGradient></defs><rect width="300" height="400" fill="url(#g)"/><circle cx="150" cy="150" r="58" fill="#4a3826" opacity=".75"/><path d="M40 400c8-110 60-160 110-160s102 50 110 160z" fill="#4a3826" opacity=".75"/><text x="150" y="380" font-family="Courier New" font-size="22" text-anchor="middle" fill="#2b1d12" opacity=".6">?</text></svg>`)}`;

// ---------- Mise en page ----------
function layout(W, state, now, headMeasured = 0) {
  const chapters = CHAPTERS.filter((ch) => ch.from <= now);
  const nextCh = CHAPTERS.find((ch) => ch.from > now) || null;
  const pw = Math.round(W * 0.44), ph = Math.round(pw * 1.36);
  const cw = Math.round(W * 0.305), chh = Math.round(cw * 0.82);
  const gx = (W - 3 * cw) / 4, gy = 22;
  const headH = Math.max(Math.round(W * 0.62), headMeasured);
  const items = [];
  let y = headH + 30;
  const sections = [];
  for (const ch of chapters) {
    const top = y;
    const left = ch.n % 2 === 1;
    const days = chapterDays(ch);
    const pivot = days.find((c) => c.day === ch.pivot);
    const others = days.filter((c) => c !== pivot);
    const labelH = 46;
    const py = top + labelH + 14;
    const px = left ? 10 : W - pw - 10;
    if (pivot) items.push({ kind: "pivot", c: pivot, ch, x: px, y: py, w: pw, h: ph, rot: left ? -3 : 3 });
    // 2 fiches à côté de la pièce maîtresse, puis par rangées de 3
    const sideX = left ? px + pw + (W - px - pw - cw) / 2 : (px - cw) / 2;
    const slots = [];
    const sideRows = Math.max(1, Math.floor((ph + 10) / (chh + gy)));
    for (let i = 0; i < sideRows; i++) slots.push({ x: sideX, y: py + 8 + i * (chh + gy) });
    let ry = py + Math.max(ph, sideRows * (chh + gy)) + gy;
    for (let i = 0; slots.length < others.length; i++) {
      const col = i % 3;
      if (i && col === 0) ry += chh + gy;
      slots.push({ x: gx + col * (cw + gx), y: ry });
    }
    others.forEach((c, i) => {
      const r = hashStr(c.day);
      const s = slots[i];
      items.push({ kind: "card", c, ch, x: s.x + ((r % 13) - 6), y: s.y + (((r >> 4) % 11) - 5), w: cw, h: chh, rot: (((r >> 8) % 90) / 10) - 4.5 });
    });
    const bottom = Math.max(py + ph, ...items.filter((it) => it.ch === ch).map((it) => it.y + it.h)) + 34;
    sections.push({ ch, top, bottom, labelY: top, left });
    y = bottom + 18;
  }
  const height = y + (nextCh ? 140 : 40);
  return { items, sections, headH, height, nextCh, W };
}

// Point d'attache (punaise) d'un élément
const pinOf = (it) => ({ x: it.x + it.w / 2, y: it.y + 9 });

// Liens : fiche → pièce maîtresse du chapitre (sinon → fiche résolue précédente) ; pièces maîtresses entre elles ; 1re → couverture
function links(L, state) {
  const solved = (it) => solvedIn(state, it.c.day);
  const out = [];
  const pivots = L.items.filter((it) => it.kind === "pivot");
  for (const it of L.items) {
    if (!solved(it)) continue;
    if (it.kind === "card") {
      const pv = pivots.find((p) => p.ch === it.ch);
      if (pv && solved(pv)) out.push({ a: it, b: pv, key: it.c.day + ">" + pv.c.day });
      else {
        const prev = L.items.filter((o) => o.ch === it.ch && o.kind === "card" && o.c.day < it.c.day && solved(o)).pop();
        if (prev) out.push({ a: it, b: prev, key: it.c.day + ">" + prev.c.day, faint: true });
      }
    }
  }
  const sp = pivots.filter(solved);
  sp.forEach((p, i) => out.push({ a: p, b: i === 0 ? "head" : sp[i - 1], key: p.c.day + ">" + (i === 0 ? "head" : sp[i - 1].c.day), main: true }));
  return out;
}

function stringPath(p1, p2) {
  const dx = p2.x - p1.x, dy = p2.y - p1.y;
  const d = Math.hypot(dx, dy);
  const sag = Math.min(60, d * 0.14);
  const mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2 + sag;
  return `M${p1.x.toFixed(1)} ${p1.y.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
}

const pinEl = (kind = "red") => h("i", { class: "cb-pin " + kind });

function cardEl(it, state, now, onOpen) {
  const x = caseInfo(it.c, state, now);
  const solved = x.won;
  const style = { left: it.x + "px", top: it.y + "px", width: it.w + "px", height: it.h + "px", "--r": it.rot + "deg" };
  if (!solved) {
    const future = it.c.day > now;
    const el = h(future ? "div" : "a", { class: "cb-card ghost" + (future ? " sealed" : ""), style, href: future ? null : `#/affaire/${it.c.day}`, "data-day": it.c.day },
      h("div", { class: "cb-n" }, `N°${it.c.n} · ${frDateShort(it.c.day)}`),
      h("div", { class: "cb-q" }, future ? "scellé" : it.c.day === now ? "aujourd'hui" : "?"));
    if (!future) el.addEventListener("click", () => onOpen?.("nav"));
    return el;
  }
  const g = GAMES[it.c.game];
  const d = DAYS[it.c.day] || {};
  const el = h("div", { class: "cb-card" + (x.prog.attempts === 1 ? " first" : ""), style, "data-day": it.c.day },
    pinEl(it.c.level >= 3 ? "brass" : "red"),
    h("div", { class: "cb-n" }, icon(g.icon), `N°${it.c.n} · ${frDateShort(it.c.day)}`, it.c.theme ? h("span", { class: "cb-theme" }, THEME_MARK[it.c.theme] || "") : null),
    h("div", { class: "cb-t" }, caseTitle(it.c)),
    h("div", { class: "cb-note" }, d.note || "Affaire classée. Pièce versée au dossier."),
    x.prog.attempts === 1 ? h("i", { class: "cb-star", title: "Résolue au 1er essai" }, "★") : null);
  el.addEventListener("click", () => detail(it.c, state));
  return el;
}

function pivotEl(it, state, now, photoState = state) {
  const x = caseInfo(it.c, state, now);
  const slot = it.ch.piece?.slot ?? it.ch.n;
  const style = { left: it.x + "px", top: it.y + "px", width: it.w + "px", height: it.h + "px", "--r": it.rot + "deg" };
  if (!x.won) {
    const future = it.c.day > now;
    return h(future ? "div" : "a", { class: "cb-pivot ghost", style, href: future ? null : `#/affaire/${it.c.day}`, "data-day": it.c.day },
      h("div", { class: "cb-folder-back" }, h("div", { class: "cb-folder-tab" }, `PIÈCE N°${slot}`)),
      h("div", { class: "cb-q big" }, "?"),
      h("div", { class: "cb-folder" }, h("div", { class: "cb-label" }, "Pièce maîtresse"), h("div", { class: "cb-label-s" }, future ? `scellée jusqu'au ${frDate(it.c.day)}` : `Affaire n°${it.c.n} · ${frDateShort(it.c.day)}`)));
  }
  const img = h("img", { class: "cb-photo", alt: "", src: PLACEHOLDER, draggable: "false" });
  img.style.filter = pieceFilter(pieceBlur(slot, photoState, now));
  piecePhoto(slot).then((src) => { if (src) img.src = src; });
  const caption = it.ch.piece ? pieceCaption(it.ch.piece) : `Pièce n°${slot}`;
  const el = h("div", { class: "cb-pivot", style, "data-day": it.c.day },
    pinEl("brass"),
    h("div", { class: "cb-folder-back" }, h("div", { class: "cb-folder-tab" }, `PIÈCE N°${slot}`)),
    h("div", { class: "cb-pocket" }, h("div", { class: "cb-polaroid" }, h("div", { class: "cb-photo-wrap" }, img), h("div", { class: "cb-caption" }, caption))),
    h("div", { class: "cb-folder" }, h("div", { class: "cb-label" }, it.ch.piece?.label || `Pièce n°${slot}`), h("div", { class: "cb-label-s" }, `Affaire n°${it.c.n} · ${frDateShort(it.c.day)}`)));
  el.addEventListener("click", () => detail(it.c, state, slot));
  return el;
}

async function detail(c, state, slot = null) {
  const x = caseInfo(c, state);
  const g = GAMES[c.game];
  const d = DAYS[c.day] || {};
  const ch = chapterOf(c.day);
  let photo = null;
  if (slot != null) {
    photo = h("img", { class: "cb-detail-photo", src: PLACEHOLDER, alt: "" });
    photo.style.filter = pieceFilter(pieceBlur(slot, state) * 1.4); // affichée plus grande qu'au tableau
    piecePhoto(slot).then((s) => s && (photo.src = s));
  }
  const go = await modal({
    title: caseTitle(c),
    text: `Affaire n°${c.n} · ${frDate(c.day, true)} · ${g.name}`,
    body: h("div", {},
      photo ? h("div", { class: "cb-detail-frame" }, photo) : null,
      slot != null && blurNote(slot, state) ? h("p", { class: "small muted", style: { margin: "6px 0 0" } }, blurNote(slot, state)) : null,
      slot != null && pieceReveal(ch?.piece) ? h("p", { class: "hand", style: { fontSize: "20px", margin: "6px 0" } }, pieceReveal(ch.piece)) : null,
      h("div", { class: "cb-detail-note" }, d.note || "Affaire classée."),
      h("div", { class: "small muted mt" }, x.won ? `Résolue${x.prog.attempts === 1 ? " au 1er essai" : ` en ${x.prog.attempts} essais`} · prime ${stars(x.prog.gain || 0)}${x.prog.late ? " · en retard" : ""}` : "")),
    actions: [{ label: "Fermer", value: false, kind: "ghost" }, { label: "Rouvrir le dossier", value: true, kind: "ink" }],
  });
  if (go) { document.querySelectorAll(".cb-overlay").forEach((o) => o.remove()); location.hash = `#/affaire/${c.day}`; }
}

// ---------- Construction ----------
export function buildBoard({ width, state = ctx.state, now = today(), hide = [], photoState = state, onNav } = {}) { // photoState : état d'avant l'animation, les photos se précisent pendant
  const W = Math.max(300, Math.round(width));
  // Couverture du dossier + les 3 questions
  const head = h("div", { class: "cb-head", style: {} },
    pinEl("brass"),
    h("div", { class: "cb-head-stamp" }, "CONFIDENTIEL"),
    h("div", { class: "cb-head-t" }, DOSSIER.title || "Dossier 0803"),
    h("div", { class: "cb-head-s" }, DOSSIER.label || "Ne pas ouvrir avant le 8 mars"),
    DOSSIER.prologue ? h("div", { class: "cb-head-p" }, DOSSIER.prologue) : null,
    h("ul", { class: "cb-myst" }, mysteries(state, now).map((m) => h("li", { class: m.ok ? "ok" : "" }, h("span", { class: "q" }, m.q), h("span", { class: "a" }, m.ok ? m.a : "— ?")))));
  // Hauteur réelle du texte (sinon le prologue et les questions sont coupés sur les petits écrans)
  const probe = h("div", { style: { position: "absolute", left: "-9999px", top: "0", visibility: "hidden", width: Math.round(W * 0.88) + "px" } }, head);
  head.style.position = "relative"; head.style.left = head.style.right = "auto";
  document.body.append(probe);
  const measured = Math.ceil(head.getBoundingClientRect().height) + 14;
  probe.remove();
  head.style.position = head.style.left = head.style.right = "";
  const L = layout(W, state, now, measured);
  head.style.minHeight = L.headH + "px";

  const board = h("div", { class: "cb-board", style: { height: L.height + "px", width: W + "px" } });
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("class", "cb-strings");
  svg.setAttribute("width", W); svg.setAttribute("height", L.height);
  svg.setAttribute("viewBox", `0 0 ${W} ${L.height}`);

  board.append(svg, head);
  const headPin = { x: W / 2, y: 8 + L.headH - 4 }; // bas du dossier : le fil ne barre pas le texte

  // Étiquettes de chapitres
  for (const s of L.sections) {
    const closed = chapterClosed(s.ch, state);
    board.append(h("div", { class: "cb-chap" + (closed ? " closed" : ""), style: { top: s.labelY + "px", [s.left ? "left" : "right"]: "8px" }, "data-ch": s.ch.n },
      h("span", { class: "cb-chap-n" }, `Chapitre ${s.ch.n}`), h("span", { class: "cb-chap-t" }, s.ch.title),
      closed ? h("span", { class: "cb-chap-stamp" }, "Clos") : null));
  }
  if (L.nextCh) {
    board.append(h("div", { class: "cb-next", style: { top: L.height - 120 + "px" } },
      icon("enveloppe"), h("div", {}, h("b", {}, `Chapitre ${L.nextCh.n}`), h("div", { class: "small" }, `Sous pli scellé jusqu'au ${frDate(L.nextCh.from)}`))));
  }

  const els = new Map();
  for (const it of L.items) {
    const el = it.kind === "pivot" ? pivotEl(it, state, now, photoState) : cardEl(it, state, now, onNav);
    if (hide.includes(it.c.day)) el.classList.add("cb-hidden");
    els.set(it.c.day, el);
    board.append(el);
  }

  // Fils
  const strings = new Map();
  for (const ln of links(L, state)) {
    const p1 = pinOf(ln.a), p2 = ln.b === "head" ? headPin : pinOf(ln.b);
    const d = stringPath(p1, p2);
    const g = document.createElementNS(svgNS, "g");
    g.setAttribute("class", "cb-str" + (ln.main ? " main" : "") + (ln.faint ? " faint" : ""));
    for (const cls of ["sh", "s", "hl"]) {
      const p = document.createElementNS(svgNS, "path");
      p.setAttribute("d", d); p.setAttribute("class", cls); g.append(p);
    }
    const day = ln.a.c.day, other = ln.b === "head" ? null : ln.b.c.day;
    if (hide.includes(day) || (other && hide.includes(other))) g.classList.add("cb-hidden");
    g.dataset.a = day; if (other) g.dataset.b = other;
    svg.append(g);
    strings.set(ln.key, g);
  }
  return { el: board, L, els, svg, strings };
}

// Affaires résolues pas encore épinglées (animation à jouer)
export function unpinned(state = ctx.state, now = today()) {
  if (ctx.role === "admin" && !ctx.agent) return [];
  return SCHEDULE.filter((c) => c.day <= now && solvedIn(state, c.day) && !isPinned(c.day) && chapterOf(c.day)).map((c) => c.day);
}

// ======================================================
//  Overlay plein écran (ouvert après une victoire, ou depuis le carnet)
// ======================================================
export function openBoard({ animate = [], title = "Tableau de l'enquête", onClose } = {}) {
  return new Promise((resolve) => {
    const close = () => {
      ov.classList.add("out");
      setTimeout(() => ov.remove(), 320);
      onClose?.(); resolve();
    };
    const skip = h("button", { class: "btn small dark cb-skip" }, "Passer l'animation");
    const shut = h("button", { class: "icon-btn cb-close", title: "Fermer" }, icon("croix"));
    const scroller = h("div", { class: "cb-scroll" });
    const foot = h("div", { class: "cb-foot" });
    const ov = h("div", { class: "cb-overlay" },
      h("div", { class: "cb-top" }, h("div", { class: "cb-title" }, icon("empreinte", "", true), title), shut),
      scroller, foot);
    document.body.append(ov);
    shut.onclick = close;
    const width = Math.min(scroller.clientWidth, 560) - 24;
    const days = animate.filter((d) => byDay[d] && chapterOf(d)).sort();
    const B = buildBoard({ width, hide: days, photoState: without(ctx.state, days), onNav: () => close() });
    const wrap = h("div", { class: "cb-wrap" }, B.el);
    scroller.append(wrap);
    if (!days.length) {
      // Ouvrir sur la dernière pièce épinglée
      const last = [...B.els.values()].filter((e) => !e.classList.contains("ghost")).pop();
      if (last) requestAnimationFrame(() => (scroller.scrollTop = Math.max(0, parseFloat(last.style.top) - scroller.clientHeight / 3)));
      return;
    }
    shut.style.visibility = "hidden";
    foot.append(skip);
    let skipping = false;
    skip.onclick = () => { skipping = true; ov.classList.add("skipping"); };
    (async () => {
      for (const [i, day] of days.entries()) await pinOne(B, day, scroller, () => skipping, without(ctx.state, days.slice(i + 1)));
      for (const ch of CHAPTERS) focusPhoto(B, ch, ctx.state);
      markPinned(days);
      skip.remove();
      shut.style.visibility = "";
      const back = h("button", { class: "btn block" }, icon("dossier"), "Retour au bureau");
      back.onclick = close;
      foot.append(back);
      back.animate([{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }], { duration: 400, easing: "ease-out" });
    })();
  });
}

// Règle la netteté de la photo d'un chapitre sur le tableau ; vrai si elle a changé
function focusPhoto(B, ch, state) {
  const img = B.els.get(ch.pivot)?.querySelector(".cb-photo");
  if (!img || !ch.piece) return false;
  const f = pieceFilter(pieceBlur(ch.piece.slot, state)), was = img.style.filter;
  img.style.filter = f;
  return was !== img.style.filter;
}

async function pinOne(B, day, scroller, skipping, state) {
  const el = B.els.get(day);
  if (!el) return;
  if (day === chapterOf(day)?.pivot) focusPhoto(B, chapterOf(day), state);
  const wait = (ms) => (skipping() ? Promise.resolve() : sleep(ms));
  const top = parseFloat(el.style.top), left = parseFloat(el.style.left);
  const target = Math.max(0, top - scroller.clientHeight * 0.38);
  scroller.scrollTo({ top: target, behavior: skipping() ? "auto" : "smooth" });
  await wait(650);
  const pivot = el.classList.contains("cb-pivot");
  // La fiche arrive en grand au centre, puis vient se poser
  el.classList.remove("cb-hidden");
  if (!skipping()) {
    const sr = scroller.getBoundingClientRect(), er = el.getBoundingClientRect();
    const cx = sr.left + sr.width / 2 - (er.left + er.width / 2), cy = sr.top + sr.height * 0.42 - (er.top + er.height / 2);
    const big = Math.min(1.9, (sr.width * 0.8) / er.width);
    const r = getComputedStyle(el).getPropertyValue("--r") || "0deg";
    el.classList.add("cb-flying");
    sfx.paper();
    await el.animate([
      { transform: `translate(${cx}px, ${cy + 40}px) scale(${big * 0.85}) rotate(-10deg)`, opacity: 0, boxShadow: "0 40px 60px rgba(0,0,0,.5)" },
      { transform: `translate(${cx}px, ${cy}px) scale(${big}) rotate(-4deg)`, opacity: 1, boxShadow: "0 40px 60px rgba(0,0,0,.5)", offset: 0.25 },
      { transform: `translate(${cx}px, ${cy}px) scale(${big}) rotate(-3deg)`, opacity: 1, boxShadow: "0 40px 60px rgba(0,0,0,.5)", offset: 0.62 },
      { transform: `rotate(${r})`, opacity: 1, boxShadow: "0 3px 6px rgba(0,0,0,.35)" },
    ], { duration: pivot ? 2600 : 2200, easing: "cubic-bezier(.3,.1,.25,1)" }).finished.catch(() => {});
    el.classList.remove("cb-flying");
    const pin = el.querySelector(".cb-pin");
    pin?.animate([{ transform: "translate(-50%, -40px) scale(2.2)", opacity: 0 }, { transform: "translate(-50%, 0) scale(.85)", opacity: 1, offset: 0.7 }, { transform: "translate(-50%, 0) scale(1)" }], { duration: 380, easing: "ease-in" });
    await sleep(300);
    sfx.stamp();
    el.animate([{ transform: `rotate(${r}) scale(1.03)` }, { transform: `rotate(${r})` }], { duration: 220 });
  }
  // Polaroid qui sort du dossier
  if (pivot && !skipping()) {
    const pol = el.querySelector(".cb-polaroid");
    const cap = el.querySelector(".cb-caption");
    pol?.animate([{ transform: "translateY(105%) rotate(0deg)" }, { transform: "translateY(105%) rotate(0deg)", offset: 0.15 }, { transform: "translateY(-6%) rotate(-1deg)", offset: 0.8 }, { transform: "none" }], { duration: 2000, easing: "cubic-bezier(.2,.7,.2,1)" });
    sfx.paper();
    await sleep(1500);
    const flash = h("div", { class: "cb-flash" });
    document.body.append(flash);
    flash.animate([{ opacity: 0.9 }, { opacity: 0 }], { duration: 600 }).finished.then(() => flash.remove());
    sfx.click();
    cap?.animate([{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], { duration: 1400, easing: "linear" });
    await sleep(1500);
    const ch = chapterOf(day);
    if (pieceReveal(ch?.piece)) await revealNote(scroller, pieceReveal(ch.piece), skipping);
  }
  // Les fils se tendent vers les affaires liées
  const strs = [...B.svg.querySelectorAll(`g.cb-str.cb-hidden`)].filter((g) => g.dataset.a === day || g.dataset.b === day)
    .filter((g) => { const o = g.dataset.a === day ? g.dataset.b : g.dataset.a; return !o || !B.els.get(o)?.classList.contains("cb-hidden"); });
  for (const g of strs) {
    g.classList.remove("cb-hidden");
    if (skipping()) continue;
    const paths = [...g.querySelectorAll("path")];
    const len = paths[0].getTotalLength();
    const reverse = g.dataset.a !== day;
    paths.forEach((p) => {
      p.style.strokeDasharray = `${len} ${len}`;
      p.animate([{ strokeDashoffset: reverse ? -len : len }, { strokeDashoffset: 0 }], { duration: Math.min(1300, 500 + len * 1.4), easing: "cubic-bezier(.4,0,.2,1)" })
        .finished.then(() => (p.style.strokeDasharray = "")).catch(() => {});
    });
    sfx.tick();
    await sleep(Math.min(700, 280 + len * 0.6));
  }
  await wait(strs.length ? 600 : 300);
  // La photo du chapitre se précise
  const ch = chapterOf(day);
  const photoEl = ch && ch.pivot !== day ? B.els.get(ch.pivot) : null;
  if (photoEl && !photoEl.matches(".ghost, .cb-hidden") && ch.piece?.slot !== 1) {
    if (skipping()) focusPhoto(B, ch, state);
    else {
      scroller.scrollTo({ top: Math.max(0, parseFloat(photoEl.style.top) - scroller.clientHeight * 0.25), behavior: "smooth" });
      await sleep(650);
      if (focusPhoto(B, ch, state)) {
        sfx.click();
        photoEl.animate([{ scale: "1" }, { scale: "1.12", offset: 0.35 }, { scale: "1.12", offset: 0.75 }, { scale: "1" }], { duration: 2000, easing: "ease-in-out" });
        await sleep(2100);
      }
    }
  }
  if (ch?.piece?.slot !== 1) focusPhoto(B, CHAPTERS[0], state);
  // Chapitre clos ?
  if (ch && chapterClosed(ch) && !skipping()) {
    const lab = B.el.querySelector(`.cb-chap[data-ch="${ch.n}"] .cb-chap-stamp`);
    if (lab) {
      scroller.scrollTo({ top: Math.max(0, parseFloat(lab.parentElement.style.top) - 80), behavior: "smooth" });
      await sleep(600);
      lab.animate([{ transform: "scale(3) rotate(-14deg)", opacity: 0 }, { transform: "scale(.9) rotate(-8deg)", opacity: 1, offset: 0.7 }, { transform: "rotate(-8deg)", opacity: 1 }], { duration: 450, easing: "ease-in" });
      sfx.stamp();
      await sleep(700);
      if (ch.outro) await revealNote(scroller, ch.outro, skipping);
    }
  }
}

async function revealNote(scroller, text, skipping) {
  const note = h("div", { class: "cb-reveal hand" }, text);
  scroller.parentElement.append(note);
  note.animate([{ opacity: 0, transform: "translate(-50%, 20px) rotate(-2deg)" }, { opacity: 1, transform: "translate(-50%, 0) rotate(-1deg)" }], { duration: 500, fill: "forwards", easing: "ease-out" });
  const ms = skipping() ? 0 : Math.min(6000, 1800 + text.length * 45);
  await new Promise((r) => { const t = setTimeout(r, ms); note.onclick = () => { clearTimeout(t); r(); }; });
  note.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: "forwards" }).finished.then(() => note.remove());
  await sleep(skipping() ? 0 : 300);
}
