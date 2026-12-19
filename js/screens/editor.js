import { h, frDate } from "../util.js";
import { icon } from "../icons.js";
import { toast, confetti, modal } from "../fx.js";
import { sfx } from "../sfx.js";
import { backend } from "../backend.js";
import { ctx, SCHEDULE } from "../logic.js";
import { EXAMPLES, applyPerso, PHOTOS } from "../content/perso.js";
import { topbar } from "./common.js";
import { GAMES } from "../games/index.js";
import { QUIZ_BANK, QUIZ_ALL, QUIZ_SET_THEMES, ENIGME_IDEES, ENCODERS, CHRONO_IDEES } from "../content/idees.js";

const DRAFT = "perso:draft";

// Banques d'idées (questions de QCM, énigmes, événements) — tout reste modifiable à la main
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rnd = (a) => a[Math.floor(Math.random() * a.length)];
const bankPick = (used, k) => {
  const free = QUIZ_ALL.filter((x) => !used.has(x.q));
  const pref = free.filter((x) => QUIZ_SET_THEMES[k]?.includes(x.theme));
  return (rnd(pref.length ? pref : free.length ? free : QUIZ_ALL)).q;
};
const bankChoices = (q) => QUIZ_ALL.find((x) => x.q === q)?.choices || [];
const fillIdea = (s, word) => (word ? s.replace("[CODE]", word) : s);
const dayOf = (game, set) => SCHEDULE.find((c) => c.game === game && c.opts?.set === set);
const label = (game, set) => { const c = dayOf(game, set); return c ? `Affaire n°${c.n} · ${frDate(c.day, true)}` : ""; };

// Redimensionne une photo en carré JPEG (pour tenir dans un document Firestore)
async function squareJpeg(file, size = 720, q = 0.78) {
  const url = URL.createObjectURL(file);
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
  const s = Math.min(img.naturalWidth, img.naturalHeight);
  const cv = document.createElement("canvas"); cv.width = cv.height = size;
  cv.getContext("2d").drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, size, size);
  URL.revokeObjectURL(url);
  let out = cv.toDataURL("image/jpeg", q);
  while (out.length > 900000 && q > 0.4) { q -= 0.1; out = cv.toDataURL("image/jpeg", q); }
  return out;
}

