// Admin · Dossier 0803 : pièces (photos), bandes (audio + sous-titres), notes hebdo, dernière page, coups de pouce
import { h, frDate, frDateShort, today } from "../util.js";
import { icon } from "../icons.js";
import { toast, confirmBox, modal } from "../fx.js";
import { ctx, SCHEDULE } from "../logic.js";
import { backend } from "../backend.js";
import { CHAPTERS, FINALE, WEEKLY } from "../content/story.js";
import { topbar } from "./common.js";
import { tapeDeck, clearAudioCache } from "../tape.js";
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
// whole = true : image entière, sans recadrage (captures d'écran), bandes remplies avec la couleur des bords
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
const fileToDataUrl = (f) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(f); });
const audioDuration = (src) => new Promise((res) => { const a = new Audio(); a.preload = "metadata"; a.onloadedmetadata = () => res(isFinite(a.duration) ? Math.round(a.duration) : 0); a.onerror = () => res(0); a.src = src; });

let unsubs = [];
export function renderDossierAdmin(root) {
  unsubs = [];
  root.append(topbar({ back: "#/admin", title: "Dossier 0803" }));
  root.append(h("div", { class: "paper" },
    h("h2", { class: "h-stamp", style: { fontSize: "26px" } }, "Fil rouge · Dossier 0803"),
    h("p", { class: "small" }, "Pour chaque chapitre : une pièce (photo) qui sort du dossier quand elle résout la pièce maîtresse, et une bande audio qu'elle doit écouter avant d'ouvrir l'affaire du jour indiqué. Les scripts à lire sont dans docs/AUDIOS.md (et pré-remplis ici comme sous-titres : corrige-les pour qu'ils collent à ce que tu as vraiment dit)."),
    h("p", { class: "small muted" }, "Sans bande enregistrée, rien ne bloque : l'affaire s'ouvre normalement. Sans photo, une silhouette sépia s'affiche.")));
  for (const ch of CHAPTERS) root.append(chapterBlock(ch));
  root.append(finaleBlock());
  root.append(weeklyBlock());
  root.append(boostBlock());
  return () => unsubs.forEach((u) => u());
}

function chapterBlock(ch) {
  const box = h("div", { class: "paper mt dos-ch" },
    h("div", { class: "row", style: { justifyContent: "space-between", alignItems: "baseline" } },
      h("h3", { class: "h-type", style: { margin: 0 } }, `Chapitre ${ch.n} · ${ch.title}`),
      h("span", { class: "small muted" }, `${frDateShort(ch.from)} → ${frDateShort(ch.to)}`)));
  box.append(pieceEditor(ch.piece, ch));
  if (ch.audio) box.append(audioEditor(ch.audio));
  return box;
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
      await admin.saveMedia("piece", slot, data, { w: 900 });
      ctx.media.pieces ||= {}; ctx.media.pieces[slot] = { at: Date.now() };
      clearPieceCache(slot);
      toast("Pièce enregistrée");
      ctx.rerender?.();
    } catch (e) { console.error(e); toast("Erreur : " + (e.message || e.code)); pick.disabled = false; }
  };
  if (del) del.onclick = async () => { if (!(await confirmBox("La photo de cette pièce sera supprimée.", { title: "Supprimer ?", ok: "Supprimer", danger: true }))) return; await admin.saveMedia("piece", slot, null); delete ctx.media.pieces[slot]; clearPieceCache(slot); ctx.rerender?.(); };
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
    piece.admin ? h("p", { class: "small dos-hint" }, piece.admin) : null,
    h("div", { class: "row", style: { alignItems: "flex-start" } }, h("div", { class: "dos-photo-wrap" }, has ? prev : h("div", { class: "dos-empty" }, "pas de photo")),
      h("div", { style: { flex: 1, display: "grid", gap: "6px" } }, pick, del, inp,
        h("label", { class: "small", style: { display: "flex", gap: "6px", alignItems: "flex-start" } }, whole, h("span", {}, "Image entière, sans recadrage (capture d'écran, document) — à cocher avant de choisir la photo")))),
    rev.el, cap.el, preview);
}

