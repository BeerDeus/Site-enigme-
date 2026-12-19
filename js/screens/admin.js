import { h, today, realToday, frDateShort, euros, stars } from "../util.js";
import { icon } from "../icons.js";
import { toast, modal, confirmBox, confetti } from "../fx.js";
import { sfx, sound } from "../sfx.js";
import { sirenFlash } from "../decor.js";
import { caseIntro, showResult } from "./case.js";
import { sealedCard, ceremonyCard } from "./home.js";
import { tuneMeta } from "../games/tune.js";
import { applyTuning } from "../schedule.js";
import { BASE_POT, LEVEL_NAMES } from "../config.js";
import { GAMES } from "../games/index.js";
import { ctx, caseInfo, stats, SCHEDULE, todayCase } from "../logic.js";
import { backend } from "../backend.js";
const admin = new Proxy({}, { get: (_, k) => backend.admin[k] });
import { topbar } from "./common.js";
import { editPersoCase } from "./editor.js";
import { activityPanel } from "./activity.js";
import { checkupPanel } from "./checkup.js";

export function renderAdmin(root) {
  const S = ctx.realState;
  const st = stats(S);
  const T = ctx.state, tst = stats(T);
  root.append(topbar({ title: "Admin" }));

  // ---------- Résumé ----------
  root.append(h("div", { class: "paper" },
    h("h2", { class: "h-stamp", style: { fontSize: "28px" } }, "Sa partie"),
    h("div", { class: "grid mt", style: { gridTemplateColumns: "1fr 1fr" } },
      kv("Étoiles (ce qu'elle voit)", stars(S.pot - BASE_POT)),
      kv("Cagnotte réelle", euros(S.pot)),
      kv("Max théorique", euros(st.maxPot)),
      kv("Gains jeux", euros(S.gains)),
      kv("Ajustements", euros(S.adj)),
      kv("Bonus parfait", S.bonus ? "+" + euros(S.bonus) : "—"),
      kv("Résolues", `${st.solved}/${st.total}`),
      kv("Ouvertes à date", `${st.available}`)),
    h("p", { class: "small muted" }, `Base cachée (révélée le 8 mars) : ${euros(BASE_POT)} · 1 ★ = 1 € · Date réelle : ${realToday()} · Date affichée : ${today()}`)));

  // ---------- Activité (en direct) ----------
  const act = activityPanel();
  root.append(act.el);

  // ---------- Vérification du contenu ----------
  root.append(checkupPanel());

  // ---------- Parcours test ----------
  const resetTest = h("button", { class: "btn small" }, icon("rafraichir"), "Remettre à zéro");
  resetTest.onclick = async () => {
    if (!(await confirmBox("Toutes tes affaires de test redeviennent non résolues et ta cagnotte de test revient à " + euros(BASE_POT) + ".", { title: "Recommencer le parcours test ?", ok: "Remettre à zéro", danger: true }))) return;
    await admin.resetAllTest();
    for (const k of Object.keys(localStorage)) if (k.startsWith("game:") || k.startsWith("lastPot:")) localStorage.removeItem(k);
    toast("Parcours test remis à zéro");
  };
  root.append(h("div", { class: "paper mt" },
    h("h3", { class: "h-type" }, "Ton parcours test"),
    h("p", { class: "small muted" }, "Quand tu joues en admin, tout est enregistré ici comme pour elle (essais, primes, retards, animation de la cagnotte), mais dans une cagnotte séparée : la sienne n'est jamais touchée."),
    h("div", { class: "grid", style: { gridTemplateColumns: "1fr 1fr" } }, kv("Cagnotte test", euros(T.pot)), kv("Résolues", `${tst.solved}/${tst.total}`)),
    h("div", { class: "row mt" }, h("a", { class: "btn small ink", href: "#/" }, icon("dossier"), "Jouer"), resetTest)));

  // ---------- Date simulée ----------
  const dateIn = h("input", { class: "field", type: "date", value: today() });
  const setD = h("button", { class: "btn small ink" }, "Simuler");
  const resetD = h("button", { class: "btn small dark" }, "Date réelle");
  setD.onclick = () => { sessionStorage.setItem("simDay", dateIn.value); toast("Date simulée : " + dateIn.value); ctx.rerender(); };
  resetD.onclick = () => { sessionStorage.removeItem("simDay"); ctx.rerender(); };
  root.append(h("div", { class: "paper mt" },
    h("h3", { class: "h-type" }, "Voyager dans le temps"),
    h("p", { class: "small muted" }, "Change la date vue par TOI (admin) pour prévisualiser l'accueil. Ne change rien pour elle."),
    h("div", { class: "row" }, dateIn, setD, resetD)));

  // ---------- Ajustements ----------
  const amt = h("input", { class: "field", type: "number", step: "0.5", placeholder: "± ★ (= €)" });
  const lbl = h("input", { class: "field", placeholder: "Motif (ex : bonus sourire)" });
  const add = h("button", { class: "btn small" }, "Ajouter");
  add.onclick = async () => {
    const v = parseFloat(amt.value);
    if (!v) return toast("Montant invalide");
    try { await admin.addAdjustment(v, lbl.value || "Ajustement"); amt.value = lbl.value = ""; toast("Ajustement ajouté"); } catch (e) { toast("Erreur : " + e.code); }
  };
  const adjList = h("div", { class: "mt" }, S.adjustments.length ? S.adjustments.map((a) => {
    const del = h("button", { class: "link-btn", style: { color: "var(--red)" } }, "Suppr.");
    del.onclick = async () => { if (await confirmBox(`« ${a.label} » (${euros(a.amount)})`, { title: "Supprimer l'ajustement ?", ok: "Supprimer", danger: true })) await admin.removeAdjustment(a.id); };
    return h("div", { class: "row small", style: { borderBottom: "1px dashed rgba(0,0,0,.2)", padding: "4px 0" } }, h("span", {}, a.label), h("b", { style: { flex: "0 0 auto" } }, (a.amount > 0 ? "+" : "") + euros(a.amount)), del);
  }) : h("div", { class: "small muted" }, "Aucun ajustement."));
  root.append(h("div", { class: "paper mt" }, h("h3", { class: "h-type" }, "Bonus / malus manuels"), h("div", { class: "row" }, amt, lbl, add), adjList));

  // ---------- Accès rapides ----------
  root.append(h("div", { class: "paper mt" },
    h("h3", { class: "h-type" }, "Raccourcis"),
    h("div", { class: "row mt" }, h("a", { class: "btn small ink", href: "#/admin/perso" }, icon("dossier", "", true), "Dossier perso"),
      h("a", { class: "btn small", href: "#/admin/dossier" }, icon("empreinte", "", true), "Dossier 0803 · photos, bandes, coups de pouce"),
      h("a", { class: "btn small", href: "#/admin/boite" }, icon("coffre", "", true), "Boîte de Noël · aperçu 3D"))));

  // ---------- Galerie d'animations (aperçus, rien n'est enregistré) ----------
  root.append(animGallery());

  // ---------- Compte modo ----------
  const resetModo = h("button", { class: "btn small dark" }, icon("rafraichir"), "Remettre son parcours à zéro");
  resetModo.onclick = async () => {
    if (!(await confirmBox("Toutes les affaires jouées par le compte modo redeviennent non résolues.", { title: "Parcours modo à zéro ?", ok: "Remettre à zéro", danger: true }))) return;
    try { await admin.resetModo(); toast("Parcours modo remis à zéro"); } catch (e) { toast("Erreur : " + (e.code || e.message)); }
  };
  // Mot de passe modo + comptes ajoutés par mot de passe
  const codeIn = h("input", { class: "field", placeholder: "Mot de passe modo", autocomplete: "off", autocapitalize: "off" });
  const saveCode = h("button", { class: "btn small ink" }, "Enregistrer");
  admin.getModoCode?.().then((c) => (codeIn.value = c || "")).catch(() => {});
  saveCode.onclick = async () => {
    const v = codeIn.value.trim();
    if (v.length < 3) return toast("3 caractères minimum");
    try { await admin.setModoCode(v); toast("Mot de passe modo enregistré"); } catch (e) { toast("Erreur : " + (e.code || e.message)); }
  };
  const modoList = h("div", { class: "small mt" }, "Chargement…");
  const loadModos = () => admin.listModos?.().then((l) => modoList.replaceChildren(...(l.length ? l.map((m) => {
    const del = h("button", { class: "link-btn", style: { color: "var(--red)" } }, "Retirer");
    del.onclick = async () => { if (await confirmBox(`${m.email || m.uid} ne pourra plus entrer (sauf en redonnant le mot de passe).`, { title: "Retirer ce modo ?", ok: "Retirer", danger: true })) { await admin.removeModo(m.uid); loadModos(); } };
    return h("div", { class: "row", style: { borderBottom: "1px dashed rgba(0,0,0,.2)", padding: "4px 0" } }, h("span", {}, m.email || m.uid), del);
  }) : [h("span", { class: "muted" }, "Aucun compte ajouté par mot de passe.")]))).catch(() => modoList.replaceChildren(h("span", { class: "muted" }, "Liste indisponible.")));
  loadModos();
  root.append(h("div", { class: "paper mt" },
    h("h3", { class: "h-type" }, "Compte modo"),
    h("p", { class: "small muted" }, "Il voit l'app exactement comme elle, joue sur son propre parcours (cagnotte séparée) et peut changer la date affichée depuis l'accueil. Aucun droit admin."),
    h("p", { class: "small" }, "N'importe quel compte Google qui n'est pas reconnu peut devenir modo en donnant ce mot de passe (tous les modos partagent le même parcours) :"),
    h("div", { class: "row" }, codeIn, saveCode),
    modoList,
    h("div", { class: "mt" }, resetModo)));

  // ---------- Contenu perso à compléter ----------
  const todos = SCHEDULE.filter((c) => GAMES[c.game].perso?.(c.opts)?.todo);
  root.append(h("div", { class: "paper mt" },
    h("h3", { class: "h-type" }, "Contenu perso"),
    todos.length
      ? h("p", { class: "small" }, h("span", { class: "tag todo" }, "À FAIRE"), ` ${todos.length} affaire(s) utilisent encore du contenu d'exemple : `, todos.map((c) => `${frDateShort(c.day)} (${c.opts.set})`).join(", "), ". À remplir dans « Dossier perso ».")
      : h("p", { class: "small" }, h("span", { class: "tag ok" }, "OK"), " Tout le contenu perso est renseigné.")));

  // ---------- Calendrier ----------
  const now = today();
  const table = h("table", { class: "admin-table" },
    h("tr", {}, h("th", {}, "N°"), h("th", {}, "Date"), h("th", {}, "Jeu"), h("th", {}, "Niv."), h("th", {}, "État"), h("th", {}, "")));
  SCHEDULE.forEach((c) => {
    const x = caseInfo(c, S);
    const g = GAMES[c.game];
    const p = x.prog;
    const state = p
      ? h("span", {}, h("span", { class: "tag " + (p.success ? "ok" : "ko") }, p.success ? euros(p.gain) : "×"), ` ${p.attempts} ess.${p.open ? " (en cours)" : ""}${p.late ? " · retard" : ""}`)
      : h("span", { class: "muted" }, x.locked ? "—" : "à faire");
    const tunedTag = c.opts.tune ? h("span", { class: "tag todo", style: { marginLeft: "4px", background: "#2f5d8a" } }, "réglé") : null;
    const menu = h("button", { class: "btn-gerer" }, icon("engrenage"), "Gérer");
    menu.onclick = () => actions(c, x);
    table.append(h("tr", { class: c.day === now ? "today-row" : "" },
      h("td", {}, c.n), h("td", {}, frDateShort(c.day)),
      h("td", {}, g.name, g.perso ? (g.perso(c.opts)?.todo ? h("span", { class: "tag todo", style: { marginLeft: "4px" } }, "perso") : h("span", { class: "tag ok", style: { marginLeft: "4px" } }, "perso ✓")) : null, tunedTag),
      h("td", { title: LEVEL_NAMES[c.level] }, `${c.level} · ${euros(c.reward)}`),
      h("td", {}, state), h("td", {}, menu)));
  });
  root.append(h("div", { class: "paper mt", style: { overflowX: "auto" } }, h("h3", { class: "h-type" }, "Calendrier des affaires"), h("p", { class: "small muted mb" }, "La colonne « État » montre SA progression. « Gérer » agit sur sa partie, sauf mention « test »."), table));

  // ---------- Export ----------
  const exp = h("button", { class: "btn small dark mt" }, "Exporter les données (JSON)");
  exp.onclick = async () => {
    const data = await admin.exportAll();
    const a = h("a", { href: URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })), download: "operation-8-mars.json" });
    a.click();
  };
  root.append(h("div", { class: "center" }, exp));
  return act.stop;
}

