// ======================================================
//  6 mars : dossier 0603 (pli surprise → indice → boîte trouvée → pièce n°0)
//  8 → 14 mars : les sept scellés, un cadeau par jour
// ======================================================
import { h, today, frDate } from "./util.js";
import { icon } from "./icons.js";
import { sfx } from "./sfx.js";
import { confetti, toast } from "./fx.js";
import { ctx } from "./logic.js";
import { BIRTHDAY, SEALS } from "./content/story.js";
import { PLAYER_NAME } from "./content/perso.js";
import { deskLetter, openLetter, seal } from "./letters.js";
import { piecePhoto, pieceCaption, pieceReveal } from "./board.js";
import { letterRead, markFound, found0603, breakSeal, sealBroken } from "./agent.js";

// preview : galerie admin, rien n'est enregistré ; en miroir (partie vue par l'admin), lecture seule
export function birthdayCard({ preview = false } = {}) {
  const L = BIRTHDAY.letter, P = BIRTHDAY.piece;
  const paper = h("div", { class: "paper center" });
  const box = h("div", { class: "folder", "data-tab": "DOSSIER 0603" }, paper);
  let read = !preview && letterRead(L.id), found = !preview && found0603();

  const render = (fresh = false) => {
    if (!read) {
      const desk = preview ? h("button", { class: "btn block dark mt" }, icon("enveloppe"), "Ouvrir le pli (aperçu)")
        : deskLetter(L, { note: ctx.mirror ? "Pas encore ouvert par elle" : "Remis par porteur spécial", onRead: () => { read = true; render(); } });
      if (preview) desk.onclick = () => openLetter(L, { demo: true }).then(() => { read = true; render(); });
      return paper.replaceChildren(
        h("div", { class: "stamp slam" }, "Urgent"),
        h("p", { style: { fontFamily: "var(--f-type)", lineHeight: 1.6, margin: "14px 0" } }, "Un porteur attend devant votre bureau. Ce pli n'était pas prévu au programme."),
        desk);
    }
    const again = h("button", { class: "link-btn mt", style: { color: "var(--ink-soft)" } }, icon("enveloppe"), "Relire le pli");
    again.onclick = () => openLetter(L, { preview: true });
    if (!found) {
      const btn = h("button", { class: "btn block mt" }, icon("loupe"), "J'ai trouvé le dossier 0603");
      btn.onclick = () => {
        if (ctx.mirror) return toast("Lecture seule : c'est à elle de le trouver");
        found = true;
        if (!preview) markFound();
        sfx.win(); confetti(160);
        render(true);
      };
      return paper.replaceChildren(
        h("div", { class: "brief-k" }, "Affaire en cours · dossier 0603"),
        h("div", { class: "bd-hint" }, h("div", { class: "small muted" }, "Indice joint au pli"), h("div", { class: "hand" }, ctx.persoRaw?.dossier?.hide?.trim() || BIRTHDAY.noHint)),
        h("p", { class: "small muted" }, "À ne toucher qu'une fois la boîte entre vos mains."),
        btn, again);
    }
    const parts = [
      h("div", { class: "stamp" + (fresh ? " slam" : "") }, "Retrouvé"),
      h("div", { class: "hand", style: { fontSize: "32px", margin: "14px 0 6px" } }, `Joyeux anniversaire, ${PLAYER_NAME} !`),
    ];
    if (ctx.media?.pieces?.[P.slot]) {
      const img = h("img", { alt: "" });
      piecePhoto(P.slot).then((s) => s && (img.src = s));
      parts.push(h("div", { class: "piece0 mt" }, h("div", { class: "brief-k" }, "Dossier 0603 · pièce n°0"),
        h("div", { class: "piece0-row" }, h("div", { class: "piece0-pol" }, img, h("div", { class: "cb-caption" }, pieceCaption(P))), h("p", { class: "hand piece0-rev" }, pieceReveal(P)))));
    }
    paper.replaceChildren(...parts, again);
  };
  render();
  return box;
}

const DAYS7 = Object.keys(SEALS);
const WD = ["L", "M", "M", "J", "V", "S", "D"];
export function weekCard({ preview = false } = {}) {
  const now = preview ? DAYS7[DAYS7.length - 1] : today();
  const local = new Set();
  const isOpen = (d) => (preview ? local.has(d) : sealBroken(d));
  const paper = h("div", { class: "paper center" });
  const text = (d) => ctx.persoRaw?.dossier?.seals?.[d]?.trim() || SEALS[d];

  const render = (fresh = null) => {
    const grid = h("div", { class: "wk-grid" }, DAYS7.map((d, i) => {
      const open = isOpen(d), locked = d > now;
      const b = h("button", { class: "wk-day " + (open ? "open" : locked ? "locked" : "ready"), disabled: open || locked, "aria-label": `Scellé n°${i + 1}, ${frDate(d, true)} : ${open ? "rompu" : locked ? "sous scellé" : "à rompre"}` },
        seal(String(i + 1)), h("span", {}, `${WD[i]} ${+d.slice(8)}`));
      b.onclick = () => {
        if (ctx.mirror) return toast("Lecture seule : c'est à elle de le rompre");
        if (preview) local.add(d); else breakSeal(d);
        sfx.stamp(); confetti(60);
        render(d);
      };
      return b;
    }));
    const done = DAYS7.filter(isOpen), ready = DAYS7.some((d) => d <= now && !isOpen(d));
    paper.replaceChildren(
      h("div", { class: "brief-k" }, "Versement de la cagnotte"),
      h("h3", { class: "h-type", style: { margin: "4px 0 0" } }, "Sept jours, sept scellés"),
      grid,
      h("p", { class: "small muted" }, ready ? "Touchez le scellé du jour pour le rompre." : done.length < DAYS7.length ? "Prochain scellé demain matin." : "Tous les scellés sont levés."),
      ...done.reverse().map((d) => h("div", { class: "wk-note" + (d === fresh ? " new" : "") }, h("div", { class: "brief-k" }, `Scellé n°${DAYS7.indexOf(d) + 1} · ${frDate(d, true)}`), h("p", {}, text(d)))));
  };
  render();
  return h("div", { class: "folder", "data-tab": "SEMAINE D'ANNIVERSAIRE" }, paper);
}
