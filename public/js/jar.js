// Bocal à étoiles de mérite : 1 ★ = 1 étoile physique (petite simulation 2D)
import { makeRng } from "./util.js";
import { sfx } from "./sfx.js";

let uid = 0;
const VW = 200, VH = 250;
// Intérieur (unités viewBox)
const L = 25, R = 175, B = 235, RC = 18, SHOULDER = 98, NECK_Y = 58, NECK_L = 58, NECK_R = 142;
const BODY = "M56 58 Q22 66 22 98 L22 220 Q22 238 40 238 L160 238 Q178 238 178 220 L178 98 Q178 66 144 58 Z";
const CLIP = BODY + " M56 40 H144 V60 H56 Z";
const SLOT = { x: 100, y: 21 };
const G = 0.11;

const leftAt = (y) => (y >= SHOULDER ? L : y <= NECK_Y ? NECK_L : L + ((SHOULDER - y) / (SHOULDER - NECK_Y)) ** 1.6 * (NECK_L - L));
const rightAt = (y) => VW - leftAt(y);

// ---------- Sprites de pièces (pré-rendus) ----------
const SQ = [1, 0.86, 0.72, 0.58, 0.44, 0.3, 0.16, 0.05];
export function coinSprites(rad, scale) { return sprites(rad, scale, "au"); }

// ---------- Sprites d'étoiles (pré-rendus, même logique d'inclinaison que les pièces) ----------
function starPath(c, cx, cy, R0, k) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? R0 * 0.47 : R0;
    const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr * k;
    i ? c.lineTo(x, y) : c.moveTo(x, y);
  }
  c.closePath();
}
function starSprites(rad, scale, kind) {
  const P = kind === "cu"
    ? { hi: "#ffffff", mid: "#cfd3d8", lo: "#8d939b", edge: "#5d636b", ring: "rgba(60,66,74,.5)" }
    : { hi: "#fff6c8", mid: "#f0c94a", lo: "#b8871a", edge: "#7d570a", ring: "rgba(110,75,0,.5)" };
  return SQ.map((k) => {
    const R0 = rad * scale, th = R0 * 0.22 * Math.sqrt(1 - k * k) + R0 * 0.08;
    const w = Math.ceil(R0 * 2 + 6), hgt = Math.ceil(R0 * 2 * k + th + 6);
    const cv = document.createElement("canvas"); cv.width = w; cv.height = hgt;
    const c = cv.getContext("2d");
    c.lineJoin = "round";
    const cx = w / 2, cy = R0 * k + 3;
    // tranche
    c.fillStyle = P.edge; c.strokeStyle = P.edge; c.lineWidth = Math.max(0.8, R0 * 0.12);
    for (let t = th; t > 0; t -= Math.max(0.6, th / 4)) { starPath(c, cx, cy + t, R0, Math.max(0.05, k)); c.fill(); c.stroke(); }
    // face
    const gr = c.createLinearGradient(cx - R0, cy - R0 * k, cx + R0, cy + R0 * k);
    gr.addColorStop(0, P.hi); gr.addColorStop(0.35, P.mid); gr.addColorStop(0.75, P.lo); gr.addColorStop(1, P.edge);
    c.fillStyle = gr; c.strokeStyle = P.mid;
    starPath(c, cx, cy, R0, Math.max(0.05, k)); c.fill(); c.stroke();
    if (k > 0.25) {
      c.strokeStyle = P.ring; c.lineWidth = Math.max(0.5, R0 * 0.07);
      starPath(c, cx, cy, R0 * 0.6, k); c.stroke();
      c.fillStyle = "rgba(255,255,255,.6)";
      c.beginPath(); c.ellipse(cx - R0 * 0.2, cy - R0 * 0.3 * k, R0 * 0.16, R0 * 0.09 * k + 0.3, -0.6, 0, Math.PI * 2); c.fill();
    }
    return { cv, ox: cx, oy: cy + th / 2 };
  });
}
function sprites(rad, scale, kind) {
  const P = kind === "cu"
    ? { hi: "#ffd9b8", mid: "#d98a4e", lo: "#9b5320", edge: "#6e3612", ring: "rgba(90,40,10,.55)" }
    : { hi: "#fff6c8", mid: "#f0c94a", lo: "#b8871a", edge: "#7d570a", ring: "rgba(110,75,0,.55)" };
  return SQ.map((k) => {
    const R0 = rad * scale, th = R0 * 0.32 * Math.sqrt(1 - k * k) + R0 * 0.06;
    const w = Math.ceil(R0 * 2 + 4), hgt = Math.ceil(R0 * 2 * k + th + 4);
    const cv = document.createElement("canvas"); cv.width = w; cv.height = hgt;
    const c = cv.getContext("2d");
    const cx = w / 2, cy = R0 * k + 2;
    // tranche
    c.fillStyle = P.edge;
    c.beginPath(); c.ellipse(cx, cy + th, R0, Math.max(0.5, R0 * k), 0, 0, Math.PI * 2); c.fill();
    c.fillRect(cx - R0, cy, R0 * 2, th);
    // face
    const gr = c.createLinearGradient(cx - R0, cy - R0 * k, cx + R0, cy + R0 * k);
    gr.addColorStop(0, P.hi); gr.addColorStop(0.35, P.mid); gr.addColorStop(0.75, P.lo); gr.addColorStop(1, P.edge);
    c.fillStyle = gr;
    c.beginPath(); c.ellipse(cx, cy, R0, Math.max(0.5, R0 * k), 0, 0, Math.PI * 2); c.fill();
    if (k > 0.25) {
      c.strokeStyle = P.ring; c.lineWidth = Math.max(0.6, R0 * 0.09);
      c.beginPath(); c.ellipse(cx, cy, R0 * 0.7, R0 * 0.7 * k, 0, 0, Math.PI * 2); c.stroke();
      c.fillStyle = "rgba(255,255,255,.55)";
      c.beginPath(); c.ellipse(cx - R0 * 0.35, cy - R0 * 0.35 * k, R0 * 0.22, R0 * 0.12 * k + 0.3, -0.6, 0, Math.PI * 2); c.fill();
    }
    return { cv, ox: cx, oy: cy + th / 2 };
  });
}

