// Admin · Dossier 0803 : plis du Commissaire, pièces (photos), notes hebdo, dernière page + télégrammes
import { h, frDate, frDateShort, today } from "../util.js";
import { icon } from "../icons.js";
import { toast, confirmBox } from "../fx.js";
import { ctx, SCHEDULE } from "../logic.js";
import { backend } from "../backend.js";
import { CHAPTERS, BIRTHDAY, FINALE, SEALS, WEEKLY } from "../content/story.js";
import { topbar } from "./common.js";
import { letterText, letterTitle, openLetter } from "../letters.js";
import { fold } from "./admin-ui.js";
import { clearPieceCache, piecePhoto, pieceCaption, pieceReveal } from "../board.js";
import { caseTitle } from "../games/index.js";

const admin = new Proxy({}, { get: (_, k) => backend.admin[k] });
const D = () => (ctx.persoRaw ||= {});
async function saveDossier(patch) {
  const d = D();
  d.dossier = { ...(d.dossier || {}), ...patch };
  await admin.saveContent(d);
}

// Photo en portrait 3:4, JPEG compressé.
// whole = true : image entière, sans recadrage (captures d'écran), bords remplis avec la couleur des bords
async function portraitJpeg(file, w = 900, q = 0.8, whole = false) {
  const url = URL.createObjectURL(file);
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
  const H = Math.round(w * 4 / 3);
  const sr = img.naturalWidth / img.naturalHeight, tr = 3 / 4;
  let sw = img.naturalWidth, sh = img.naturalHeight, sx = 0, sy = 0;
  if (sr > tr) { sw = sh * tr; sx = (img.naturalWidth - sw) / 2; } else { sh = sw / tr; sy = (img.naturalHeight - sh) / 2; }
  const cv = document.createElement("canvas"); cv.width = w; cv.height = H;
  const g = cv.getContext("2d");
  if (whole) {
    const k = Math.min(w / img.naturalWidth, H / img.naturalHeight);
    const dw = img.naturalWidth * k, dh = img.naturalHeight * k;
    g.drawImage(img, (w - dw) / 2, (H - dh) / 2, dw, dh);
    // couleur moyenne des 4 coins de l'image posée
    const px = [[(w - dw) / 2 + 2, (H - dh) / 2 + 2], [(w + dw) / 2 - 3, (H - dh) / 2 + 2], [(w - dw) / 2 + 2, (H + dh) / 2 - 3], [(w + dw) / 2 - 3, (H + dh) / 2 - 3]]
      .map(([x, y]) => g.getImageData(Math.round(x), Math.round(y), 1, 1).data);
    const avg = [0, 1, 2].map((i) => Math.round(px.reduce((t, d) => t + d[i], 0) / 4));
    g.fillStyle = `rgb(${avg.join(",")})`; g.fillRect(0, 0, w, H);
    g.drawImage(img, (w - dw) / 2, (H - dh) / 2, dw, dh);
  } else g.drawImage(img, sx, sy, sw, sh, 0, 0, w, H);
  URL.revokeObjectURL(url);
  return cv.toDataURL("image/jpeg", q);
}

export function renderDossierAdmin(root) {
  root.append(topbar({ back: "#/admin", title: "Dossier 0803" }));
  const now = today();
  const body = h("div", { class: "ad-body" });
  root.append(body);
  body.append(h("p", { class: "ad-note" }, "Un pli s'ouvre avant l'affaire du jour. Une photo sort floue avec la pièce maîtresse du chapitre, puis se précise à chaque affaire résolue. La n°1 reste floue jusqu'au 8 mars."));
  for (const ch of CHAPTERS) body.append(fold("ch" + ch.n, `${ch.n}. ${ch.title}`, state(ch, now), () => [letterEditor(ch.letter), pieceEditor(ch.piece, ch)]));
  body.append(
    fold("anniv", "6 mars · anniversaire (dossier 0603)", D().dossier?.hide?.trim() ? state(BIRTHDAY, now) : { tone: "ko", text: "cachette à choisir" }, () => [hideEditor(), letterEditor(BIRTHDAY.letter), pieceEditor(BIRTHDAY.piece, { pivot: BIRTHDAY.day })]),
    fold("finale", "8 mars · ouverture du coffre", state(FINALE, now), () => [letterEditor(FINALE.letter), lastPageEditor()]),
    fold("scelles", "8 → 14 mars · les sept scellés", "un cadeau par jour", () => notesBlock("seals", SEALS, "Le texte qu'elle lit en rompant le scellé du jour. Vide = texte par défaut.", (d) => frDate(d, true), 3)),
    fold("hebdo", "Rapports hebdomadaires", "notes", () => notesBlock("weekly", WEEKLY, "Une note manuscrite par rapport (disponible le dimanche à 18 h). Vide = note par défaut.", (d) => `Semaine se terminant le ${frDate(d, true)}`)));
}

