import { TIMEZONE } from "./config.js";

// ---------- Dates (fuseau Paris) ----------
const fmt = new Intl.DateTimeFormat("en-CA", { timeZone: TIMEZONE, year: "numeric", month: "2-digit", day: "2-digit" });

export function realToday() {
  return fmt.format(new Date());
}

// Date simulée (admin uniquement, pour tester)
export function today() {
  const sim = sessionStorage.getItem("simDay");
  return sim || realToday();
}

export function addDays(day, n) {
  const d = new Date(day + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function diffDays(a, b) {
  return Math.round((new Date(b + "T12:00:00Z") - new Date(a + "T12:00:00Z")) / 86400000);
}

const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const WEEKDAYS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];

export function frDate(day, withWeekday = false) {
  const d = new Date(day + "T12:00:00Z");
  const n = d.getUTCDate(), s = `${n === 1 ? "1er" : n} ${MONTHS[d.getUTCMonth()]}`;
  return withWeekday ? `${WEEKDAYS[d.getUTCDay()]} ${s}` : s;
}

export function frDateShort(day) {
  const d = new Date(day + "T12:00:00Z");
  return `${String(d.getUTCDate()).padStart(2, "0")}.${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

// Millisecondes avant le prochain minuit à Paris
export function msUntilParisMidnight() {
  const now = new Date();
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { timeZone: TIMEZONE, hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" })
      .formatToParts(now).map((p) => [p.type, p.value])
  );
  const elapsed = ((+parts.hour % 24) * 3600 + +parts.minute * 60 + +parts.second) * 1000 + now.getMilliseconds();
  return 86400000 - elapsed;
}

export function fmtDuration(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (n) => String(n).padStart(2, "0");
  return d > 0 ? `${d}j ${pad(h)}h ${pad(m)}m` : `${pad(h)}:${pad(m)}:${pad(sec)}`;
}

// ---------- RNG déterministe ----------
export function hashStr(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^= h >>> 16) >>> 0;
}

export function makeRng(seed) {
  let a = typeof seed === "string" ? hashStr(seed) : seed >>> 0;
  const rnd = () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  rnd.int = (min, max) => Math.floor(rnd() * (max - min + 1)) + min;
  rnd.pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  rnd.shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  rnd.sample = (arr, n) => rnd.shuffle(arr).slice(0, n);
  return rnd;
}

// ---------- DOM ----------
export function h(tag, attrs = {}, ...children) {
  const el = tag.includes(":") || ["svg", "path", "g", "circle", "rect", "line", "polyline", "polygon", "ellipse", "text", "defs", "use"].includes(tag)
    ? document.createElementNS("http://www.w3.org/2000/svg", tag.replace(/^svg:/, ""))
    : document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === "class") el.setAttribute("class", v);
    else if (k === "style" && typeof v === "object") for (const [sk, sv] of Object.entries(v)) { if (sk.startsWith("--")) el.style.setProperty(sk, sv); else el.style[sk] = sv; }
    else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === "html") el.innerHTML = v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const c of children.flat(Infinity)) {
    if (c == null || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}

export const $ = (sel, root = document) => root.querySelector(sel);
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function normalize(s) {
  return String(s)
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

export function num(n) {
  const v = Math.round(n * 100) / 100;
  return Number.isInteger(v) ? v.toString() : v.toFixed(2).replace(".", ",").replace(/0$/, "");
}
export function euros(n) {
  const v = Math.round(n * 100) / 100;
  return (Number.isInteger(v) ? v.toString() : v.toFixed(2).replace(".", ",")) + " €";
}
// Étoiles de mérite (unité affichée à la joueuse)
export function stars(n) {
  return num(n) + " ★";
}

// Chronomètre basé sur requestAnimationFrame, nettoyable
export function timer(totalMs, onTick, onEnd) {
  const start = performance.now();
  let raf, stopped = false;
  const loop = (t) => {
    if (stopped) return;
    const left = Math.max(0, totalMs - (t - start));
    onTick?.(left, totalMs);
    if (left <= 0) { stopped = true; onEnd?.(); return; }
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  return { stop() { stopped = true; cancelAnimationFrame(raf); }, elapsed: () => performance.now() - start };
}
