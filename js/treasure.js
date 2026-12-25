// Trésor du coffre (cérémonie du 8 mars) : lingots + pièces dessinés, puis pièces / lingots qui jaillissent
import { coinSprites } from "./jar.js";
import { sfx } from "./sfx.js";

// ---------- Intérieur (SVG, viewBox 168×168) ----------
function bar(x, y, id) {
  // lingot vu de face : face avant trapézoïdale + dessus en perspective + poinçon
  return `<g>
    <polygon points="${x + 7},${y - 19} ${x + 39},${y - 19} ${x + 42},${y - 13} ${x + 4},${y - 13}" fill="url(#bt${id})"/>
    <polygon points="${x},${y} ${x + 46},${y} ${x + 42},${y - 13} ${x + 4},${y - 13}" fill="url(#bf${id})" stroke="#7d570a" stroke-width=".6"/>
    <polygon points="${x + 4},${y - 13} ${x + 42},${y - 13} ${x + 41},${y - 11.5} ${x + 5},${y - 11.5}" fill="#fff6c8" opacity=".75"/>
    <rect x="${x + 15}" y="${y - 9.5}" width="16" height="6.5" rx="1" fill="none" stroke="#8a6410" stroke-width=".55" opacity=".8"/>
    <text x="${x + 23}" y="${y - 4.6}" text-anchor="middle" font-size="3.6" font-family="Georgia,serif" fill="#7a560c" opacity=".85">999.9</text>
  </g>`;
}
function stack(cx, base, n) {
  let s = "";
  for (let i = 0; i < n; i++) {
    const y = base - i * 3.1;
    s += `<rect x="${cx - 10}" y="${y - 3.1}" width="20" height="3.1" fill="url(#ce)"/>`;
    s += `<ellipse cx="${cx}" cy="${y}" rx="10" ry="3.4" fill="#9b7010" opacity=".35"/>`;
  }
  const top = base - n * 3.1;
  return s + `<ellipse cx="${cx}" cy="${top}" rx="10" ry="3.4" fill="url(#ct)" stroke="#8a6410" stroke-width=".5"/><ellipse cx="${cx}" cy="${top}" rx="6.5" ry="2.2" fill="none" stroke="#a77a12" stroke-width=".5"/>`;
}
function loose(cx, cy, r = 7, rot = 0) {
  return `<g transform="rotate(${rot} ${cx} ${cy})"><ellipse cx="${cx}" cy="${cy + 1.2}" rx="${r}" ry="${r * 0.36}" fill="#7d570a"/><ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r * 0.36}" fill="url(#ct)"/><ellipse cx="${cx}" cy="${cy}" rx="${r * 0.65}" ry="${r * 0.22}" fill="none" stroke="#a77a12" stroke-width=".5"/></g>`;
}

export function treasureSVG() {
  const defs = [0, 1].map((i) => `
    <linearGradient id="bf${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${i ? "#f7d76a" : "#f3cf5c"}"/><stop offset=".55" stop-color="#d9a92e"/><stop offset="1" stop-color="#a87a14"/></linearGradient>
    <linearGradient id="bt${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff4bd"/><stop offset=".6" stop-color="#f0cd5a"/><stop offset="1" stop-color="#d9aa34"/></linearGradient>`).join("");
  return `<svg viewBox="0 0 168 168" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <defs>${defs}
      <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2118"/><stop offset="1" stop-color="#120c07"/></linearGradient>
      <linearGradient id="ce" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a6410"/><stop offset=".3" stop-color="#e8bf4a"/><stop offset=".55" stop-color="#fff0a8"/><stop offset="1" stop-color="#9b7010"/></linearGradient>
      <radialGradient id="ct" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fff6c8"/><stop offset=".5" stop-color="#f0c94a"/><stop offset="1" stop-color="#b8871a"/></radialGradient>
      <linearGradient id="shelf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b7077"/><stop offset="1" stop-color="#2a2d31"/></linearGradient>
    </defs>
    <rect width="168" height="168" fill="url(#wall)"/>
    <path d="M0 0 L18 14 L150 14 L168 0 M18 14 L18 150 M150 14 L150 150" stroke="rgba(0,0,0,.35)" stroke-width="1.2" fill="none"/>
    <!-- étagère : piles de pièces + un lingot -->
    ${stack(34, 70, 6)}${stack(56, 70, 9)}${stack(78, 70, 4)}${bar(98, 70, 1)}${loose(140, 68, 6, -8)}
    <rect x="0" y="70" width="168" height="6" fill="url(#shelf)"/>
    <rect x="0" y="76" width="168" height="3" fill="rgba(0,0,0,.45)"/>
    <!-- pyramide de lingots -->
    ${bar(6, 162, 0)}${bar(61, 162, 1)}${bar(116, 162, 0)}
    ${bar(33, 146, 1)}${bar(88, 146, 0)}
    ${bar(61, 130, 1)}
    ${loose(14, 164, 7, 4)}${loose(154, 165, 7, -6)}${loose(110, 166, 6, 10)}
  </svg>`;
}