// ---------- Briques de formulaire, partagées par l'éditeur complet et la modale « Personnaliser » ----------
function makeKit(D, persist, photos, photoChanged, onPhoto = () => {}) {
  D.enigmes ||= {}; D.quiz ||= {}; D.chrono ||= {}; D.final ||= {};
  const field = (obj, key, ph, { area = false, rows = 3, onChange } = {}) => {
    const el = h(area ? "textarea" : "input", { class: "field", placeholder: ph || "", rows: area ? rows : null, style: { fontSize: "16px", marginTop: "6px", resize: "vertical" } });
    el.value = obj[key] ?? "";
    const grow = () => { if (area && el.scrollHeight) { el.style.height = "auto"; el.style.height = el.scrollHeight + 4 + "px"; } };
    el.addEventListener("input", () => { obj[key] = el.value; onChange?.(el.value); persist(); grow(); });
    if (area) requestAnimationFrame(grow);
    return el;
  };
  const lab = (t, sub) => h("div", { style: { marginTop: "14px", fontFamily: "var(--f-type)", fontSize: "14px" } }, t, sub ? h("span", { class: "small muted" }, " — " + sub) : null);
  const tag = (game, k) => h("div", { class: "stamp blue", style: { fontSize: "16px", transform: "rotate(-2deg)" } }, label(game, k));

  // Panneau « idées » repliable (pas de modale : l'éditeur peut déjà être dans une modale)
  function ideaPanel({ label: text, render, reroll: canReroll = true }) {
    const panel = h("div", { class: "idea-panel", hidden: true });
    const toggle = h("button", { class: "link-btn idea-toggle" }, icon("lampe"), text);
    const reroll = () => render(panel, reroll);
    const again = h("button", { class: "link-btn", hidden: true }, icon("rafraichir"), "Autres idées");
    panel.close = () => { panel.hidden = true; again.hidden = true; };
    toggle.onclick = () => { if (panel.hidden) { reroll(); panel.hidden = false; again.hidden = !canReroll; sfx.paper(); } else panel.close(); };
    again.onclick = () => { reroll(); sfx.paper(); };
    return h("div", {}, h("div", { class: "row", style: { gap: "4px", flexWrap: "wrap" } }, toggle, again), panel);
  }

  function enigme(k, withTag = true) {
    const ex = EXAMPLES.ENIGMES[k];
    D.enigmes[k] ||= {};
    const e = D.enigmes[k];
    const ans = h("input", { class: "field", placeholder: "réponse 1 ; réponse 2 ; … (ou virgules)", style: { fontSize: "16px", marginTop: "6px" } });
    ans.value = (e.answers || []).flatMap((a) => String(a).split(/[;,]/)).map((a) => a.trim()).filter(Boolean).join(" ; ");
    ans.addEventListener("input", () => { e.answers = ans.value.split(/[;,]/).map((x) => x.trim()).filter(Boolean); persist(); });
    const titleEl = field(e, "title", ex.title), textEl = field(e, "text", ex.text, { area: true, rows: 4 }), hintEl = field(e, "hint", ex.hint);
    const set = (el, v) => { el.value = v; el.dispatchEvent(new Event("input")); };
    const ideas = ideaPanel({
      label: "Idée d'énigme",
      render(panel, reroll) {
        const types = ["Toutes", ...new Set(ENIGME_IDEES.map((x) => x.type))];
        let type = panel.dataset.type || "Toutes";
        const pool = ENIGME_IDEES.filter((x) => type === "Toutes" || x.type === type);
        const idea = rnd(pool);
        const word = h("input", { class: "field", placeholder: "Mot réponse (ex : VENISE)", style: { fontSize: "16px", marginTop: "6px" } });
        const txt = h("p", { class: "idea-text" });
        const upd = () => { const w = word.value.trim(); txt.textContent = fillIdea(idea.text, w && idea.encode ? ENCODERS[idea.encode](w) : ""); };
        word.addEventListener("input", upd); upd();
        let armed = false;
        const use = h("button", { class: "btn small ink" }, "Utiliser cette idée");
        use.onclick = () => {
          if ((e.text || "").trim() && !armed) { armed = true; use.textContent = "Remplacer le texte actuel ?"; return; }
          const w = word.value.trim();
          set(titleEl, idea.title); set(textEl, txt.textContent); set(hintEl, idea.hint);
          if (idea.encode && w) set(ans, w);
          sfx.stamp(); toast(/\[[^\]]+\]/.test(txt.textContent + idea.hint) ? "Remplace les [crochets] par tes infos" : "Idée appliquée");
          panel.close();
        };
        panel.replaceChildren(
          h("div", { class: "idea-chips" }, ...types.map((t) => { const b = h("button", { class: "idea-chip" + (t === type ? " on" : "") }, t); b.onclick = () => { panel.dataset.type = t; reroll(); }; return b; })),
          h("div", { class: "idea-card" },
            h("div", { class: "stamp blue idea-type" }, idea.type),
            h("b", {}, idea.title), txt,
            h("div", { class: "small" }, h("b", {}, "Indice : "), idea.hint),
            idea.encode ? word : null,
            h("div", { class: "small muted idea-tip" }, "💡 ", idea.tip)),
          h("div", { class: "row mt" }, use));
      },
    });
    return h("div", { class: "ed-block" },
      withTag ? tag("enigme", k) : null,
      ideas,
      lab("Titre"), titleEl,
      lab("L'énigme", "le texte qu'elle lira"), textEl,
      lab("Réponses acceptées", "séparées par ; ou ,  (majuscules/accents ignorés, 1 faute tolérée si ≥ 6 lettres)"), ans,
      lab("Indice", "débloqué après un délai"), hintEl);
  }

  function quiz(k, withTag = true) {
    const ex = EXAMPLES.QUIZ[k];
    D.quiz[k] ||= { title: "", questions: [] };
    const qz = D.quiz[k];
    qz.questions = qz.questions.map((q) => ({ q: q.q || "", choices: [...(q.choices || []), "", "", "", ""].slice(0, 4), answer: q.answer ?? 0 }));
    while (qz.questions.length < 5) qz.questions.push({ q: "", choices: ["", "", "", ""], answer: 0 });
    const list = h("div");
    const usedQs = () => new Set(Object.values(D.quiz).flatMap((x) => (x.questions || []).map((y) => y.q)));
    qz.questions.forEach((q, qi) => { if (!q.q) q.q = ex.questions[qi]?.q && !usedQs().has(ex.questions[qi].q) ? ex.questions[qi].q : bankPick(usedQs(), k); });
    const renderQs = () => {
      list.innerHTML = "";
      qz.questions.forEach((q, qi) => {
        const exq = ex.questions[qi]?.q === q.q ? ex.questions[qi] : { choices: bankChoices(q.q) };
        const choices = h("div", { style: { display: "grid", gap: "6px", marginTop: "6px" } });
        for (let ci = 0; ci < 4; ci++) {
          const radio = h("input", { type: "radio", name: `${k}-${qi}-${Math.random()}`, style: { width: "22px", height: "22px", accentColor: "#2f6b3a" } });
          radio.checked = q.answer === ci;
          radio.onchange = () => { q.answer = ci; list.querySelectorAll(`[data-q="${qi}"] input[type=radio]`).forEach((r, j) => (r.checked = j === ci)); persist(); };
          const inp = h("input", { class: "field", placeholder: exq?.choices[ci] ? `ex : ${exq.choices[ci]}` : `Choix ${ci + 1}`, style: { fontSize: "15px", padding: "8px 10px" } });
          inp.value = q.choices[ci] || "";
          inp.addEventListener("input", () => { q.choices[ci] = inp.value; persist(); });
          choices.append(h("label", { style: { display: "flex", alignItems: "center", gap: "8px" } }, radio, inp));
        }
        const del = h("button", { class: "link-btn", style: { color: "var(--red)" } }, "Supprimer");
        const swap = h("button", { class: "link-btn" }, icon("rafraichir"), "Autre question");
        swap.onclick = () => { q.q = bankPick(usedQs(), k); q.choices = ["", "", "", ""]; q.answer = 0; persist(); renderQs(); sfx.paper(); };
        del.onclick = () => { if (qz.questions.length > 3) { qz.questions.splice(qi, 1); persist(); renderQs(); } else toast("Minimum 3 questions"); };
        list.append(h("div", { class: "ed-q", "data-q": qi },
          h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } }, h("b", { class: "small", style: { whiteSpace: "nowrap" } }, `Question ${qi + 1}`), h("span", { style: { display: "flex", gap: "4px", whiteSpace: "nowrap" } }, swap, del)),
          field(q, "q", "Écris ta question (modifiable librement)", { area: true, rows: 2 }),
          h("div", { class: "small muted", style: { marginTop: "6px" } }, "Coche la bonne réponse :"), choices));
      });
    };
    renderQs();
    const add = h("button", { class: "btn small ink mt" }, "+ Ajouter une question");
    add.onclick = () => { if (qz.questions.length >= 8) return toast("8 questions maximum"); qz.questions.push({ q: bankPick(usedQs(), k), choices: ["", "", "", ""], answer: 0 }); persist(); renderQs(); };
    const ideas = ideaPanel({
      label: "Banque de questions",
      render(panel, reroll) {
        const themes = Object.keys(QUIZ_BANK);
        const theme = panel.dataset.theme || QUIZ_SET_THEMES[k]?.[0] || themes[0];
        const used = usedQs();
        const pool = shuffle(QUIZ_BANK[theme].filter(([q]) => !used.has(q))).slice(0, 6);
        panel.replaceChildren(
          h("div", { class: "idea-chips" }, ...themes.map((t) => { const b = h("button", { class: "idea-chip" + (t === theme ? " on" : "") }, t); b.onclick = () => { panel.dataset.theme = t; reroll(); }; return b; })),
          h("div", { class: "small muted", style: { margin: "6px 0" } }, "Touche une question pour l'ajouter (elle remplace la première question encore vierge, sinon elle s'ajoute)."),
          ...(pool.length ? pool.map(([q, ...ch]) => {
            const b = h("button", { class: "idea-q" }, h("span", {}, q), h("span", { class: "small muted" }, ch.join(" · ")));
            b.onclick = () => {
              const blank = qz.questions.find((x) => !x.choices.some((c) => c.trim()));
              if (blank) blank.q = q;
              else if (qz.questions.length >= 8) return toast("8 questions maximum");
              else qz.questions.push({ q, choices: ["", "", "", ""], answer: 0 });
              persist(); renderQs(); sfx.paper(); toast("Question ajoutée"); reroll();
            };
            return b;
          }) : [h("div", { class: "small muted" }, "Toutes les questions de ce thème sont déjà utilisées.")]));
      },
    });
    return h("div", { class: "ed-block" }, withTag ? tag("quiz", k) : null, ideas, lab("Titre"), field(qz, "title", ex.title), list, add);
  }

  function chrono(k, withTag = true) {
    const ex = EXAMPLES.CHRONO[k];
    D.chrono[k] ||= { title: "", events: [] };
    const ch = D.chrono[k];
    const ta = h("textarea", { class: "field", rows: ex.events.length + 1, placeholder: ex.events.join("\n"), style: { fontSize: "16px", marginTop: "6px" } });
    ta.value = (ch.events || []).join("\n");
    const count = h("div", { class: "small muted" });
    const upd = () => { ch.events = ta.value.split("\n").map((x) => x.trim()).filter(Boolean); count.textContent = `${ch.events.length} événement(s) — conseillé : ${ex.events.length}`; };
    ta.addEventListener("input", () => { upd(); persist(); });
    upd();
    const ideas = ideaPanel({
      label: "Idées d'événements",
      reroll: false,
      render(panel) {
        const has = new Set(ch.events.map((x) => x.toLowerCase()));
        panel.replaceChildren(
          h("div", { class: "small muted", style: { marginBottom: "6px" } }, "Touche un événement pour l'ajouter en bas de la liste, puis remets-le à sa place (du plus ancien au plus récent)."),
          ...Object.entries(CHRONO_IDEES).map(([g, list]) => h("div", { class: "mt" }, h("b", { class: "small" }, g),
            h("div", { class: "idea-chips" }, ...list.map((ev) => {
              const b = h("button", { class: "idea-chip" + (has.has(ev.toLowerCase()) ? " on" : "") }, ev);
              b.onclick = () => {
                if (has.has(ev.toLowerCase())) return;
                ta.value = (ta.value.trim() ? ta.value.replace(/\s+$/, "") + "\n" : "") + ev;
                ta.rows = Math.max(ta.rows, ta.value.split("\n").length + 1);
                upd(); persist(); has.add(ev.toLowerCase()); b.classList.add("on"); sfx.paper();
              };
              return b;
            })))));
      },
    });
    return h("div", { class: "ed-block" }, withTag ? tag("chrono", k) : null, ideas,
      lab("Titre"), field(ch, "title", ex.title),
      lab("Événements", "un par ligne, du PLUS ANCIEN au plus récent"), ta, count);
  }

  function photo(i) {
    const c = SCHEDULE.find((x) => x.game === "taquin" && x.opts?.set === i);
    const prev = h("div", { style: { width: "110px", height: "110px", flex: "0 0 auto", background: "#2a1d15 center/cover", border: "4px solid #fbf7ee", boxShadow: "0 3px 8px rgba(0,0,0,.4)", transform: `rotate(${i % 2 ? 3 : -3}deg)`, display: "grid", placeItems: "center", color: "var(--kraft)" } });
    const show = () => { prev.style.backgroundImage = photos[i] ? `url("${photos[i]}")` : ""; prev.replaceChildren(photos[i] ? "" : icon("appareil")); };
    show();
    const file = h("input", { type: "file", accept: "image/*", style: { display: "none" } });
    const pick = h("button", { class: "btn small ink" }, icon("appareil"), photos[i] ? "Changer" : "Choisir");
    const rm = h("button", { class: "link-btn", style: { color: "var(--red)" } }, "Retirer");
    pick.onclick = () => file.click();
    rm.onclick = () => { photos[i] = null; photoChanged[i] = true; show(); onPhoto(); };
    file.onchange = async () => {
      const f = file.files[0]; if (!f) return;
      pick.disabled = true;
      try { photos[i] = await squareJpeg(f); photoChanged[i] = true; show(); sfx.good(); onPhoto(); }
      catch { toast("Image illisible (essaie un JPG ou PNG)"); }
      pick.disabled = false;
    };
    const n = c ? c.opts.tune?.n || GAMES.taquin.cfg[c.level].n : 0;
    return h("div", { class: "ed-block", style: { display: "flex", gap: "14px", alignItems: "center" } }, prev,
      h("div", {}, h("b", { class: "small" }, `Photo ${i + 1}`), h("div", { class: "small muted" }, c ? `Puzzle n°${c.n} · ${frDate(c.day)} · ${n}×${n}` : ""), h("div", { class: "row mt" }, pick, rm), file));
  }

  return { field, lab, enigme, quiz, chrono, photo };
}