function kv(k, v) {
  return h("div", { class: "stat" }, h("div", { class: "k" }, k), h("div", { class: "v", style: { fontSize: "22px" } }, v));
}

async function actions(c, x) {
  const g = GAMES[c.game];
  const choice = await modal({
    title: `Affaire n°${c.n} · ${frDateShort(c.day)}`,
    text: `${g.name} · niveau ${c.level} (${LEVEL_NAMES[c.level]}) · prime ${euros(c.reward)}`,
    dismiss: null,
    body: (close) => h("div", { class: "modal-menu" },
      ...[
        g.perso || c.game === "taquin" ? ["perso", c.game === "taquin" ? "Personnaliser (photo du puzzle)" : "Personnaliser (questions, textes…)", "plume", ""] : null,
        g.cfg ? ["tune", "Réglages du jeu (durées, difficulté…)", "engrenage", "ink"] : null,
        ["test", "Tester l'affaire", "loupe", "ink"],
        ["win", `La marquer résolue (prime pleine ${euros(c.reward)})`, "check", "dark"],
        ["tries", "Fixer son nombre d'essais", "registre", "dark"],
        ctx.state?.progress?.[c.day] ? ["resetTest", "Remettre à zéro mon test de cette affaire", "rafraichir", "dark"] : null,
        ["reset", "Réinitialiser SA progression", "rafraichir", ""],
      ].filter(Boolean).map(([v, label, ico, kind]) => {
        const b = h("button", { class: "btn small " + kind }, icon(ico), label);
        b.onclick = () => close(v);
        return b;
      })),
    actions: [{ label: "Fermer", value: null, kind: "ghost" }],
  });
  try {
    if (choice === "tune") await tuneCase(c);
    else if (choice === "perso") {
      if (await editPersoCase(c)) {
        if (ctx.state?.progress?.[c.day]) {
          await admin.resetTest(c.day);
          for (const k of Object.keys(localStorage)) if (k.startsWith(`game:${c.day}:`)) localStorage.removeItem(k);
          toast("Affaire personnalisée · ton test de cette affaire est remis à zéro");
        }
        ctx.rerender?.();
      }
    }
    else if (choice === "test") location.hash = `#/affaire/${c.day}`;
    else if (choice === "resetTest") { await admin.resetTest(c.day); for (const k of Object.keys(localStorage)) if (k.startsWith(`game:${c.day}:`)) localStorage.removeItem(k); toast("Affaire de test remise à zéro"); }
    else if (choice === "reset") {
      if (await confirmBox("Les essais et la prime de cette affaire seront effacés.", { title: "Réinitialiser ?", ok: "Réinitialiser", danger: true })) { await admin.reset(c.day); toast("Réinitialisée"); }
    } else if (choice === "win") {
      await admin.set(c.day, { attempts: Math.max(1, x.attempts), open: false, success: true, gain: c.reward, late: false, score: "validé par l'admin" }); toast("Marquée résolue");
    } else if (choice === "tries") {
      const inp = h("input", { class: "field", type: "number", min: 0, max: 99, value: x.attempts, autofocus: true, style: { fontSize: "18px", marginTop: "8px" } });
      const n = await modal({
        title: "Nombre d'essais utilisés", body: inp, dismiss: null,
        actions: [{ label: "Annuler", value: null, kind: "ghost" }, { label: "Valider", kind: "ink", validate: () => { const v = parseInt(inp.value, 10); return isNaN(v) || v < 0 ? (toast("Nombre invalide"), false) : v; } }],
      });
      if (n != null) { await admin.set(c.day, { attempts: n, open: false, success: x.won, gain: x.prog?.gain || 0, late: !!x.prog?.late, score: x.prog?.score || "" }); toast("Mis à jour"); }
    }
  } catch (e) { toast("Erreur : " + (e.code || e.message)); }
}