function state(ch, now) {
  if (ch.piece && !ctx.media?.pieces?.[ch.piece.slot]) return { tone: "ko", text: "photo manquante" };
  return ch.letter.day <= now ? { tone: "ok", text: "livré" } : frDateShort(ch.letter.day);
}

// Lettre : texte modifiable, aperçu tel qu'elle le verra
function letterEditor(l) {
  const ta = h("textarea", { class: "field", rows: 12, "aria-label": letterTitle(l), style: { fontSize: "16px", lineHeight: 1.45, resize: "vertical" } });
  ta.value = letterText(l);
  const info = h("span", { class: "small muted" });
  const reset = h("button", { class: "link-btn" }, "Texte d'origine");
  const see = h("button", { class: "btn small ink" }, icon("oeil"), "Aperçu");
  const upd = () => {
    const custom = ta.value.trim() && ta.value.trim() !== l.text;
    reset.hidden = !custom;
    info.textContent = /\[[^\]]*\]/.test(ta.value) ? "Les [crochets] s'afficheront en noir, caviardés." : "";
  };
  const save = async () => {
    const v = ta.value.trim(), all = { ...(D().dossier?.letters || {}) };
    if (!v || v === l.text) delete all[l.id]; else all[l.id] = v;
    if (!v) ta.value = l.text;
    upd();
    try { await saveDossier({ letters: all }); toast(`Pli n°${l.n} enregistré`); } catch (e) { toast("Erreur : " + (e.code || e.message)); }
  };
  ta.addEventListener("input", upd);
  ta.addEventListener("change", save);
  reset.onclick = () => { ta.value = l.text; save(); };
  see.onclick = () => openLetter(l, { preview: true, text: ta.value.trim() || l.text });
  upd();
  return h("div", { class: "dos-sec" },
    h("div", { class: "dos-k" }, `${letterTitle(l)} · ${frDate(l.day)}`),
    l.ideas.length ? h("details", { class: "small dos-hint" }, h("summary", {}, "À personnaliser si tu veux"), h("ul", {}, l.ideas.map((x) => h("li", {}, x)))) : null,
    ta, info,
    h("div", { class: "row mt", style: { alignItems: "center" } }, see, reset),
    h("p", { class: "small muted" }, "Enregistré dès que tu quittes le champ. Ligne vide = nouveau paragraphe, ~~mot~~ = mot barré."));
}

