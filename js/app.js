import { h, $ } from "./util.js";
import { icon } from "./icons.js";
import { dust, confirmBox, stopTyping } from "./fx.js";
import { desk, sparkles } from "./decor.js";
import { backend } from "./backend.js";
import { ctx, homeView } from "./logic.js";
import { renderLogin, renderDenied } from "./screens/login.js";
import { renderHome } from "./screens/home.js";
import { renderCase } from "./screens/case.js";
import { renderAdmin } from "./screens/admin.js";
import { renderEditor } from "./screens/editor.js";
import { renderDossierAdmin } from "./screens/dossier-admin.js";
import { renderBoite3D } from "./screens/boite3d.js";
import { applyPerso } from "./content/perso.js";
import { applyTuning } from "./schedule.js";
import { applyTheme } from "./themes.js";
import { touchVisit } from "./agent.js";
import { today } from "./util.js";

const root = $("#app");
const DEMO = new URLSearchParams(location.search).has("demo") && /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
let cleanup = null, lastSig = "", unsub = null;

function screen(fn, ...args) {
  try { cleanup?.(); } catch {}
  cleanup = null;
  stopTyping();
  root.innerHTML = "";
  const s = h("div", { class: "screen" });
  root.append(s);
  cleanup = fn(s, ...args) || null;
}

function loader(text = "Ouverture des archives…") {
  screen((s) => s.append(h("div", { class: "loader" }, icon("loupe"), h("div", {}, text))));
}

// Deux parties en mémoire : la sienne et le parcours test de l'admin.
// Accueil admin en vue « elle » : on affiche la sienne, en lecture seule ; partout ailleurs l'admin joue son test.
const own = { state: null, agent: null, boosts: [] }, hers = { state: null, agent: null, boosts: [] };
function applyView() {
  if (!ctx.playing) ctx.mirror = ctx.role === "admin" && !/^#\/(admin|affaire)/.test(location.hash) && homeView() === "elle";
  Object.assign(ctx, ctx.mirror ? hers : own);
}