function audioEditor(a) {
  const info = ctx.media?.audios?.[a.id];
  const box = h("div", { class: "dos-sec" }, h("div", { class: "dos-k" }, `${a.title} · diffusée le ${frDate(a.day || FINALE.day)}`));
  if (a.admin) box.append(h("p", { class: "small dos-hint" }, a.admin));
  const status = h("div", { class: "small" }, info ? `✔ Enregistrée (${info.dur ? Math.floor(info.dur / 60) + " min " + (info.dur % 60) + " s" : "durée ?"})` : "✘ Pas encore enregistrée");
  box.append(status);
  // Sous-titres
  const tr = h("textarea", { class: "field", rows: 6, style: { fontSize: "15px", marginTop: "6px" } });
  tr.value = info?.transcript ?? (Array.isArray(a.script) ? a.script.join("\n\n") : a.script || "");
  const saveTr = h("button", { class: "btn small dark" }, "Enregistrer les sous-titres");
  saveTr.onclick = async () => { if (!info) return toast("Enregistre d'abord la bande"); await admin.saveMediaInfo("audio", a.id, { transcript: tr.value.trim() }); info.transcript = tr.value.trim(); toast("Sous-titres enregistrés"); };
  // Import / enregistrement
  const inp = h("input", { type: "file", accept: "audio/*,.m4a,.mp3,.aac,.wav", hidden: true });
  const imp = h("button", { class: "btn small ink" }, icon("enveloppe"), "Importer un fichier");
  const rec = h("button", { class: "btn small" }, "● Enregistrer ici");
  const preview = h("div");
  imp.onclick = () => inp.click();
  const store = async (dataUrl) => {
    if (dataUrl.length > 12_000_000) return toast("Fichier trop lourd (> 9 Mo) : exporte en m4a/mp3 compressé");
    status.textContent = "Envoi…";
    const dur = await audioDuration(dataUrl);
    await admin.saveMedia("audio", a.id, dataUrl, { dur, transcript: tr.value.trim() });
    ctx.media.audios ||= {}; ctx.media.audios[a.id] = { dur, transcript: tr.value.trim(), at: Date.now() };
    clearAudioCache(a.id);
    status.textContent = `✔ Enregistrée (${Math.floor(dur / 60)} min ${dur % 60} s)`;
    preview.replaceChildren(tapeDeck({ id: a.id, title: a.title, heard: true }));
    toast("Bande enregistrée");
  };
  inp.onchange = async () => { const f = inp.files[0]; if (!f) return; try { await store(await fileToDataUrl(f)); } catch (e) { console.error(e); toast("Erreur : " + (e.message || e.code)); } };
  let mr = null, chunks = [];
  rec.onclick = async () => {
    if (mr) { mr.stop(); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true } });
      const type = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm"].find((t) => window.MediaRecorder?.isTypeSupported?.(t)) || "";
      mr = new MediaRecorder(stream, type ? { mimeType: type, audioBitsPerSecond: 64000 } : {});
      chunks = [];
      mr.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      mr.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        rec.textContent = "● Enregistrer ici"; rec.classList.remove("ink");
        const blob = new Blob(chunks, { type: mr.mimeType || "audio/mp4" }); mr = null;
        const url = URL.createObjectURL(blob);
        const ok = await modal({ title: "Garder cet enregistrement ?", body: h("audio", { controls: true, src: url, style: { width: "100%" } }), actions: [{ label: "Recommencer", value: false, kind: "ghost" }, { label: "Garder", value: true, kind: "ink" }] });
        if (ok) await store(await fileToDataUrl(blob));
      };
      mr.start(1000);
      rec.textContent = "■ Arrêter"; rec.classList.add("ink");
    } catch (e) { console.error(e); toast("Micro indisponible : " + e.message); mr = null; }
  };
  box.append(h("div", { class: "row mt" }, imp, rec, inp), preview,
    h("div", { class: "small muted mt" }, "Sous-titres affichés pendant l'écoute (une phrase à la fois, calées au prorata de la durée) :"), tr, h("div", { class: "row mt" }, saveTr));
  if (info) box.append(h("button", { class: "link-btn", style: { color: "var(--red)" }, onclick: async () => { if (!(await confirmBox("La bande sera supprimée.", { title: "Supprimer ?", ok: "Supprimer", danger: true }))) return; await admin.saveMedia("audio", a.id, null); delete ctx.media.audios[a.id]; clearAudioCache(a.id); ctx.rerender?.(); } }, "Supprimer la bande"));
  if (info) preview.append(tapeDeck({ id: a.id, title: a.title, heard: true }));
  return box;
}