// Réglages fins d'une affaire : valeurs du niveau modifiables une à une
async function tuneCase(c) {
  const g = GAMES[c.game];
  const base = g.cfg[c.level];
  const cur = { ...(ctx.tuning?.[c.day] || {}) };
  const rows = [];
  const grid = h("div", { class: "tune-grid" });
  for (const [key, def] of Object.entries(base)) {
    if (typeof def !== "number" && typeof def !== "boolean") continue;
    const m = tuneMeta(c.game, key);
    const scale = m.s || 1;
    const show = (v) => (typeof v === "boolean" ? (v ? "oui" : "non") : +(v / scale).toFixed(2) + (m.unit ? " " + m.unit : ""));
    const row = h("label", { class: "tune-row" });
    let inp;
    if (typeof def === "boolean") {
      inp = h("input", { type: "checkbox" }); inp.checked = key in cur ? cur[key] : def;
    } else {
      inp = h("input", { class: "field", type: "number", inputmode: "decimal", step: m.step ?? 1, min: m.min, max: m.max });
      inp.value = +((key in cur ? cur[key] : def) / scale).toFixed(2);
    }
    const mark = () => row.classList.toggle("changed", read() !== undefined);
    const read = () => {
      if (typeof def === "boolean") return inp.checked === def ? undefined : inp.checked;
      const v = parseFloat(String(inp.value).replace(",", "."));
      if (isNaN(v)) return undefined;
      const val = Math.round(v * scale * 100) / 100;
      return val === def ? undefined : val;
    };
    inp.addEventListener("input", mark); inp.addEventListener("change", mark);
    const infoTxt = m.info ? h("div", { class: "tune-info", hidden: true }, m.info) : null;
    const iBtn = m.info ? h("button", { class: "i-btn", type: "button", "aria-label": "Explication" }, "i") : null;
    if (iBtn) iBtn.onclick = (e) => { e.preventDefault(); infoTxt.hidden = !infoTxt.hidden; iBtn.classList.toggle("on", !infoTxt.hidden); };
    row.append(h("span", {}, h("b", {}, m.label + (m.unit ? ` (${m.unit})` : "")), iBtn, h("span", { class: "def" }, `par défaut : ${show(def)}`)), inp);
    grid.append(row);
    if (infoTxt) grid.append(infoTxt); rows.push({ key, read, inp, def, scale, m }); mark();
  }
  const resetBtn = h("button", { class: "link-btn" }, "Tout remettre par défaut");
  resetBtn.onclick = () => rows.forEach((r) => { if (typeof r.def === "boolean") r.inp.checked = r.def; else r.inp.value = +(r.def / r.scale).toFixed(2); r.inp.dispatchEvent(new Event("input")); });
  const res = await modal({
    title: `Réglages · ${g.name}`,
    text: `Affaire n°${c.n} du ${frDateShort(c.day)} · base : niveau ${c.level} (${LEVEL_NAMES[c.level]}). Seules les valeurs modifiées sont enregistrées (en rouge). La prime ne change pas.`,
    body: h("div", {}, grid, h("div", { class: "mt", style: { textAlign: "right" } }, resetBtn)),
    dismiss: null,
    actions: [{ label: "Annuler", value: null, kind: "ghost" }, { label: "Enregistrer", kind: "ink", validate: () => {
      const out = {};
      for (const r of rows) {
        const v = r.read();
        if (v === undefined) continue;
        if (typeof v === "number" && ((r.m.min != null && v / r.scale < r.m.min) || (r.m.max != null && v / r.scale > r.m.max))) { toast(`${r.m.label} : entre ${r.m.min} et ${r.m.max}`); return false; }
        out[r.key] = v;
      }
      return out;
    } }],
  });
  if (!res) return;
  const days = { ...(ctx.tuning || {}) };
  if (Object.keys(res).length) days[c.day] = res; else delete days[c.day];
  await backend.admin.saveTuning(days);
  ctx.tuning = days; applyTuning(days);
  // le jeu a changé : l'affaire de test redevient non résolue
  if (ctx.state?.progress?.[c.day]) {
    await admin.resetTest(c.day);
    for (const k of Object.keys(localStorage)) if (k.startsWith(`game:${c.day}:`)) localStorage.removeItem(k);
    toast("Réglages enregistrés · ton affaire de test est remise à zéro");
    return ctx.rerender?.();
  }
  toast(Object.keys(res).length ? "Réglages enregistrés" : "Réglages par défaut rétablis");
  ctx.rerender?.();
}