let shownHash = location.hash, asking = false;
function render() {
  shownHash = location.hash;
  applyView();
  if (!ctx.state || !ctx.agent) return loader();
  applyTheme(today());
  const hash = location.hash || "#/";
  const m = hash.match(/^#\/affaire\/(\d{4}-\d{2}-\d{2})/);
  document.body.classList.toggle("in-case", !!m);
  if (m) return screen(renderCase, m[1]);
  if (hash.startsWith("#/admin/perso") && ctx.role === "admin") return screen(renderEditor);
  if (hash.startsWith("#/admin/dossier") && ctx.role === "admin") return screen(renderDossierAdmin);
  if (hash.startsWith("#/admin/boite") && ctx.role === "admin") return screen(renderBoite3D);
  if (hash.startsWith("#/admin") && ctx.role === "admin") return screen(renderAdmin);
  screen(renderHome);
  window.scrollTo({ top: 0 });
}
ctx.rerender = () => { if (!ctx.playing) render(); };

// Mise à jour en direct : en admin, on attend la fin d'une saisie pour ne pas effacer le champ en cours
let waiting = 0;
function liveRender() {
  clearTimeout(waiting);
  const el = document.activeElement;
  if (ctx.role === "admin" && root.contains(el) && el.matches("input, textarea, select")) { waiting = setTimeout(liveRender, 1500); return; }
  if (!ctx.playing) render();
}

window.addEventListener("hashchange", async () => {
  if (!ctx.playing) window.scrollTo(0, 0); // nouvel écran : toujours en haut de page
  if (ctx.playing) {
    if (ctx.abort) {
      const target = location.hash;
      history.replaceState(null, "", shownHash || "#/");
      if (asking) return;
      asking = true;
      const ok = await confirmBox("Si tu quittes maintenant, l'essai sera compté comme raté.", { title: "Quitter l'épreuve ?", ok: "Quitter", cancel: "Continuer", danger: true });
      asking = false;
      if (ok && ctx.abort) { ctx.abort(); history.replaceState(null, "", target); }
      return;
    }
    // résultat affiché : on ferme l'overlay
    document.querySelectorAll(".overlay").forEach((o) => o.remove());
    ctx.playing = false;
  }
  render();
});

async function onAuth(user) {
  unsub?.(); unsub = null;
  ctx.user = user; ctx.realState = null; ctx.role = null;
  for (const g of [own, hers]) Object.assign(g, { state: null, agent: null, boosts: [] });
  applyView();
  if (!user) return screen(renderLogin);
  loader("Vérification du badge…");
  const role = await backend.detectRole();
  if (!role) return screen(renderDenied, user);
  ctx.role = role;
  try { const { data, photos, tuning, media } = await backend.loadContent(); applyPerso(data, photos); ctx.persoRaw = data; ctx.tuning = tuning || {}; ctx.media = media || {}; applyTuning(ctx.tuning); }
  catch (e) { console.warn("contenu perso", e); }
  if (role === "player" && !DEMO) sessionStorage.removeItem("simDay");
  // Admin : le jeu tourne sur son parcours test ; sa partie à elle reste visible dans le tableau de bord
  backend.setScope(role === "admin" ? "testprogress" : "progress");
  const sigOf = (s) => JSON.stringify([s.pot, Object.entries(s.progress).map(([k, v]) => [k, v.attempts, v.success, v.open, v.gain]), s.adjustments.map((a) => a.id)]);
  let sigs = ["", ""];
  const watch = (i, coll) => backend.watchState((s) => {
    (i === 0 ? own : hers).state = s;
    if (i === 1 || role !== "admin") ctx.realState = s;
    applyView();
    const sig = sigOf(s);
    if (sig === sigs[i]) return;
    sigs[i] = sig;
    if (!ctx.playing && ctx.state && ctx.realState && ctx.agent) liveRender();
  }, coll);
  const u0 = watch(0);
  const u1 = role === "admin" ? watch(1, "progress") : () => {};
  // Profil d'agent + télégrammes du QG
  const refresh = () => { if (!ctx.playing && ctx.state && ctx.realState && ctx.agent) liveRender(); };
  const onAgent = (g) => {
    let sig = "";
    return (a) => {
      const first = !g.agent;
      g.agent = a || {};
      applyView();
      if (first && g === own) touchVisit();
      // Son profil n'est redessiné en direct que s'il change vraiment (médaille, pli ouvert, épingle…)
      const { medals, letters, pinned, recaps, gradeSeen, found0603, seals } = g.agent, now = JSON.stringify([medals, letters, pinned, recaps, gradeSeen, found0603, seals]);
      const changed = g === hers && ctx.mirror && now !== sig;
      sig = now;
      if (first || changed) refresh();
    };
  };
  const onBoosts = (g) => {
    let sig = "[]";
    return (b) => {
      g.boosts = b;
      applyView();
      const now = JSON.stringify(b.map((x) => [x.id, x.read]));
      if (now === sig) return;
      sig = now;
      refresh();
    };
  };
  const u2 = backend.watchAgent(onAgent(own));
  const u3 = backend.watchBoosts(onBoosts(own));
  const hersBoosts = onBoosts(hers);
  const u4 = role === "admin" ? backend.admin.watchAgentOf("player", onAgent(hers)) : () => {};
  const u5 = role === "admin" ? backend.admin.watchBoostsAll((b) => hersBoosts(b.filter((x) => x.to === "player"))) : () => {};
  unsub = () => { [u0, u1, u2, u3, u4, u5].forEach((u) => u()); };
}

async function boot() {
  desk();
  dust(10);
  document.addEventListener("pointerdown", (e) => { const b = e.target.closest(".btn"); if (b) sparkles(e.clientX, e.clientY, 6); }, { passive: true });
  loader();
  try {
    if (DEMO) {
      const demo = await import("./demo.js");
      Object.assign(backend, demo.backend);
      demo.start(onAuth);
    } else {
      const store = await import("./store.js");
      Object.assign(backend, {
        detectRole: store.detectRole, watchState: store.watchState, setScope: store.setScope,
        beginAttempt: store.beginAttempt, endAttempt: store.endAttempt, admin: store.admin, loadContent: store.loadContent,
        login: store.login, logout: store.logout,
        watchAgent: store.watchAgent, saveAgent: store.saveAgent, watchBoosts: store.watchBoosts, readBoost: store.readBoost,
        voidAttempt: store.voidAttempt, loadBlob: store.loadBlob,
      });
      store.onUser(onAuth);
    }
  } catch (e) {
    console.error(e);
    screen((s) => s.append(h("div", { class: "loader" }, icon("croix"), h("div", { class: "center" }, "Impossible de joindre le QG.", h("br"), "Vérifie ta connexion puis relance l'app."))));
  }
  // Rafraîchir à minuit / au retour dans l'app pour débloquer la nouvelle affaire
  let lastDay = new Date().toDateString();
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && new Date().toDateString() !== lastDay) { lastDay = new Date().toDateString(); ctx.rerender(); }
    if (document.visibilityState === "visible" && ctx.agent) touchVisit();
  });
}

if ("serviceWorker" in navigator && !DEMO) {
  navigator.serviceWorker.register("sw.js").then((reg) => {
    // Vérifie s'il y a une nouvelle version à chaque retour dans l'app
    document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && reg.update().catch(() => {}));
  }).catch(() => {});
  // Nouvelle version activée : on recharge (jamais en pleine épreuve, sinon au prochain retour à l'accueil)
  const hadController = !!navigator.serviceWorker.controller;
  let reloading = false;
  const reloadNow = () => { if (reloading) return; reloading = true; location.reload(); };
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadController) return;
    if (!ctx.playing) return reloadNow();
    window.addEventListener("hashchange", () => !ctx.playing && reloadNow());
  });
  let reloaded = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (reloaded || ctx.playing) return;
    reloaded = true;
    location.reload();
  });
}

boot();
