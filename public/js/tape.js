// ======================================================
//  Bandes magnétiques du Commissaire : magnétophone à bobines + sous-titres
// ======================================================
import { h } from "./util.js";
import { sfx } from "./sfx.js";
import { ctx } from "./logic.js";
import { backend } from "./backend.js";

const urlCache = new Map();
export const hasAudio = (id) => !!ctx.media?.audios?.[id];

async function audioUrl(id) {
  if (urlCache.has(id)) return urlCache.get(id);
  const p = (async () => {
    const data = await backend.loadBlob?.("audio_" + id);
    if (!data) return null;
    // Blob URL : plus fiable qu'une data: URL pour <audio> sur iOS
    const blob = await (await fetch(data)).blob();
    return URL.createObjectURL(blob);
  })();
  urlCache.set(id, p);
  p.catch(() => urlCache.delete(id));
  return p;
}
export const clearAudioCache = (id) => urlCache.delete(id);

function reel() {
  return h("div", { class: "tp-reel", html: `<svg viewBox="0 0 100 100"><defs><radialGradient id="tpr" cx=".5" cy=".5" r=".5"><stop offset=".55" stop-color="#4a3424"/><stop offset=".56" stop-color="#2a1d14"/><stop offset="1" stop-color="#1a120c"/></radialGradient></defs>
    <circle cx="50" cy="50" r="48" fill="#c9ccd1" stroke="#7b8088" stroke-width="2"/>
    <circle class="tp-tape" cx="50" cy="50" r="40" fill="url(#tpr)"/>
    <g fill="#c9ccd1" stroke="#7b8088" stroke-width="1.5"><path d="M50 50 L50 8 A42 42 0 0 1 86 29 Z" opacity=".0"/>
    <circle cx="50" cy="22" r="9"/><circle cx="74" cy="64" r="9"/><circle cx="26" cy="64" r="9"/></g>
    <circle cx="50" cy="50" r="11" fill="#e6e8eb" stroke="#7b8088" stroke-width="2"/>
    <g stroke="#555" stroke-width="2.5" stroke-linecap="round"><path d="M50 43v-5M56 54l4 3M44 54l-4 3"/></g></svg>` });
}