export function createJar({ width = 200, capacity = 380 } = {}) {
  const id = "j" + ++uid;
  const s = width / VW;
  const dpr = Math.min(3, window.devicePixelRatio || 1);
  const r = Math.max(2.6, Math.min(6, Math.sqrt(((R - L) * (B - SHOULDER) * 0.8) / (capacity * Math.PI))));
  const wrap = document.createElement("div");
  wrap.className = "jar";
  wrap.style.width = width + "px"; wrap.style.height = VH * s + "px";
  wrap.innerHTML = `
  <svg class="jar-back" viewBox="0 0 ${VW} ${VH}">
    <ellipse cx="100" cy="242" rx="84" ry="7" fill="rgba(0,0,0,.35)"/>
    <path d="${BODY}" fill="rgba(40,30,20,.38)"/>
    <rect x="56" y="42" width="88" height="18" fill="rgba(40,30,20,.3)"/>
  </svg>
  <canvas></canvas>
  <svg class="jar-front" viewBox="0 0 ${VW} ${VH}">
    <defs>
      <linearGradient id="${id}glass" x1="0" x2="1">
        <stop offset="0" stop-color="#fff" stop-opacity=".24"/><stop offset=".18" stop-color="#fff" stop-opacity=".05"/>
        <stop offset=".8" stop-color="#fff" stop-opacity=".02"/><stop offset="1" stop-color="#fff" stop-opacity=".2"/>
      </linearGradient>
      <linearGradient id="${id}lid" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#9a9da1"/><stop offset=".45" stop-color="#6d6f72"/><stop offset="1" stop-color="#46484b"/>
      </linearGradient>
    </defs>
    <path d="${BODY}" fill="url(#${id}glass)" stroke="rgba(240,230,210,.7)" stroke-width="2.6"/>
    <rect x="56" y="42" width="88" height="17" fill="url(#${id}glass)" stroke="rgba(240,230,210,.55)" stroke-width="2"/>
    <path d="M32 104 Q32 82 46 72" stroke="rgba(255,255,255,.6)" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M32 116 L32 190" stroke="rgba(255,255,255,.3)" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M166 120 L166 200" stroke="rgba(255,255,255,.14)" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M28 228 Q100 236 172 228" stroke="rgba(255,255,255,.18)" stroke-width="2" fill="none"/>
    <!-- couvercle à fente -->
    <g class="lid">
      <rect x="48" y="16" width="104" height="28" rx="4" fill="url(#${id}lid)"/>
      <g stroke="#3e4043" stroke-width="1.3" opacity=".8">${Array.from({ length: 16 }, (_, i) => `<line x1="${54 + i * 6}" y1="22" x2="${54 + i * 6}" y2="42"/>`).join("")}</g>
      <rect x="48" y="16" width="104" height="6" rx="3" fill="rgba(255,255,255,.28)"/>
      <rect x="82" y="17.5" width="36" height="5" rx="2.5" fill="#16110d" stroke="rgba(255,255,255,.35)" stroke-width=".8"/>
    </g>
    <!-- étiquette suspendue -->
    <path d="M146 40 Q160 46 166 58" stroke="#c9b48a" stroke-width="1.6" fill="none"/>
    <g class="jar-tag" transform="rotate(14 172 70)">
      <rect x="150" y="58" width="44" height="26" rx="2" fill="#f4ecd8" stroke="rgba(0,0,0,.3)"/>
      <circle cx="156" cy="64" r="2" fill="none" stroke="#9c8a6a"/>
      <text x="174" y="70" text-anchor="middle" font-family="Special Elite, monospace" font-size="5.6" fill="#5b4d3d">SCELLÉ</text>
      <text x="173" y="79" text-anchor="middle" font-family="Bebas Neue, sans-serif" font-size="8" fill="#b3261e" letter-spacing=".6">N° 0803</text>
    </g>
  </svg>`;
  const cv = wrap.querySelector("canvas");
  cv.width = Math.round(VW * s * dpr); cv.height = Math.round(VH * s * dpr);
  cv.style.width = VW * s + "px"; cv.style.height = VH * s + "px";
  const g2 = cv.getContext("2d");
  const clip = new Path2D(CLIP);
  // rendu un peu plus grand que le corps physique : les étoiles s'imbriquent comme un vrai tas
  const SPR = { au: starSprites(r * 1.6, s * dpr, "au"), cu: starSprites(r * 1.2, s * dpr, "cu") };

  const coins = [];
  let raf = 0, calm = 0, lastClink = 0;
  const rng = makeRng("jar-layout");
  const mk = (x, y, kind = "au") => {
    const k = rng() < 0.55 ? 0 : 1 + Math.floor(rng() * 4);
    return { x, y, px: x, py: y, kind, r: kind === "cu" ? r * 0.72 : r, sq: k, ang: (rng() - 0.5) * 1.6, spin: 0, fresh: false };
  };

  // ---------- Physique ----------
  function constrain(c) {
    const lo = leftAt(c.y) + c.r, hi = rightAt(c.y) - c.r;
    if (c.x < lo) c.x = lo; else if (c.x > hi) c.x = hi;
    if (c.y > B - c.r) c.y = B - c.r;
    const cyc = B - RC;
    if (c.y > cyc) {
      const cx = c.x < L + RC ? L + RC : c.x > R - RC ? R - RC : null;
      if (cx !== null) {
        const dx = c.x - cx, dy = c.y - cyc, d = Math.hypot(dx, dy), m = RC - c.r;
        if (d > m) { c.x = cx + (dx / d) * m; c.y = cyc + (dy / d) * m; }
      }
    }
  }
  function solve(iter) {
    const cell = r * 2.2, grid = new Map();
    for (let i = 0; i < coins.length; i++) {
      const c = coins[i], key = ((c.x / cell) | 0) * 1000 + ((c.y / cell) | 0);
      (grid.get(key) || grid.set(key, []).get(key)).push(i);
    }
    for (let it = 0; it < iter; it++) {
      for (let i = 0; i < coins.length; i++) {
        const a = coins[i], gx = (a.x / cell) | 0, gy = (a.y / cell) | 0;
        for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) {
          const list = grid.get((gx + ox) * 1000 + gy + oy);
          if (!list) continue;
          for (const j of list) {
            if (j <= i) continue;
            const b = coins[j], dx = b.x - a.x, dy = b.y - a.y, min = a.r + b.r, d2 = dx * dx + dy * dy;
            if (d2 >= min * min || d2 === 0) continue;
            const d = Math.sqrt(d2), push = (min - d) / d / 2;
            a.x -= dx * push; a.y -= dy * push; b.x += dx * push; b.y += dy * push;
            a.hit = b.hit = true;
          }
        }
      }
      for (const c of coins) constrain(c);
    }
  }
  function step() {
    let maxv = 0;
    for (const c of coins) {
      const vx = (c.x - c.px) * 0.992, vy = (c.y - c.py) * 0.992;
      c.px = c.x; c.py = c.y;
      c.x += vx; c.y += vy + G;
      c.hit = false;
      if (c.spin) c.spin += 0.32;
    }
    solve(4);
    for (const c of coins) {
      const floor = c.y >= B - c.r - 0.01;
      if (c.hit || floor) {
        const vx = c.x - c.px, vy = c.y - c.py;
        if (c.fresh) {
          c.fresh = false; c.spin = 0;
          const now = performance.now();
          if (now - lastClink > 45) { lastClink = now; sfx.clink(Math.min(1.4, 0.5 + Math.abs(c.vin || 0) / 3)); }
        }
        c.px = c.x - vx * 0.82; c.py = c.y - vy * 0.82;
      } else if (c.fresh) c.vin = c.y - c.py;
      maxv = Math.max(maxv, Math.abs(c.x - c.px) + Math.abs(c.y - c.py));
    }
    return maxv;
  }
  function draw() {
    g2.setTransform(1, 0, 0, 1, 0, 0);
    g2.clearRect(0, 0, cv.width, cv.height);
    g2.setTransform(s * dpr, 0, 0, s * dpr, 0, 0);
    g2.save(); g2.clip(clip);
    for (const c of coins) {
      let k = c.sq;
      if (c.spin) k = Math.min(SQ.length - 1, Math.round(Math.abs(Math.cos(c.spin)) * (SQ.length - 1)));
      const sp = SPR[c.kind][k];
      g2.save();
      g2.translate(c.x, c.y); g2.rotate(c.ang); g2.scale(1 / (s * dpr), 1 / (s * dpr));
      g2.drawImage(sp.cv, -sp.ox, -sp.oy);
      g2.restore();
    }
    g2.restore();
  }
  let waitDom = 0;
  function loop() {
    raf = 0;
    // pas encore (ou plus) dans la page : on patiente quelques frames puis on s'arrête
    if (!wrap.isConnected) { if (++waitDom < 240) raf = requestAnimationFrame(loop); return; }
    waitDom = 0;
    const v = step(); step();
    draw();
    calm = v < 0.02 && !coins.some((c) => c.fresh) ? calm + 1 : 0;
    if (calm < 25) raf = requestAnimationFrame(loop);
  }
  const wake = () => { calm = 0; if (!raf) raf = requestAnimationFrame(loop); };

  // ---------- Remplissage initial (empilement + relaxation) ----------
  const split = (pot) => { const n = Math.floor(pot + 1e-6); return { n, cu: pot - n > 0.004 }; };
  let cur = { n: 0, cu: false };
  function fill(pot) {
    coins.length = 0;
    cur = split(pot);
    const dx = r * 2.04, dy = Math.sqrt(3) * r * 1.02;
    let placed = 0;
    for (let row = 0; placed < cur.n && row < 200; row++) {
      const y = B - r - row * dy;
      const xs = [];
      for (let x = L + r + (row % 2 ? r : 0); x <= R - r; x += dx) xs.push(x);
      const need = cur.n - placed;
      const pick = need >= xs.length ? xs : xs.sort((a, b) => Math.abs(a - 100) - Math.abs(b - 100) + (rng() - 0.5) * 60).slice(0, need);
      for (const x of pick) { coins.push(mk(x + (rng() - 0.5) * r * 0.5, y + (rng() - 0.5) * r * 0.4)); placed++; }
    }
    if (cur.cu) { const top = coins.reduce((m, c) => Math.min(m, c.y), B); coins.push(mk(100 + (rng() - 0.5) * 30, top - r * 2, "cu")); }
    for (const c of coins) constrain(c);
    for (let i = 0; i < 60; i++) step();
    draw(); wake();
  }

  function spawn(kind = "au") {
    const c = mk(100 + (Math.random() - 0.5) * 22, 47, kind);
    c.px = c.x - (Math.random() - 0.5) * 1.2; c.py = c.y - 1.2;
    c.fresh = true; c.spin = Math.random() * 6;
    coins.push(c); wake();
  }

  function slotPoint() {
    const b = wrap.getBoundingClientRect();
    return { x: b.left + SLOT.x * s, y: b.top + SLOT.y * s };
  }

  function fly(from, delay) {
    const to = slotPoint();
    const c = document.createElement("div");
    c.className = "coin-drop";
    c.style.left = from.x - 14 + "px"; c.style.top = from.y - 14 + "px";
    document.body.append(c);
    const mx = (from.x + to.x) / 2 + (Math.random() - 0.5) * 160, my = Math.min(from.y, to.y) - 60 - Math.random() * 100;
    return c.animate([
      { transform: "translate(0,0) scale(.4) rotateY(0)", opacity: 0 },
      { transform: `translate(${mx - from.x}px, ${my - from.y}px) scale(1.1) rotateY(540deg)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${to.x - from.x}px, ${to.y - from.y - 6}px) scale(.55) rotateY(1080deg)`, opacity: 1, offset: 0.92 },
      { transform: `translate(${to.x - from.x}px, ${to.y - from.y + 4}px) scale(.45, .1) rotateY(1080deg)`, opacity: 0 },
    ], { duration: 950, delay, easing: "cubic-bezier(.4,.1,.3,1)", fill: "forwards" }).finished.then(() => { c.remove(); sfx.coin(); });
  }

  return {
    el: wrap,
    radius: r,
    fill,
    // Ajoute les étoiles correspondant au passage à `pot` ; `from` = point écran d'où elles s'envolent
    async drop(pot, from = null) {
      const next = split(pot);
      const add = Math.max(0, next.n - cur.n);
      const gap = Math.max(70, Math.min(220, 2200 / Math.max(1, add)));
      if (cur.cu && !next.cu) { const i = coins.findIndex((c) => c.kind === "cu"); if (i >= 0) coins.splice(i, 1); }
      const jobs = [];
      for (let i = 0; i < add; i++) {
        const d = i * gap;
        if (from && i < 30) jobs.push(fly(from, d).then(() => { spawn(); this.bump(true); }));
        else jobs.push(new Promise((res) => setTimeout(() => { spawn(); res(); }, d)));
      }
      if (next.cu && !cur.cu) jobs.push(new Promise((res) => setTimeout(() => { spawn("cu"); res(); }, add * gap + 150)));
      cur = next;
      await Promise.all(jobs);
    },
    // Secoue le bocal : les étoiles sautent puis se réinstallent
    shake(force = 1) {
      for (const c of coins) {
        const depth = Math.max(0, 1 - (B - c.y) / 120);
        c.py = c.y + (1 + Math.random() * 2.2) * force * (1 - depth * 0.6);
        c.px = c.x + (Math.random() - 0.5) * 1.6 * force;
      }
      wrap.animate([{ transform: "rotate(0)" }, { transform: "rotate(-4deg)" }, { transform: "rotate(3deg)" }, { transform: "rotate(-1.5deg)" }, { transform: "rotate(0)" }], { duration: 480, easing: "ease-out" });
      wake();
    },
    bump(small = false) {
      wrap.animate(small
        ? [{ transform: "scale(1)" }, { transform: "scale(1.015,.99)" }, { transform: "scale(1)" }]
        : [{ transform: "scale(1)" }, { transform: "scale(1.05,.95)" }, { transform: "scale(.98,1.03)" }, { transform: "scale(1)" }], { duration: small ? 200 : 420, easing: "ease-out" });
    },
  };
}
