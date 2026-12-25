// ======================================================
//  Plis du Commissaire : enveloppe cachetée livrée sur le bureau, puis lettre
//  (tapée à la machine jusqu'aux aveux, manuscrite ensuite)
// ======================================================
import { h, frDate, today, sleep } from "./util.js";
import { icon } from "./icons.js";
import { sfx } from "./sfx.js";
import { ctx } from "./logic.js";
import { CHAPTERS, BIRTHDAY, FINALE } from "./content/story.js";
import { PLAYER_NAME, SENDER_NAME } from "./content/perso.js";
import { letterRead, markLetterRead } from "./agent.js";

export const LETTERS = [...CHAPTERS.map((c) => c.letter), BIRTHDAY.letter, FINALE.letter].filter(Boolean);
export const letterFor = (day) => LETTERS.find((l) => l.day === day) || null;
export const letterTitle = (l) => `Pli n°${l.n} — ${l.title}`;
export const letterText = (l) => ctx.persoRaw?.dossier?.letters?.[l.id] || l.text;
// Plis livrés et pas encore ouverts, du plus ancien au plus récent (le dernier est remis pendant l'audience du 8 mars)
export const pendingLetters = (now = today()) => LETTERS.filter((l) => l.day <= now && l.day !== FINALE.day && !letterRead(l.id));

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// ~~mot~~ = barré ; [texte] = caviardé (un emplacement oublié ne s'affiche donc jamais en clair)
function inline(text) {
  return text.split(/(~~[^~]+~~|\[[^\]]*\])/).filter(Boolean).map((p) =>
    p.startsWith("~~") ? h("s", {}, p.slice(2, -2))
      : p.startsWith("[") && p.endsWith("]") ? h("i", { class: "pl-redact", "aria-label": "passage caviardé" }, "\u2007".repeat(Math.min(22, Math.max(8, p.length - 2))))
        : p);
}

export function letterSheet(l, text = letterText(l)) {
  const paras = String(text).replace(/\r/g, "").split(/\n{2,}/).map((s) => s.trim()).filter(Boolean);
  const date = `${frDate(l.day)} ${l.day.slice(0, 4)}`;
  return h("article", { class: "pl-sheet" + (l.hand ? " hand-written" : "") },
    l.hand
      ? h("header", { class: "pl-hh" }, `Le ${date}`)
      : h("header", { class: "pl-head" },
        h("div", {}, h("b", {}, "Brigade spéciale"), h("span", {}, "Cabinet du Commissaire")),
        h("div", { class: "pl-ref" }, h("span", {}, `Pli n°${l.n} · Dossier 0803`), h("span", {}, `Le ${date}`))),
    l.hand ? null : h("div", { class: "pl-obj" }, h("u", {}, "Objet"), ` : ${l.title}`),
    h("div", { class: "pl-body" }, paras.map((p) => h("p", {}, inline(p)))),
    h("footer", { class: "pl-sign" }, SENDER_NAME),
    l.hand ? null : h("div", { class: "stamp pl-stamp" }, "Confidentiel"));
}

export const seal = (txt = "0803") => h("span", { class: "pl-seal", "aria-hidden": "true" }, h("i"), h("i"), h("b", {}, txt));

function envelope(l) {
  return h("div", { class: "pl-env" },
    h("div", { class: "pl-back" }), h("div", { class: "pl-peek" }), h("div", { class: "pl-pocket" }),
    h("div", { class: "pl-to" }, h("span", {}, `Pli n°${l.n}`), h("b", {}, `À l'attention de ${PLAYER_NAME}`)),
    h("div", { class: "pl-flap" }), seal(l.seal));
}

/** Ouvre un pli en plein écran ; se résout à la fermeture. preview = aperçu admin (lettre seule), demo = animation complète ; dans les deux cas rien n'est enregistré. */
export function openLetter(l, { preview = false, demo = false, text } = {}) {
  return new Promise((resolve) => {
    document.querySelector(".pl-ov")?.remove();
    const sealed = demo || (!letterRead(l.id) && !preview);
    const prevFocus = document.activeElement;
    const stage = h("div", { class: "pl-stage" });
    const ov = h("div", { class: "pl-ov", role: "dialog", "aria-modal": "true", "aria-label": letterTitle(l) }, stage);
    let closed = false;
    const close = () => {
      if (closed) return; closed = true;
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("hashchange", close);
      sfx.paper();
      ov.classList.add("out");
      setTimeout(() => { ov.remove(); if (prevFocus?.isConnected) prevFocus.focus?.({ preventScroll: true }); resolve(); }, 260);
    };
    const onKey = (e) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);
    window.addEventListener("hashchange", close);

    const showSheet = () => {
      if (closed) return;
      const done = h("button", { class: "btn block dark" }, icon("dossier"), preview || demo ? "Fermer l'aperçu" : "Classer le pli");
      done.onclick = close;
      const sheet = letterSheet(l, text);
      sheet.querySelectorAll(".pl-body p, .pl-sign").forEach((p, i) => (p.style.animationDelay = `${0.25 + i * 0.13}s`));
      stage.replaceChildren(sheet, done);
      stage.classList.add("reading");
      ov.scrollTop = 0;
      done.focus({ preventScroll: true });
    };

    document.body.append(ov);
    if (!sealed) { sfx.paper(); return showSheet(); }
    const env = envelope(l);
    const btn = h("button", { class: "pl-break", "aria-label": "Rompre le cachet" }, env);
    const shut = h("button", { class: "link-btn pl-later" }, "Plus tard");
    shut.onclick = close;
    stage.append(btn, h("div", { class: "pl-hint" }, "Touchez le cachet pour le rompre"), shut);
    btn.focus({ preventScroll: true });
    btn.onclick = async () => {
      btn.disabled = true; shut.remove();
      if (!demo) markLetterRead(l.id);
      sfx.stamp();
      if (calm()) return showSheet();
      env.classList.add("broken");
      stage.querySelector(".pl-hint")?.classList.add("gone");
      await sleep(520); if (closed) return;
      sfx.paper(); env.classList.add("open");
      await sleep(620); if (closed) return;
      sfx.paper(); env.classList.add("pull");
      await sleep(620);
      showSheet();
    };
  });
}

/** Enveloppe posée sur le bureau (accueil, briefing, audience) */
export function deskLetter(l, { note = "Un pli vient d'arriver", onRead } = {}) {
  const b = h("button", { class: "pl-desk", "aria-label": `${note} : ${letterTitle(l)}. Ouvrir.` },
    h("span", { class: "pl-desk-txt" }, h("span", { class: "pl-desk-k" }, note), h("b", {}, `À l'attention de ${PLAYER_NAME}`), h("span", { class: "pl-desk-n" }, `Pli n°${l.n} · par porteur`)),
    seal(l.seal));
  b.onclick = async () => { const was = letterRead(l.id); await openLetter(l, { demo: ctx.mirror }); if (!was && letterRead(l.id)) onRead?.(b); };
  return b;
}