const fmt = (s) => { s = Math.max(0, Math.floor(s || 0)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };

// sentences : découpage de la transcription, minutées au prorata de la longueur
function cues(text, dur) {
  const parts = String(text || "").replace(/\r/g, "").split(/(?<=[.!?…»])\s+|\n+/).map((s) => s.trim()).filter(Boolean);
  const total = parts.reduce((t, p) => t + p.length + 12, 0) || 1;
  let t = 0;
  return parts.map((p) => { const d = ((p.length + 12) / total) * dur; const c = { from: t, to: t + d, text: p }; t += d; return c; });
}

/**
 * tapeDeck({ id, title, required, heard, onEnded })
 * required : la bande doit être écoutée jusqu'au bout (pas d'avance rapide tant qu'elle n'a pas été entendue)
 */
export function tapeDeck({ id, title, label = "", required = false, heard = false, onEnded } = {}) {
  const info = ctx.media?.audios?.[id] || {};
  const reels = [reel(), reel()];
  const PLAY = `<svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>`;
  const PAUSE = `<svg viewBox="0 0 24 24"><path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z" fill="currentColor"/></svg>`;
  const playBtn = h("button", { class: "tp-play", "aria-label": "Lecture", html: PLAY });
  const time = h("span", { class: "tp-time" }, "0:00");
  const bar = h("i");
  const track = h("div", { class: "tp-track" }, bar);
  const sub = h("div", { class: "tp-sub" }, h("span", { class: "tp-sub-hint" }, required && !heard ? "Touchez ▶ pour écouter la bande" : "Bande prête"));
  const needle = h("i", { class: "tp-needle" });
  const deck = h("div", { class: "tp-deck" + (required && !heard ? " required" : "") },
    h("div", { class: "tp-label" }, h("b", {}, title || "Bande magnétique"), label ? h("span", {}, label) : null),
    h("div", { class: "tp-reels" }, reels[0], h("div", { class: "tp-head" }, h("div", { class: "tp-vu" }, needle)), reels[1]),
    h("div", { class: "tp-ctrl" }, playBtn, track, time),
    sub);
  const audio = new Audio();
  audio.preload = "auto";
  audio.setAttribute("playsinline", "");
  let ready = false, loading = null, maxReached = 0, done = heard, list = [], curCue = -1, raf = 0;

  const setPlaying = (on) => {
    deck.classList.toggle("playing", on);
    playBtn.innerHTML = on ? PAUSE : PLAY;
  };
  const load = () => loading ||= audioUrl(id).then((u) => {
    if (!u) { sub.replaceChildren(h("span", { class: "tp-sub-hint" }, "Bande introuvable (pas encore enregistrée).")); return false; }
    audio.src = u; ready = true; return true;
  });
  const tick = () => {
    const d = audio.duration || info.dur || 1;
    const t = audio.currentTime;
    maxReached = Math.max(maxReached, t);
    bar.style.transform = `scaleX(${Math.min(1, t / d)})`;
    time.textContent = `${fmt(t)} / ${fmt(d)}`;
    if (!list.length && isFinite(audio.duration)) list = cues(info.transcript, audio.duration);
    const i = list.findIndex((c) => t >= c.from && t < c.to);
    if (i !== curCue && i >= 0) {
      curCue = i;
      const line = h("span", { class: "tp-line" }, list[i].text);
      sub.replaceChildren(line);
      line.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 350, easing: "ease-out" });
    }
    // VU-mètre : oscillation pseudo-aléatoire
    needle.style.transform = `rotate(${audio.paused ? -40 : -30 + Math.sin(t * 9) * 14 + Math.sin(t * 23) * 9 + Math.random() * 8}deg)`;
    if (!audio.paused) raf = requestAnimationFrame(tick);
  };
  playBtn.onclick = async () => {
    sfx.click();
    if (!ready) { playBtn.disabled = true; deck.classList.add("loading"); const ok = await load(); playBtn.disabled = false; deck.classList.remove("loading"); if (!ok) return; }
    if (audio.paused) {
      if (audio.ended) audio.currentTime = 0;
      try { await audio.play(); } catch (e) { console.warn(e); sub.replaceChildren(h("span", { class: "tp-sub-hint" }, "Lecture impossible : touchez à nouveau ▶")); }
    } else audio.pause();
  };
  // Avance rapide interdite tant que la bande n'a pas été écoutée une fois
  track.onclick = (e) => {
    if (!ready || !isFinite(audio.duration)) return;
    const r = track.getBoundingClientRect();
    let t = ((e.clientX - r.left) / r.width) * audio.duration;
    if (required && !done) t = Math.min(t, maxReached);
    audio.currentTime = t;
  };
  audio.addEventListener("play", () => { setPlaying(true); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); });
  audio.addEventListener("pause", () => { setPlaying(false); tick(); });
  audio.addEventListener("loadedmetadata", () => { list = cues(info.transcript, audio.duration); tick(); });
  audio.addEventListener("ended", () => {
    setPlaying(false);
    if (!done) { done = true; deck.classList.remove("required"); deck.classList.add("heard"); sfx.unlock(); onEnded?.(); }
    if (!info.transcript) sub.replaceChildren(h("span", { class: "tp-sub-hint" }, "Fin de la bande."));
  });
  audio.addEventListener("seeking", () => { if (required && !done && audio.currentTime > maxReached + 1) audio.currentTime = maxReached; });
  deck.stop = () => { audio.pause(); cancelAnimationFrame(raf); };
  // Quand le deck quitte l'écran, couper le son
  const mo = new MutationObserver(() => { if (!deck.isConnected) { deck.stop(); mo.disconnect(); } });
  requestAnimationFrame(() => deck.isConnected && mo.observe(document.body, { childList: true, subtree: true }));
  if (info.dur) time.textContent = `0:00 / ${fmt(info.dur)}`;
  return deck;
}
