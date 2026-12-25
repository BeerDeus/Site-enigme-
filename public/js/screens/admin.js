import { h, today, frDateShort, euros, stars } from "../util.js";
import { icon } from "../icons.js";
import { toast, modal, confirmBox, confetti } from "../fx.js";
import { sfx, sound } from "../sfx.js";
import { LETTERS, letterFor, openLetter } from "../letters.js";
import { birthdayCard, weekCard } from "../birthday.js";
import { sirenFlash } from "../decor.js";
import { caseIntro, showResult } from "./case.js";
import { sealedCard, ceremonyCard } from "./home.js";
import { tuneMeta } from "../games/tune.js";
import { applyTuning } from "../schedule.js";
import { LEVEL_NAMES } from "../config.js";
import { GAMES } from "../games/index.js";
import { ctx, caseInfo, stats, SCHEDULE, todayCase, setHomeView } from "../logic.js";
import { backend } from "../backend.js";
const admin = new Proxy({}, { get: (_, k) => backend.admin[k] });
import { topbar } from "./common.js";
import { editPersoCase } from "./editor.js";
import { activityPanel } from "./activity.js";
import { checkupPanel } from "./checkup.js";
import { boostPanel } from "./dossier-admin.js";
import { fold, linkCard } from "./admin-ui.js";

const TABS = [["suivi", "Suivi", "oeil"], ["affaires", "Affaires", "dossier"], ["contenu", "Contenu", "plume"], ["outils", "Outils", "engrenage"]];

export function renderAdmin(root) {
  root.append(topbar({ back: "#/", title: "Admin" }));
  const nav = h("div", { class: "ad-tabs", role: "tablist" });
  const body = h("div", { class: "ad-body" });
  root.append(nav, body);
  let stop = null;
  const show = (t) => {
    stop?.(); stop = null;
    sessionStorage.setItem("adminTab", t);
    nav.querySelectorAll("button").forEach((b) => { const on = b.dataset.t === t; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); });
    body.replaceChildren();
    stop = { suivi: tabLive, affaires: tabCases, contenu: tabContent, outils: tabTools }[t](body) || null;
  };
  for (const [t, label, ic] of TABS) {
    const b = h("button", { "data-t": t, role: "tab" }, icon(ic), h("span", {}, label));
    b.onclick = () => { sfx.click(); show(t); };
    nav.append(b);
  }
  const last = sessionStorage.getItem("adminTab");
  show(TABS.some(([t]) => t === last) ? last : "suivi");
  return () => stop?.();
}

// ---------- Suivi : sa partie, en direct ----------
function tabLive(root) {
  const S = ctx.realState;
  const act = activityPanel();
  const tel = boostPanel();
  root.append(act.el,
    fold("telegramme", "Envoyer un télégramme", "", () => tel.el),
    fold("cagnotte", "Cagnotte et bonus", euros(S.pot), () => potPanel(S)));
  root.append(act.more);
  return () => { act.stop(); tel.stop(); };
}

function potPanel(S) {
  const st = stats(S);
  const amt = h("input", { class: "field", type: "number", step: "0.5", placeholder: "± ★ (= €)" });
  const lbl = h("input", { class: "field", placeholder: "Motif (ex : bonus sourire)" });
  const add = h("button", { class: "btn small" }, "Ajouter");
  add.onclick = async () => {
    const v = parseFloat(amt.value);
    if (!v) return toast("Montant invalide");
    try { await admin.addAdjustment(v, lbl.value || "Ajustement"); amt.value = lbl.value = ""; toast("Ajustement ajouté"); } catch (e) { toast("Erreur : " + (e.code || e.message)); }
  };
  const line = (k, v, extra) => h("div", { class: "ad-line" }, h("span", {}, k), h("b", {}, v), extra);
  return [
    line("Étoiles (ce qu'elle voit)", stars(S.pot)),
    line("Soit, pour chacun des 7 cadeaux (8 → 14 mars)", euros(S.pot / 7)),
    S.bonus ? line("Bonus dossier parfait", "+" + euros(S.bonus)) : null,
    ...S.adjustments.map((a) => {
      const del = h("button", { class: "link-btn", style: { color: "var(--red)" } }, "Suppr.");
      del.onclick = async () => { if (await confirmBox(`« ${a.label} » (${euros(a.amount)})`, { title: "Supprimer l'ajustement ?", ok: "Supprimer", danger: true })) await admin.removeAdjustment(a.id); };
      return line(a.label, (a.amount > 0 ? "+" : "") + euros(a.amount), del);
    }),
    line("Maximum possible", euros(st.maxStars)),
    h("div", { class: "ad-k" }, "Bonus ou malus manuel"),
    h("div", { class: "row" }, amt, lbl), h("div", { class: "row mt" }, add)];
}