// Nettoyage avant enregistrement (QCM : on retire les choix vides et recale la bonne réponse)
function cleanData(D) {
  const clean = structuredClone(D);
  for (const q of Object.values(clean.quiz || {})) {
    q.questions = (q.questions || []).filter((x) => x.q && x.choices.filter(Boolean).length >= 2).map((x) => {
      const kept = x.choices.map((c, i) => ({ c: c.trim(), i })).filter((o) => o.c);
      const answer = Math.max(0, kept.findIndex((o) => o.i === x.answer));
      return { q: x.q.trim(), choices: kept.map((o) => o.c), answer };
    });
  }
  return clean;
}

const currentPhotos = () => [0, 1, 2].map((i) => (typeof PHOTOS[i] === "string" && PHOTOS[i].startsWith("data:") ? PHOTOS[i] : null));

// ---------- Modale « Personnaliser » pour une affaire perso ----------
export async function editPersoCase(c) {
  const kind = { enigme: "enigmes", quiz: "quiz", chrono: "chrono", taquin: "photo" }[c.game];
  if (!kind) return;
  const k = c.opts.set;
  const D = structuredClone(ctx.persoRaw || {});
  const photos = currentPhotos();
  const photoChanged = [false, false, false];
  const kit = makeKit(D, () => {}, photos, photoChanged);
  const body = kind === "enigmes" ? kit.enigme(k, false) : kind === "quiz" ? kit.quiz(k, false) : kind === "chrono" ? kit.chrono(k, false) : kit.photo(k);
  const ok = await modal({
    title: `Personnaliser · affaire n°${c.n}`,
    text: `${GAMES[c.game].name} du ${frDate(c.day, true)}`,
    body: h("div", { class: "perso-modal" }, body),
    dismiss: false,
    actions: [{ label: "Annuler", value: false, kind: "ghost" }, { label: "Enregistrer", value: true, kind: "ink" }],
  });
  if (!ok) return false;
  try {
    const clean = cleanData(D);
    if (kind === "photo") { if (photoChanged[k]) await backend.admin.savePhoto(k, photos[k]); }
    else await backend.admin.saveContent(clean);
    applyPerso(clean, photos);
    ctx.persoRaw = clean;
    // garder un éventuel brouillon de l'éditeur complet cohérent
    try {
      const dr = JSON.parse(localStorage.getItem(DRAFT));
      if (dr && kind !== "photo") { dr[kind] ||= {}; dr[kind][k] = D[kind][k]; localStorage.setItem(DRAFT, JSON.stringify(dr)); }
    } catch {}
    sfx.stamp();
    toast("Affaire personnalisée");
    return true;
  } catch (e) { console.error(e); toast("Erreur d'enregistrement : " + (e.code || e.message)); return false; }
}