// ======================================================
//  Galerie d'animations
// ======================================================
function previewOverlay(build) {
  const timers = [];
  const close = h("button", { class: "btn small dark preview-close" }, icon("croix"), "Fermer");
  const inner = h("div", { class: "preview-inner" });
  const ov = h("div", { class: "overlay preview-ov" }, inner);
  inner.append(build(timers), close);
  close.onclick = () => { timers.forEach(clearInterval); ov.remove(); };
  document.body.append(ov);
}

function animGallery() {
  const S = ctx.realState || ctx.state;
  const sample = () => todayCase(today()) || SCHEDULE.find((c) => c.day >= today()) || SCHEDULE[0];
  const finale = SCHEDULE[SCHEDULE.length - 1];
  const items = [
    ["Ouverture d'un dossier", "dossier", "Le dossier glisse, se fait tamponner, la ficelle se déroule et il s'ouvre.", () => { const c = sample(); caseIntro(c, GAMES[c.game], { ...caseInfo(c, ctx.state), won: false, locked: false }, true); }],
    ["Dossier déjà résolu", "tampon", "Version courte avec le tampon vert « Résolu ».", () => { const c = sample(); caseIntro(c, GAMES[c.game], { won: true }, true); }],
    ["Affaire résolue", "trophee", "Tampon, prime qui compte, étoiles qui tombent dans le bocal.", () => showResult({ c: sample(), win: true, score: "aperçu", gain: 6, attempt: 1, oldPot: ctx.state.pot, preview: true })],
    ["Échec", "sablier", "Tampon rouge et carte qui tremble.", () => showResult({ c: sample(), win: false, score: "aperçu", gain: 0, attempt: 2, oldPot: ctx.state.pot, preview: true })],
    ["Finale réussie", "cadenas", "Le coffre part sous scellés chez le juge (1er mars).", () => showResult({ c: finale, win: true, score: "aperçu", gain: 15, attempt: 1, oldPot: ctx.state.pot, preview: true })],
    ["Étoiles dans le bocal", "etoile", "L'animation de l'accueil quand elle revient avec des gains.", () => { sessionStorage.setItem("potAnimFrom", String(Math.max(0, ctx.state.pot - 7.5))); location.hash = "#/"; }],
    ["Coffre sous scellés", "registre", "L'accueil du 2 au 7 mars, compte à rebours compris.", () => previewOverlay((t) => sealedCard(today() < "2027-03-02" ? "2027-03-02" : today(), t))],
    ["Cérémonie du 8 mars", "coffre", "Total en étoiles, bulletin de paie, ouverture du coffre en € et ton message final (avec SA cagnotte actuelle).", () => previewOverlay(() => ceremonyCard(S, stats(S)))],
    ["Gyrophare", "eclair", "Le flash rouge/bleu qui passe de temps en temps.", () => sirenFlash()],
    ["Confettis", "etoile", "La pluie de confettis des grandes victoires.", () => { sfx.win(); confetti(160); }],
  ];
  const grid = h("div", { class: "anim-grid" });
  for (const [label, ic, info, run] of items) {
    const b = h("button", { class: "anim-btn" }, icon(ic, "", true), h("b", {}, label), h("span", {}, info));
    b.onclick = () => { sound.unlock(); run(); };
    grid.append(b);
  }
  return h("div", { class: "paper mt" },
    h("h3", { class: "h-type" }, "Animations"),
    h("p", { class: "small muted" }, "Aperçus : rien n'est enregistré, ni chez toi ni chez elle."),
    grid);
}