// ---------- Affaires ----------
function tabCases(root) {
  const S = ctx.realState, now = today();
  const row = (c) => {
    const x = caseInfo(c, S), p = x.prog, g = GAMES[c.game];
    const [tone, txt] = !p?.attempts && !p?.success ? ["", x.locked ? "" : "à faire"]
      : p.success ? ["ok", stars(p.gain)] : p.open ? ["warn", "en cours"] : ["ko", "ratée"];
    const sub = [frDateShort(c.day), LEVEL_NAMES[c.level], p?.attempts ? `${p.attempts} essai${p.attempts > 1 ? "s" : ""}` : null, p?.late ? "en retard" : null, c.opts.tune ? "réglée" : null, g.perso?.(c.opts)?.todo ? "contenu d'exemple" : null].filter(Boolean).join(" · ");
    const b = h("button", { class: "ad-case" + (c.day === now ? " today" : "") },
      h("span", { class: "ad-n" }, c.n), h("div", {}, h("b", {}, g.name), h("span", {}, sub)),
      txt ? h("span", { class: "ad-st " + tone }, txt) : null, icon("suivant", "ad-chev"));
    b.onclick = () => actions(c, x);
    return b;
  };
  const past = SCHEDULE.filter((c) => c.day <= now).reverse(), next = SCHEDULE.filter((c) => c.day > now);
  root.append(h("p", { class: "ad-note" }, "Touche une affaire pour la gérer, la régler ou la tester."));
  if (past.length) root.append(h("div", { class: "paper ad-cases" }, past.slice(0, 7).map(row)));
  if (past.length > 7) root.append(fold("passees", "Plus anciennes", `${past.length - 7}`, () => h("div", { class: "ad-cases" }, past.slice(7).map(row))));
  if (next.length) root.append(fold("avenir", "À venir", `${next.length}`, () => h("div", { class: "ad-cases" }, next.map(row))));
}

// ---------- Contenu ----------
function tabContent(root) {
  root.append(
    linkCard("#/admin/dossier", "enveloppe", "Dossier 0803", "Plis du Commissaire, photos des pièces, rapports, dernière page"),
    linkCard("#/admin/perso", "plume", "Dossier perso", "Énigmes, quiz, reconstitutions, puzzles, message du 8 mars"),
    checkupPanel());
}