// ---------- Import de textes (code JSON fourni par Claude) : tout passe par le brouillon, à relire avant « Enregistrer » ----------
function mergeImport(D, src) {
  const changes = [];
  for (const k of ["playerName", "senderName", "welcome"]) if (typeof src[k] === "string" && src[k].trim()) { D[k] = src[k]; changes.push({ playerName: "Surnom", senderName: "Signature", welcome: "Message d'accueil" }[k]); }
  if (src.final && typeof src.final === "object") { D.final = { ...(D.final || {}), ...src.final }; changes.push("Message du 8 mars"); }
  for (const [k, v] of Object.entries(src.enigmes || {})) { D.enigmes[k] = { ...(D.enigmes[k] || {}), ...v }; changes.push(`Énigme · ${label("enigme", k) || k}`); }
  for (const [k, v] of Object.entries(src.quiz || {})) { D.quiz[k] = v; changes.push(`Interrogatoire · ${label("quiz", k) || k}`); }
  for (const [k, v] of Object.entries(src.chrono || {})) { D.chrono[k] = v; changes.push(`Reconstitution · ${label("chrono", k) || k}`); }
  if (Array.isArray(src.mots)) { D.mots = src.mots; changes.push("Mots secrets"); }
  if (src.dossier && typeof src.dossier === "object") {
    D.dossier ||= {};
    for (const [k, v] of Object.entries(src.dossier)) { D.dossier[k] = v && typeof v === "object" && !Array.isArray(v) ? { ...(D.dossier[k] || {}), ...v } : v; changes.push(`Dossier 0803 · ${k}`); }
  }
  return changes;
}