function pieceEditor(piece, ch) {
  const slot = piece.slot;
  const has = !!ctx.media?.pieces?.[slot];
  const prev = h("img", { class: "dos-photo", alt: "" });
  if (has) piecePhoto(slot).then((s) => s && (prev.src = s));
  const inp = h("input", { type: "file", accept: "image/*", hidden: true });
  const whole = h("input", { type: "checkbox", style: { width: "20px", height: "20px", flex: "0 0 auto" } });
  const pick = h("button", { class: "btn small ink" }, icon("appareil"), has ? "Remplacer la photo" : "Choisir la photo");
  const del = has ? h("button", { class: "link-btn", style: { color: "var(--red)" } }, "Supprimer") : null;
  pick.onclick = () => inp.click();
  inp.onchange = async () => {
    const f = inp.files[0]; if (!f) return;
    try {
      pick.disabled = true; pick.textContent = "Envoi…";
      const data = await portraitJpeg(f, 900, 0.8, whole.checked);
      await admin.savePiece(slot, data, { w: 900 });
      ctx.media.pieces ||= {}; ctx.media.pieces[slot] = { at: Date.now() };
      clearPieceCache(slot);
      toast("Pièce enregistrée");
      ctx.rerender?.();
    } catch (e) { console.error(e); toast("Erreur : " + (e.message || e.code)); pick.disabled = false; }
  };
  if (del) del.onclick = async () => { if (!(await confirmBox("La photo de cette pièce sera supprimée.", { title: "Supprimer ?", ok: "Supprimer", danger: true }))) return; await admin.savePiece(slot, null); delete ctx.media.pieces[slot]; clearPieceCache(slot); ctx.rerender?.(); };
  // Textes : pré-remplis avec le texte actuel (perso ou d'origine), modifiables, aperçu en direct
  const preview = h("div", { class: "dos-prev" });
  const textEdit = (key, label, def, rows) => {
    const ta = h("textarea", { class: "field", rows, style: { fontSize: "15px", resize: "vertical" } });
    const cur = () => D().dossier?.[key]?.[slot] || "";
    ta.value = cur() || def || "";
    const state = h("span", { class: "small muted" });
    const reset = h("button", { class: "link-btn", style: { fontSize: "13px" } }, "Rétablir le texte d'origine");
    const upd = () => { const custom = ta.value.trim() && ta.value.trim() !== (def || "").trim(); state.textContent = custom ? "· modifié" : "· texte d'origine"; reset.hidden = !custom; };
    const save = async () => {
      const v = ta.value.trim();
      const all = { ...(D().dossier?.[key] || {}) };
      if (!v || v === (def || "").trim()) delete all[slot]; else all[slot] = v;
      if (!v) ta.value = def || "";
      await saveDossier({ [key]: all });
      upd(); renderPrev(); toast(label + " : enregistré");
    };
    ta.addEventListener("input", () => { upd(); renderPrev(); });
    ta.addEventListener("change", save);
    reset.onclick = async () => { ta.value = def || ""; await save(); };
    upd();
    return { ta, el: h("div", { style: { display: "grid", gap: "4px", marginTop: "8px" } }, h("div", { class: "small" }, h("b", {}, label), " ", state), ta, reset) };
  };
  const rev = textEdit("reveals", "Texte de sortie", piece.reveal, 3);
  const cap = textEdit("captions", "Légende", piece.caption, 2);
  const prevImg = h("img", { alt: "" });
  if (has) piecePhoto(slot).then((s) => s && (prevImg.src = s));
  function renderPrev() {
    preview.replaceChildren(
      h("div", { class: "small muted" }, "Aperçu (photo nette ici ; elle, la verra floutée selon l'avancée) :"),
      h("div", { class: "dos-prev-row" },
        h("div", { class: "dos-polaroid" }, has ? prevImg : h("div", { class: "dos-empty" }, "pas de photo"), h("div", { class: "cb-caption" }, cap.ta.value.trim() || pieceCaption(piece))),
        h("p", { class: "hand dos-prev-rev" }, rev.ta.value.trim() || pieceReveal(piece))));
  }
  renderPrev();
  return h("div", { class: "dos-sec" },
    h("div", { class: "dos-k" }, `${piece.label || "Pièce n°" + slot}${ch ? ` · révélée le ${frDate(ch.pivot)}` : ""}`),
    piece.admin && !has ? h("p", { class: "small dos-hint" }, piece.admin) : null,
    h("div", { class: "row", style: { alignItems: "flex-start" } }, h("div", { class: "dos-photo-wrap" }, has ? prev : h("div", { class: "dos-empty" }, "pas de photo")),
      h("div", { style: { flex: 1, display: "grid", gap: "6px" } }, pick, del, inp,
        h("label", { class: "small", style: { display: "flex", gap: "6px", alignItems: "flex-start" } }, whole, h("span", {}, "Image entière, sans recadrage (capture d'écran, document) — à cocher avant de choisir la photo")))),
    rev.el, cap.el, preview);
}

function lastPageEditor() {
  const lp = D().dossier?.lastPage || {};
  const t = h("input", { class: "field", placeholder: FINALE.lastPage?.title || "Titre", style: { fontSize: "16px" } });
  t.value = lp.title || "";
  const x = h("textarea", { class: "field", rows: 8, placeholder: FINALE.lastPage?.text || "", style: { fontSize: "15px", marginTop: "6px" } });
  x.value = lp.text || "";
  const save = h("button", { class: "btn small ink mt" }, "Enregistrer la dernière page");
  save.onclick = () => saveDossier({ lastPage: { title: t.value.trim(), text: x.value.trim() } }).then(() => toast("Dernière page enregistrée"));
  return h("div", { class: "dos-sec" }, h("div", { class: "dos-k" }, "Dernière page du dossier (lue après l'ouverture du coffre)"),
    h("p", { class: "small dos-hint" }, "Doit rester identique à la page écrite à la main."), t, x, save);
}

// Énigme qui mène à la boîte 0603, affichée sous le pli du 6 mars
function hideEditor() {
  const ta = h("textarea", { class: "field", rows: 3, placeholder: "Ex. (four) : Le suspect est passé par un endroit où l'on entre froid et d'où l'on ressort doré.", style: { fontSize: "16px" } });
  ta.value = D().dossier?.hide || "";
  ta.onchange = () => saveDossier({ hide: ta.value.trim() }).then(() => toast("Indice enregistré")).catch((e) => toast("Erreur : " + (e.code || e.message)));
  return h("div", { class: "dos-sec" }, h("div", { class: "dos-k" }, "Indice de la cachette (boîte 0603)"),
    h("p", { class: "small dos-hint" }, "Affiché le 6 mars, juste après le pli. Autres idées : machine à laver (« là où les preuves tournent en rond avant d'être blanchies »), valise (« il a déjà voyagé avec vous et dort depuis dans le noir, le ventre vide »)."), ta);
}