// ---------- Outils ----------
function tabTools(root) {
  const T = ctx.state, tst = stats(T);
  const sim = sessionStorage.getItem("simDay");
  root.append(
    fold("test", "Parcours test", `${tst.solved}/${tst.total}`, () => {
      const reset = h("button", { class: "btn small" }, icon("rafraichir"), "Remettre à zéro");
      reset.onclick = async () => {
        if (!(await confirmBox("Toutes tes affaires de test redeviennent non résolues et ta cagnotte de test revient à 0 ★.", { title: "Recommencer le parcours test ?", ok: "Remettre à zéro", danger: true }))) return;
        await admin.resetAllTest();
        for (const k of Object.keys(localStorage)) if (k.startsWith("game:") || k.startsWith("lastPot:")) localStorage.removeItem(k);
        toast("Parcours test remis à zéro");
      };
      const go = h("a", { class: "btn small ink", href: "#/" }, icon("dossier"), "Jouer");
      go.onclick = () => setHomeView("test");
      return [h("p", { class: "small muted" }, "Quand tu joues en admin, tout est enregistré à part : sa partie n'est jamais touchée."),
        h("div", { class: "row mt" }, go, reset)];
    }),
    fold("date", "Voyager dans le temps", sim ? { tone: "warn", text: frDateShort(sim) } : "date réelle", () => {
      const dateIn = h("input", { class: "field", type: "date", value: today() });
      const go = h("button", { class: "btn small ink" }, "Simuler"), real = h("button", { class: "btn small dark" }, "Date réelle");
      go.onclick = () => { if (!dateIn.value) return; sessionStorage.setItem("simDay", dateIn.value); toast("Date simulée : " + dateIn.value); ctx.rerender(); };
      real.onclick = () => { sessionStorage.removeItem("simDay"); ctx.rerender(); };
      return [h("p", { class: "small muted" }, "Change la date pour toi seulement. Rien ne bouge pour elle."), dateIn, h("div", { class: "row mt" }, go, real)];
    }),
    fold("anims", "Animations", "aperçus", animGallery),
    linkCard("#/admin/boite", "coffre", "Boîte de Noël", "Aperçu 3D"));
  const exp = h("button", { class: "btn small dark mt" }, "Exporter les données (JSON)");
  exp.onclick = async () => {
    const data = await admin.exportAll();
    h("a", { href: URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })), download: "operation-8-mars.json" }).click();
  };
  root.append(h("div", { class: "center" }, exp));
}

async function actions(c, x) {
  const g = GAMES[c.game];
  const choice = await modal({
    title: `Affaire n°${c.n} · ${frDateShort(c.day)}`,
    text: `${g.name} · niveau ${c.level} (${LEVEL_NAMES[c.level]}) · prime ${euros(c.reward)}`,
    dismiss: null,
    body: (close) => h("div", { class: "modal-menu" },
      ...[
        g.perso || c.game === "taquin" ? ["perso", c.game === "taquin" ? "Personnaliser (photo du puzzle)" : "Personnaliser (questions, textes…)", "plume", "ink"] : null,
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
    ["Étoiles dans le bocal", "etoile", "L'animation de l'accueil quand elle revient avec des gains.", () => { setHomeView("test"); sessionStorage.setItem("potAnimFrom", String(Math.max(0, ctx.state.pot - 7.5))); location.hash = "#/"; }],
    ["Coffre sous scellés", "registre", "L'accueil du 2 au 7 mars (hors surprise du 6), compte à rebours compris.", () => previewOverlay((t) => sealedCard(today() < "2027-03-02" ? "2027-03-02" : today(), t))],
    ["Cérémonie du 8 mars", "coffre", "Total en étoiles, bulletin de paie, ouverture du coffre en € et ton message final (avec SA cagnotte actuelle).", () => previewOverlay(() => ceremonyCard(S, stats(S)))],
    ["Dossier 0603 (6 mars)", "enveloppe", "Le pli surprise, l'indice de la cachette, puis la photo quand elle a trouvé la boîte.", () => previewOverlay(() => birthdayCard({ preview: true }))],
    ["Les 7 scellés (8 → 14 mars)", "calendrier", "Un scellé à rompre par jour, un cadeau par jour.", () => previewOverlay(() => weekCard({ preview: true }))],
    ["Pli du Commissaire", "enveloppe", "Le cachet se rompt, l'enveloppe s'ouvre, la lettre se déplie.", () => openLetter(letterFor(today()) || [...LETTERS].reverse().find((l) => l.day <= today()) || LETTERS[0], { demo: true })],
    ["Gyrophare", "eclair", "Le flash rouge/bleu qui passe de temps en temps.", () => sirenFlash()],
    ["Confettis", "etoile", "La pluie de confettis des grandes victoires.", () => { sfx.win(); confetti(160); }],
  ];
  const grid = h("div", { class: "anim-grid" });
  for (const [label, ic, info, run] of items) {
    const b = h("button", { class: "anim-btn" }, icon(ic, "", true), h("b", {}, label), h("span", {}, info));
    b.onclick = () => { sound.unlock(); run(); };
    grid.append(b);
  }
  return [h("p", { class: "small muted" }, "Rien n'est enregistré, ni chez toi ni chez elle."), grid];
}
