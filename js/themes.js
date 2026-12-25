// Décor du jour (fêtes) : neige, paillettes, cœurs… discret, en fond
import { byDay } from "./logic.js";
const RANGES = { "2026-12-24": "noel", "2026-12-26": "noel", "2027-02-13": "valentin", "2027-03-06": "anniversaire" };
const FX = { noel: ["❄", "❅", "❆"], reveillon: ["✦", "✧", "·"], nouvelan: ["✦", "✧"], epiphanie: ["♛", "✦"], chandeleur: ["◐", "·"], chinois: ["✺", "·"], mardigras: ["◆", "●", "▲"], valentin: ["♥", "❤", "♡"], anniversaire: ["✦", "✧", "♥"] };
let cur = null;
export function applyTheme(day) {
  const t = byDay[day]?.theme || RANGES[day] || null;
  if (t === cur) return;
  cur = t;
  document.body.className = document.body.className.replace(/\btheme-\S+/g, "").trim();
  document.querySelector(".theme-fx")?.remove();
  if (!t) return;
  document.body.classList.add("theme-" + t);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const wrap = document.createElement("div");
  wrap.className = "theme-fx";
  const glyphs = FX[t] || ["·"];
  for (let i = 0; i < 16; i++) {
    const s = document.createElement("i");
    s.textContent = glyphs[i % glyphs.length];
    s.style.left = Math.random() * 100 + "vw";
    s.style.fontSize = 8 + Math.random() * 14 + "px";
    s.style.animationDuration = 14 + Math.random() * 16 + "s";
    s.style.animationDelay = -Math.random() * 30 + "s";
    s.style.setProperty("--dx", (Math.random() - 0.5) * 80 + "px");
    s.style.opacity = 0.25 + Math.random() * 0.45;
    wrap.append(s);
  }
  document.body.append(wrap);
}