// Une note par date : rapports hebdo, scellés du 8 au 14 mars
function notesBlock(key, defs, intro, label, rows = 2) {
  const notes = { ...(D().dossier?.[key] || {}) };
  const box = h("div", {}, h("p", { class: "small muted" }, intro));
  for (const [day, def] of Object.entries(defs)) {
    const ta = h("textarea", { class: "field", rows, placeholder: def, style: { fontSize: "15px" } });
    ta.value = notes[day] || "";
    ta.onchange = () => { notes[day] = ta.value.trim(); saveDossier({ [key]: notes }).then(() => toast("Note enregistrée")); };
    box.append(h("div", { class: "dos-sec" }, h("div", { class: "dos-k" }, label(day)), ta));
  }
  return box;
}

// ---------- Coups de pouce (télégrammes) ----------
const TYPES = [["message", "Message seul"], ["essai", "+1 essai sur une affaire"], ["indice", "Indice sur une affaire"], ["retard", "Lever le malus de retard"]];
let draft = { type: "message", day: null, text: "", to: "player" }; // gardé si l'écran se redessine en direct
export function boostPanel() {
  const box = h("div");
  const type = h("select", { class: "field" }, TYPES.map(([v, l]) => h("option", { value: v }, l)));
  const now = today();
  const day = h("select", { class: "field" }, SCHEDULE.filter((c) => c.day <= now || ctx.role === "admin").map((c) => h("option", { value: c.day }, `N°${c.n} · ${frDateShort(c.day)} · ${caseTitle(c)}`)));
  const cur = SCHEDULE.filter((c) => c.day <= now).pop();
  day.value = draft.day || cur?.day || SCHEDULE[0].day;
  const text = h("textarea", { class: "field", rows: 3, placeholder: "Texte du télégramme (ou de l'indice)", style: { fontSize: "15px" } });
  const to = h("select", { class: "field" }, h("option", { value: "player" }, "Elle (vraie partie)"), h("option", { value: "test" }, "Moi (parcours test)"));
  const send = h("button", { class: "btn small ink" }, icon("enveloppe"), "Envoyer le télégramme");
  const dayRow = h("div", {}, h("div", { class: "small muted" }, "Affaire concernée"), day);
  type.value = draft.type; text.value = draft.text; to.value = draft.to;
  const upd = () => { dayRow.hidden = type.value === "message"; draft = { type: type.value, day: day.value, text: text.value, to: to.value }; };
  [type, day, text, to].forEach((el) => el.addEventListener("input", upd)); upd();
  send.onclick = async () => {
    const t = type.value, d = t === "message" ? null : day.value;
    if ((t === "message" || t === "indice") && !text.value.trim()) return toast("Écris le texte");
    try {
      if (t === "essai") {
        const coll = to.value === "player" ? ctx.realState : ctx.state;
        const p = coll?.progress?.[d];
        if (!p?.attempts) return toast("Aucun essai consommé sur cette affaire");
        if (p.success) return toast("Affaire déjà résolue");
        if (to.value === "player") await admin.set(d, { attempts: p.attempts - 1, open: false });
        else return toast("+1 essai : seulement pour sa partie");
      }
      await admin.addBoost({ type: t, day: d, text: text.value.trim(), to: to.value });
      text.value = ""; upd(); toast("Télégramme envoyé");
    } catch (e) { console.error(e); toast("Erreur : " + (e.code || e.message)); }
  };
  const list = h("div", { class: "mt" });
  box.append(h("div", { style: { display: "grid", gap: "8px" } }, type, dayRow, text, to, send), list);
  // liste live
  const render = (bs) => {
    list.replaceChildren(...(bs.length ? bs.slice().reverse().map((b) => {
      const del = h("button", { class: "link-btn", style: { color: "var(--red)" } }, "Suppr.");
      del.onclick = () => admin.removeBoost(b.id);
      return h("div", { class: "row small", style: { borderBottom: "1px dashed rgba(0,0,0,.2)", padding: "5px 0", alignItems: "center" } },
        h("span", { style: { flex: 1 } }, `${TYPES.find((x) => x[0] === b.type)?.[1] || b.type}${b.day ? " · " + frDateShort(b.day) : ""}${b.text ? " — " + b.text : ""}`),
        h("span", { class: "tag " + (b.read ? "ok" : "todo") }, b.read ? "lu" : "non lu"), h("span", { class: "muted" }, b.to === "test" ? "test" : ""), del);
    }) : [h("div", { class: "small muted" }, "Aucun télégramme envoyé.")]));
  };
  const stop = admin.watchBoostsAll((bs) => render(bs));
  return { el: box, stop };
}
