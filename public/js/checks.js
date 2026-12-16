// Vérification du contenu avant le grand jour : tout ce que l'admin doit remplir.
// Module pur (aucun accès au DOM ni à Firebase) : utilisé par l'écran admin ET par
// scripts/verify-content.mjs (workflow GitHub), qui n'affiche que les statuts, jamais le contenu.
import { SCHEDULE } from "./schedule.js";
import { CHAPTERS, FINALE } from "./content/story.js";

const fr = (day) => { const [, m, d] = day.split("-"); return `${d}/${m}`; };
const hasBrackets = (s) => /\[[^\]]+\]/.test(String(s || ""));
const clean = (s) => String(s || "").trim();
const normWord = (w) => String(w || "").toUpperCase().normalize("NFD").replace(/[^A-Z]/g, "");

// statut : "ok" | "warn" (à regarder, pas bloquant) | "ko" (à faire)
export function runChecks({ perso = {}, photos = [], media = {} } = {}) {
  const out = [];
  const add = (group, status, label, detail = "", link = "") => out.push({ group, status, label, detail, link });

  // ---------- Identité ----------
  const G0 = "Identité & messages";
  add(G0, clean(perso.playerName) ? "ok" : "warn", "Son surnom", clean(perso.playerName) ? "" : "Par défaut « Agent Spéciale »", "#/admin/perso");
  add(G0, clean(perso.welcome) ? "ok" : "warn", "Message d'accueil", clean(perso.welcome) ? "" : "Texte par défaut", "#/admin/perso");
  add(G0, clean(perso.final?.text) ? "ok" : "ko", "Message final du 8 mars", clean(perso.final?.text) ? "" : "Encore le texte d'exemple", "#/admin/perso");

  // ---------- Affaires perso ----------
  const G1 = "Affaires perso";
  for (const c of SCHEDULE) {
    const set = c.opts?.set;
    const when = `${fr(c.day)} · n°${c.n}`;
    if (c.game === "enigme") {
      const e = perso.enigmes?.[set];
      const answers = (e?.answers || []).flatMap((a) => String(a).split(/[;,]/)).map(clean).filter(Boolean);
      if (!clean(e?.text) || !answers.length) add(G1, "ko", `Énigme du ${when}`, !clean(e?.text) ? "Question non remplie" : "Aucune réponse acceptée", "#/admin/perso");
      else {
        const notes = [];
        if (!clean(e.hint)) notes.push("pas d'indice");
        if (answers.length === 1 && /\s|^(le|la|les|l'|un|une|des)\b/i.test(answers[0])) notes.push("une seule réponse acceptée : ajoute les variantes (avec/sans article, orthographes…)");
        if (hasBrackets(e.text)) notes.push("la question contient des [crochets]");
        if (hasBrackets(e.title) || hasBrackets(e.hint)) notes.push("titre ou indice avec des [crochets]");
        add(G1, notes.length ? "warn" : "ok", `Énigme du ${when}`, notes.join(" · "), "#/admin/perso");
      }
    } else if (c.game === "quiz") {
      const q = perso.quiz?.[set];
      const qs = q?.questions || [];
      if (qs.length < 3) { add(G1, "ko", `Quiz du ${when}`, qs.length ? `${qs.length} question(s), il en faut au moins 3` : "Non rempli", "#/admin/perso"); continue; }
      const bad = [];
      qs.forEach((x, i) => {
        const ch = (x.choices || []).map(clean);
        if (!clean(x.q)) bad.push(`Q${i + 1} sans texte`);
        else if (hasBrackets(x.q) || ch.some(hasBrackets)) bad.push(`Q${i + 1} : [crochets] à remplacer`);
        else if (ch.filter(Boolean).length < 2) bad.push(`Q${i + 1} : moins de 2 choix`);
        else if (!(x.answer >= 0 && x.answer < ch.length) || !ch[x.answer]) bad.push(`Q${i + 1} : bonne réponse non cochée`);
        else if (new Set(ch.filter(Boolean).map((s) => s.toLowerCase())).size < ch.filter(Boolean).length) bad.push(`Q${i + 1} : deux choix identiques`);
      });
      add(G1, bad.length ? "ko" : qs.length < 5 ? "warn" : "ok", `Quiz du ${when}`, bad.join(" · ") || (qs.length < 5 ? `${qs.length} questions (5 conseillées)` : ""), "#/admin/perso");
    } else if (c.game === "chrono") {
      const ev = (perso.chrono?.[set]?.events || []).map(clean);
      const filled = ev.filter(Boolean);
      if (filled.length < 3) add(G1, "ko", `Reconstitution du ${when}`, filled.length ? `${filled.length} événement(s), il en faut au moins 3` : "Non remplie", "#/admin/perso");
      else {
        const notes = [];
        if (filled.length !== ev.length) notes.push("une ligne vide");
        if (new Set(filled.map((s) => s.toLowerCase())).size < filled.length) notes.push("deux événements identiques");
        if (filled.some(hasBrackets)) notes.push("événement avec des [crochets]");
        add(G1, notes.length ? "warn" : "ok", `Reconstitution du ${when}`, notes.join(" · "), "#/admin/perso");
      }
    } else if (c.game === "taquin") {
      const i = c.opts?.set ?? 0;
      add(G1, photos[i] ? "ok" : "ko", `Photo du taquin du ${when}`, photos[i] ? "" : `Photo n°${i + 1} manquante (une illustration générée la remplacerait)`, "#/admin/perso");
    }
  }
  // Mots perso (mot de passe, anagrammes, message chiffré)
  const mots = (perso.mots || []).map(normWord);
  const okMots = mots.filter((w) => w.length >= 4 && w.length <= 10);
  add(G1, okMots.length >= 10 ? "ok" : okMots.length ? "warn" : "ko", "Mots perso (mot de passe, anagrammes, morse)",
    okMots.length >= 10 ? `${okMots.length} mots` : okMots.length ? `${okMots.length} mot(s) : 10 ou plus conseillés pour varier` : "Aucun : seuls les mots génériques seront tirés", "#/admin/perso");

  // ---------- Dossier 0803 ----------
  const G2 = "Dossier 0803 (photos & bandes)";
  for (const ch of CHAPTERS) {
    if (ch.piece) {
      const has = !!media.pieces?.[ch.piece.slot];
      add(G2, has ? "ok" : "ko", `${ch.piece.label}`, has ? "" : `Photo manquante (révélée le ${fr(ch.pivot)})`, "#/admin/dossier");
    }
  }
  const tapes = [...CHAPTERS.map((ch) => ch.audio).filter(Boolean), FINALE.audio].filter(Boolean);
  for (const a of tapes) {
    const info = media.audios?.[a.id];
    if (!info) add(G2, "ko", a.title, `Bande non enregistrée (diffusée le ${fr(a.day || FINALE.day)})`, "#/admin/dossier");
    else {
      const notes = [];
      if (!clean(info.transcript)) notes.push("pas de sous-titres");
      else if (hasBrackets(info.transcript)) notes.push("sous-titres avec des [emplacements] à remplacer");
      if (info.dur && info.dur < 15) notes.push(`très courte (${Math.round(info.dur)} s)`);
      add(G2, notes.length ? "warn" : "ok", a.title, notes.join(" · "), "#/admin/dossier");
    }
  }
  const lp = perso.dossier?.lastPage;
  add(G2, clean(lp?.text) && !hasBrackets(lp.text) ? "ok" : "ko", "Dernière page (après l'ouverture du coffre)",
    !clean(lp?.text) ? "Non écrite : elle ne s'affichera pas" : hasBrackets(lp.text) ? "Contient encore des [emplacements]" : "", "#/admin/dossier");
  if (FINALE.piece) add(G2, media.pieces?.[0] ? "ok" : "warn", FINALE.piece.label, media.pieces?.[0] ? "" : "Facultative : photo d'elle enfant, révélée le 08/03", "#/admin/dossier");
  const caps = perso.dossier?.captions || {}, revs = perso.dossier?.reveals || {};
  const capBr = [...CHAPTERS, FINALE].filter((ch) => ch.piece && (hasBrackets(caps[ch.piece.slot]) || hasBrackets(revs[ch.piece.slot])));
  if (capBr.length) add(G2, "warn", "Légendes des pièces", `[crochets] dans : ${capBr.map((ch) => ch.piece.label).join(", ")}`, "#/admin/dossier");

  return out;
}

export function summary(list) {
  const n = { ok: 0, warn: 0, ko: 0 };
  list.forEach((x) => n[x.status]++);
  return n;
}