function finaleBlock() {
  const lp = D().dossier?.lastPage || {};
  const t = h("input", { class: "field", placeholder: FINALE.lastPage?.title || "Titre", style: { fontSize: "16px" } });
  t.value = lp.title || "";
  const x = h("textarea", { class: "field", rows: 8, placeholder: FINALE.lastPage?.text || "", style: { fontSize: "15px", marginTop: "6px" } });
  x.value = lp.text || "";
  const save = h("button", { class: "btn small ink mt" }, "Enregistrer la dernière page");
  save.onclick = () => saveDossier({ lastPage: { title: t.value.trim(), text: x.value.trim() } }).then(() => toast("Dernière page enregistrée"));
  return h("div", { class: "paper mt" },
    h("h3", { class: "h-type" }, "8 mars · ouverture du coffre"),
    FINALE.piece ? pieceEditor(FINALE.piece, { pivot: FINALE.day }) : null,
    audioEditor(FINALE.audio),
    h("div", { class: "dos-sec" }, h("div", { class: "dos-k" }, "Dernière page du dossier (lue après l'ouverture du coffre)"),
      h("p", { class: "small dos-hint" }, "Vide = texte par défaut du dossier (avec des [emplacements] à éviter !). Remplace les crochets par ton vrai texte."), t, x, save));
}

function weeklyBlock() {
  const notes = { ...(D().dossier?.weekly || {}) };
  const box = h("div", { class: "paper mt" }, h("h3", { class: "h-type" }, "Rapports hebdomadaires · note du Commissaire"),
    h("p", { class: "small muted" }, "Une note manuscrite par rapport (disponible le dimanche à 18 h). Vide = note par défaut."));
  for (const [day, def] of Object.entries(WEEKLY)) {
    const ta = h("textarea", { class: "field", rows: 2, placeholder: def, style: { fontSize: "15px" } });
    ta.value = notes[day] || "";
    ta.onchange = () => { notes[day] = ta.value.trim(); saveDossier({ weekly: notes }).then(() => toast("Note enregistrée")); };
    box.append(h("div", { class: "dos-sec" }, h("div", { class: "dos-k" }, `Semaine se terminant le ${frDate(day, true)}`), ta));
  }
  return box;
}

// ---------- Coups de pouce (télégrammes) ----------
const TYPES = [["message", "Message seul"], ["essai", "+1 essai sur une affaire"], ["indice", "Indice sur une affaire"], ["retard", "Lever le malus de retard"]];
function boostBlock() {
  const box = h("div", { class: "paper mt" }, h("h3", { class: "h-type" }, "Coup de pouce · télégramme du QG"),
    h("p", { class: "small muted" }, "Elle le reçoit sur l'accueil (télégramme). « +1 essai » lui rend un essai sur l'affaire (si non résolue). « Indice » s'affiche dans le briefing de l'affaire. « Retard » : prime pleine malgré le retard."));
  const type = h("select", { class: "field" }, TYPES.map(([v, l]) => h("option", { value: v }, l)));
  const now = today();
  const day = h("select", { class: "field" }, SCHEDULE.filter((c) => c.day <= now || ctx.role === "admin").map((c) => h("option", { value: c.day }, `N°${c.n} · ${frDateShort(c.day)} · ${caseTitle(c)}`)));
  const cur = SCHEDULE.filter((c) => c.day <= now).pop();
  if (cur) day.value = cur.day;
  const text = h("textarea", { class: "field", rows: 3, placeholder: "Texte du télégramme (ou de l'indice)", style: { fontSize: "15px" } });
  const to = h("select", { class: "field" }, h("option", { value: "player" }, "Elle (vraie partie)"), h("option", { value: "test" }, "Moi (parcours test)"));
  const send = h("button", { class: "btn small ink" }, icon("enveloppe"), "Envoyer le télégramme");
  const dayRow = h("div", {}, h("div", { class: "small muted" }, "Affaire concernée"), day);
  const upd = () => (dayRow.hidden = type.value === "message");
  type.onchange = upd; upd();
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
      text.value = ""; toast("Télégramme envoyé");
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
  unsubs.push(admin.watchBoostsAll((bs) => render(bs)));
  return box;
}