function importBox(D, done) {
  const ta = h("textarea", { class: "field", rows: 5, placeholder: '{ "enigmes": { … }, "quiz": { … } }', style: { fontSize: "14px", fontFamily: "monospace", marginTop: "6px" } });
  const go = h("button", { class: "btn small ink mt" }, "Importer dans le brouillon");
  go.onclick = async () => {
    let src;
    try { src = JSON.parse(ta.value.trim().replace(/^```(json)?|```$/g, "")); } catch { return toast("Code illisible : copie-le en entier"); }
    const copy = structuredClone(D);
    const changes = mergeImport(copy, src);
    if (!changes.length) return toast("Rien à importer");
    const ok = await modal({ title: "Importer ?", body: h("div", {}, h("p", { class: "small" }, "Ces éléments seront remplacés dans le brouillon (rien n'est enregistré tant que tu n'as pas cliqué sur « Enregistrer le dossier ») :"), h("ul", { class: "small" }, ...changes.map((c) => h("li", {}, c)))), actions: [{ label: "Annuler", value: false, kind: "ghost" }, { label: "Importer", value: true, kind: "ink" }] });
    if (!ok) return;
    mergeImport(D, src);
    sfx.stamp(); toast("Importé : relis puis enregistre");
    done();
  };
  return h("details", { class: "paper", style: { marginBottom: "12px" } },
    h("summary", { style: { cursor: "pointer", fontFamily: "var(--f-type)" } }, "Importer des textes (code fourni par Claude)"),
    h("p", { class: "small muted" }, "Colle le code reçu dans la conversation. Il remplit le brouillon : relis chaque partie, puis « Enregistrer le dossier »."), ta, go);
}