// ---------- Jaillissement physique (canvas superposé) ----------
// stage : élément positionné ; mouth : rectangle (coords stage) d'où sortent les objets ; floorY : sol (coords stage)
export function spill(stage, { mouth, floorY, coins = 70, bars = 3, duration = 1800 }) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = stage.clientWidth, H = stage.clientHeight;
  const cv = document.createElement("canvas");
  cv.className = "spill";
  cv.width = W * dpr; cv.height = H * dpr;
  stage.append(cv);
  const c = cv.getContext("2d");
  c.scale(dpr, dpr);
  const pile = document.createElement("canvas"); pile.width = cv.width; pile.height = cv.height;
  const pc = pile.getContext("2d"); pc.scale(dpr, dpr);

  const SP = coinSprites(7, 1);
  const flat = SP[5];
  const BIN = 4, bins = new Float32Array(Math.ceil(W / BIN) + 2);
  const ground = (x) => floorY - bins[Math.max(0, Math.min(bins.length - 1, Math.round(x / BIN)))];
  const raise = (x, w, hgt) => {
    const b0 = Math.round((x - w) / BIN), b1 = Math.round((x + w) / BIN);
    for (let b = b0; b <= b1; b++) if (b >= 0 && b < bins.length) bins[b] += hgt * (1 - Math.abs(b * BIN - x) / (w + BIN));
  };

  const items = [];
  const t0 = performance.now();
  for (let i = 0; i < coins; i++) {
    const side = Math.random() < 0.5 ? -1 : 1;
    items.push({ kind: "c", at: Math.random() ** 1.4 * duration, x: mouth.x + mouth.w * (0.25 + Math.random() * 0.5), y: mouth.y + mouth.h * (0.45 + Math.random() * 0.4),
      vx: side * (1.6 + Math.random() * 4.2), vy: -(4 + Math.random() * 6), spin: Math.random() * 8, vs: 0.25 + Math.random() * 0.35, live: false, done: false });
  }
  for (let i = 0; i < bars; i++) {
    const side = i % 2 ? 1 : -1;
    items.push({ kind: "b", at: 250 + i * 420, x: mouth.x + mouth.w / 2, y: mouth.y + mouth.h * 0.75, vx: side * (2.2 + Math.random() * 1.6), vy: -(5 + Math.random() * 2.5),
      a: 0, va: side * (0.12 + Math.random() * 0.1), live: false, done: false });
  }

  const drawBar = (ctx, x, y, a) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    const g = ctx.createLinearGradient(0, -8, 0, 6); g.addColorStop(0, "#fff0a8"); g.addColorStop(0.45, "#e8bf4a"); g.addColorStop(1, "#9b7010");
    ctx.fillStyle = g; ctx.strokeStyle = "#7d570a"; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(-17, 5); ctx.lineTo(17, 5); ctx.lineTo(14, -5); ctx.lineTo(-14, -5); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "rgba(255,250,215,.8)"; ctx.fillRect(-13, -5, 26, 1.4);
    ctx.strokeStyle = "rgba(122,86,12,.7)"; ctx.strokeRect(-6, -2.5, 12, 5);
    ctx.restore();
  };

  let lastClink = 0, raf = 0;
  const step = (now) => {
    if (!cv.isConnected) return;
    const t = now - t0;
    c.clearRect(0, 0, W, H);
    c.drawImage(pile, 0, 0, W, H);
    let active = 0;
    for (const o of items) {
      if (o.done) continue;
      active++;
      if (t < o.at) continue;
      o.live = true;
      o.vy += 0.32; o.x += o.vx; o.y += o.vy; o.vx *= 0.995;
      if (o.x < 8) { o.x = 8; o.vx = Math.abs(o.vx) * 0.5; }
      if (o.x > W - 8) { o.x = W - 8; o.vx = -Math.abs(o.vx) * 0.5; }
      const gy = ground(o.x) - (o.kind === "b" ? 5 : 2);
      // on ne touche le sol qu'une fois sorti de la bouche du coffre (vers le bas)
      if (o.y > gy && o.vy > 0) {
        o.y = gy;
        if (o.vy > 2.2) {
          o.vy = -o.vy * (o.kind === "b" ? 0.2 : 0.38); o.vx *= 0.6;
          if (o.kind === "b") o.va *= 0.4;
          if (now - lastClink > 45) { lastClink = now; sfx.clink(o.kind === "b" ? 1.6 : 0.8); }
        } else {
          o.done = true;
          if (o.kind === "b") { drawBar(pc, o.x, o.y, 0); raise(o.x, 16, 9); }
          else { pc.drawImage(flat.cv, o.x - flat.ox, o.y - flat.oy); raise(o.x, 7, 2.4); }
          continue;
        }
      }
      if (o.kind === "b") { o.a += o.va; if (o.y >= gy - 0.5) o.a *= 0.7; drawBar(c, o.x, o.y, o.a); }
      else { o.spin += o.vs; const s = SP[Math.floor(Math.abs(Math.sin(o.spin)) * (SP.length - 1))]; c.drawImage(s.cv, o.x - s.ox, o.y - s.oy); }
    }
    if (active) raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
  return () => { cancelAnimationFrame(raf); cv.remove(); };
}
