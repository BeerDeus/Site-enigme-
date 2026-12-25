// Vérification du contenu avant le grand jour : tout ce que l'admin doit remplir.
// Module pur (aucun accès au DOM ni à Firebase) : utilisé par l'écran admin ET par
// scripts/verify-content.mjs (workflow GitHub), qui n'affiche que les statuts, jamais le contenu.
import { SCHEDULE } from "./schedule.js";
import { CHAPTERS, BIRTHDAY, FINALE } from "./content/story.js";

const fr = (day) => { const [, m, d] = day.split("-"); return `${d}/${m}`; };
const hasBrackets = (s) => /\[[^\]]+\]/.test(String(s || ""));
const clean = (s) => String(s || "").trim();
const normWord = (w) => String(w || "").toUpperCase().normalize("NFD").replace(/[^A-Z]/g, "");

// statut : "ok" | "warn" (à regarder, pas bloquant) | "ko" (à faire)
export function runChecks({ perso = {}, photos = [], media = {}, tuning = {} } = {}) {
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
  const G2 = "Dossier 0803 (photos & plis)";
  for (const ch of CHAPTERS) {
    if (ch.piece) {
      const has = !!media.pieces?.[ch.piece.slot];
      add(G2, has ? "ok" : "ko", `${ch.piece.label}`, has ? "" : `Photo manquante (révélée le ${fr(ch.pivot)})`, "#/admin/dossier");
    }
  }
  const mine = perso.dossier?.letters || {};
  for (const l of [...CHAPTERS.map((ch) => ch.letter), BIRTHDAY.letter, FINALE.letter].filter(Boolean)) {
    const br = hasBrackets(mine[l.id] || l.text);
    add(G2, br ? "warn" : "ok", `Pli n°${l.n} — ${l.title}`, br ? "Contient des [emplacements] : ils s'afficheront caviardés" : clean(mine[l.id]) ? "Texte personnalisé" : "Texte d'origine", "#/admin/dossier");
  }
  const lp = perso.dossier?.lastPage;
  add(G2, clean(lp?.text) && !hasBrackets(lp.text) ? "ok" : "ko", "Dernière page (après l'ouverture du coffre)",
    !clean(lp?.text) ? "Non écrite : elle ne s'affichera pas" : hasBrackets(lp.text) ? "Contient encore des [emplacements]" : "", "#/admin/dossier");
  add(G2, media.pieces?.[0] ? "ok" : "warn", BIRTHDAY.piece.label, media.pieces?.[0] ? "" : "Facultative : photo d'elle enfant, révélée le 06/03", "#/admin/dossier");
  add(G2, clean(perso.dossier?.hide) ? "ok" : "ko", "6 mars : indice de la boîte 0603", clean(perso.dossier?.hide) ? "" : "Choisis la cachette, écris l'indice et prépare la boîte", "#/admin/dossier");
  const caps = perso.dossier?.captions || {}, revs = perso.dossier?.reveals || {};
  if (/plus de flou/i.test(revs[8] || "")) add(G2, "warn", "Texte de sortie de la pièce n°8", "Dit « plus de flou », alors que la photo arrive floue et se précise ensuite", "#/admin/dossier");
  const capBr = [...CHAPTERS, BIRTHDAY].filter((ch) => ch.piece && (hasBrackets(caps[ch.piece.slot]) || hasBrackets(revs[ch.piece.slot])));
  if (capBr.length) add(G2, "warn", "Légendes des pièces", `[crochets] dans : ${capBr.map((ch) => ch.piece.label).join(", ")}`, "#/admin/dossier");

  // ---------- Date d'anniversaire : le 6 mars, jamais le 8 ----------
  const G3 = "Date d'anniversaire (6 mars)";
  const spots = [
    ["Message final", [perso.final?.title, perso.final?.text]], ["Message d'accueil", [perso.welcome]],
    ...Object.entries(perso.enigmes || {}).map(([k, e]) => [`Énigme « ${k} »`, [e?.title, e?.text, e?.hint, ...(e?.answers || [])]]),
    ...Object.entries(perso.quiz || {}).map(([k, q]) => [`Quiz « ${k} »`, (q?.questions || []).flatMap((x) => [[x.q, ...(x.choices || [])].join(" ")])]),
    ...Object.entries(perso.chrono || {}).map(([k, c]) => [`Reconstitution « ${k} »`, c?.events || []]),
    ["Légende de la pièce n°0", [caps[0], revs[0]]], ["Dernière page", [lp?.text]],
  ];
  // « 8 mars » et anniversaire / naissance dans la même phrase
  const wrong = (t) => String(t || "").split(/[.!?\n]+/).some((p) => /\b8 mars\b|\b0?8\/0?3\b/i.test(p) && /anniversaire|naissance|n[ée]e\b|bougie|venue? au monde/i.test(p));
  const bad = spots.filter(([, l]) => l.some(wrong)).map(([k]) => k);
  if (/8 mars/i.test([caps[0], revs[0]].join(" ")) && !bad.includes("Légende de la pièce n°0")) bad.push("Légende de la pièce n°0");
  add(G3, bad.length ? "ko" : "ok", "Textes perso", bad.length ? `Le 8 mars y est donné comme son anniversaire : ${bad.join(", ")}` : "", "#/admin/perso");
  const sh = tuning["2027-02-20"]?.shift;
  add(G3, sh != null && sh !== 6 ? "ko" : "ok", "Code César du 20/02", sh != null && sh !== 6 ? "Le décalage réglé n'est pas 6" : "", "#/admin");

  return out;
}

export function summary(list) {
  const n = { ok: 0, warn: 0, ko: 0 };
  list.forEach((x) => n[x.status]++);
  return n;
}