export function renderEditor(root) {
  const saved = ctx.persoRaw || {};
  let draft = null;
  try { draft = JSON.parse(localStorage.getItem(DRAFT)); } catch {}
  const D = structuredClone(draft || saved);
  D.enigmes ||= {}; D.quiz ||= {}; D.chrono ||= {}; D.final ||= {};
  const photos = currentPhotos();
  const photoChanged = [false, false, false];

  const persistDraft = () => { localStorage.setItem(DRAFT, JSON.stringify(D)); progress(); };

  root.append(topbar({ back: "#/admin", title: "Dossier perso" }));
  root.append(h("a", { class: "btn block ink", href: "#/admin/dossier", style: { marginBottom: "12px" } }, icon("empreinte", "", true), "Dossier 0803 · photos des pièces, bandes audio, coups de pouce"));
  root.append(importBox(D, () => { localStorage.setItem(DRAFT, JSON.stringify(D)); ctx.rerender?.(); }));
  const prog = h("div", { class: "g-msg", style: { color: "var(--kraft)" } });
  root.append(h("div", { class: "paper" },
    h("div", { class: "hand" }, "Remplis le dossier de ta suspecte préférée"),
    h("p", { class: "small", style: { lineHeight: 1.6 } }, "Tout est enregistré dans Firestore et remplace les exemples. Un brouillon est gardé automatiquement sur ce téléphone tant que tu n'as pas cliqué sur « Enregistrer »."),
    draft ? h("p", { class: "small", style: { color: "var(--red)" } }, "Brouillon non enregistré restauré.") : null),
    prog);

  const kit = makeKit(D, persistDraft, photos, photoChanged, () => progress());
  const { field, lab } = kit;
  const section = (title, ico, ...kids) => {
    const d = h("details", { class: "folder", "data-tab": title.toUpperCase(), style: { marginTop: "34px" } },
      h("summary", { style: { cursor: "pointer", listStyle: "none", display: "flex", alignItems: "center", gap: "10px", fontFamily: "var(--f-stamp)", fontSize: "22px", letterSpacing: ".06em" } }, icon(ico, "", true), title, h("span", { class: "sec-state small", style: { marginLeft: "auto", fontFamily: "var(--f-type)", fontSize: "12px" } })),
      h("div", { class: "paper mt" }, ...kids));
    d.addEventListener("toggle", () => {
      if (!d.open) return;
      sfx.paper();
      d.querySelectorAll("textarea").forEach((t) => { t.style.height = "auto"; t.style.height = t.scrollHeight + 4 + "px"; });
    });
    return d;
  };

  // ---------- 1. Identité ----------
  const sId = section("Identité", "empreinte",
    lab("Son surnom", "affiché « À l'attention de … »"), field(D, "playerName", "ex : Ma Choupette"),
    lab("Ta signature", "en bas des messages"), field(D, "senderName", "ex : Ton commissaire préféré"),
    lab("Message d'accueil", "affiché avant le 25 décembre"), field(D, "welcome", "Agent, votre mission commence…", { area: true, rows: 4 }));

  // ---------- 2-5. Énigmes, interrogatoires, reconstitutions, photos ----------
  const sEn = section("Énigmes", "question", ...Object.keys(EXAMPLES.ENIGMES).map((k) => kit.enigme(k)));
  const sQz = section("Interrogatoires", "lampe", h("p", { class: "small muted" }, "QCM sur vous deux. Les questions sont des suggestions : réécris-les comme tu veux ou clique « Autre question ». Une question sans au moins 2 réponses remplies est ignorée. L'ordre des réponses est mélangé à l'affichage."), ...Object.keys(EXAMPLES.QUIZ).map((k) => kit.quiz(k)));
  const sCh = section("Reconstitutions", "pellicule", ...Object.keys(EXAMPLES.CHRONO).map((k) => kit.chrono(k)));
  const sPh = section("Photos (puzzles)", "appareil", h("p", { class: "small muted" }, "Recadrées automatiquement en carré (centre de l'image). Choisis des photos où le sujet est au centre et assez contrasté : la n°3 sera découpée en 25 cases (5×5)."), ...[0, 1, 2].map((i) => kit.photo(i)));

  // ---------- 6. Mots ----------
  const motsTa = h("textarea", { class: "field", rows: 4, placeholder: "BISOUS, VENISE, TIRAMISU…", style: { fontSize: "16px", marginTop: "6px", textTransform: "uppercase" } });
  motsTa.value = (D.mots || []).join(", ");
  const motsInfo = h("div", { class: "small muted" });
  const updMots = () => {
    const all = motsTa.value.split(/[\s,;]+/).map((w) => w.normalize("NFD").replace(/[^A-Za-z]/g, "").toUpperCase()).filter(Boolean);
    D.mots = all.filter((w) => w.length >= 5 && w.length <= 8);
    const bad = all.filter((w) => w.length < 5 || w.length > 8);
    motsInfo.textContent = `${D.mots.length} mot(s) valide(s)` + (bad.length ? ` · ignorés (5 à 8 lettres requis) : ${bad.join(", ")}` : "");
  };
  motsTa.addEventListener("input", () => { updMots(); persistDraft(); });
  updMots();
  const sMots = section("Mots secrets", "lettres", h("p", { class: "small muted" }, "Utilisés pour « Le mot de passe », les anagrammes et les messages chiffrés. Surnoms, villes, plats, noms d'animaux… 5 à 8 lettres, accents retirés automatiquement. Vise 15-20 mots."), motsTa, motsInfo);

  // ---------- 7. Final ----------
  const sFin = section("Message du 8 mars", "coeur",
    lab("Titre"), field(D.final, "title", EXAMPLES.FINAL_MESSAGE.title),
    lab("Message", "révélé le 8 mars à l'ouverture du coffre"), field(D.final, "text", EXAMPLES.FINAL_MESSAGE.text, { area: true, rows: 6 }));

  root.append(sId, sEn, sQz, sCh, sPh, sMots, sFin);

  // ---------- Progression ----------
  function progress() {
    const done = {
      Identité: !!(D.playerName && D.welcome),
      Énigmes: Object.values(D.enigmes).filter((e) => e.text && e.answers?.length).length + "/" + Object.keys(EXAMPLES.ENIGMES).length,
      Interrogatoires: Object.values(D.quiz).filter((q) => q.questions.filter((x) => x.q && x.choices.filter(Boolean).length >= 2).length >= 3).length + "/" + Object.keys(EXAMPLES.QUIZ).length,
      Reconstitutions: Object.values(D.chrono).filter((c) => c.events?.length >= 3).length + "/" + Object.keys(EXAMPLES.CHRONO).length,
      Photos: photos.filter(Boolean).length + "/3",
      Mots: (D.mots || []).length,
      Final: !!D.final.text,
    };
    prog.textContent = Object.entries(done).map(([k, v]) => `${k} ${v === true ? "✓" : v === false ? "…" : v}`).join("  ·  ");
    const secs = [sId, sEn, sQz, sCh, sPh, sMots, sFin];
    const vals = [done.Identité, done.Énigmes, done.Interrogatoires, done.Reconstitutions, done.Photos, done.Mots + " mots", done.Final];
    secs.forEach((s, i) => { const v = vals[i]; const el = s?.querySelector(".sec-state"); if (el) el.textContent = v === true ? "complet" : v === false ? "à remplir" : v; });
  }
  progress();

  // ---------- Enregistrer ----------
  const save = h("button", { class: "btn block pulse" }, icon("tampon", "", true), "Enregistrer le dossier");
  save.onclick = async () => {
    save.disabled = true;
    const clean = cleanData(D);
    try {
      await backend.admin.saveContent(clean);
      for (let i = 0; i < 3; i++) if (photoChanged[i]) await backend.admin.savePhoto(i, photos[i]);
      photoChanged.fill(false);
      applyPerso(clean, photos);
      ctx.persoRaw = clean;
      localStorage.removeItem(DRAFT);
      sfx.stamp(); confetti(50);
      toast("Dossier enregistré !");
    } catch (e) { console.error(e); toast("Erreur d'enregistrement : " + (e.code || e.message)); }
    save.disabled = false;
  };
  root.append(h("div", { class: "ed-save" }, save));
}
