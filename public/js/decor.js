import { h } from "./util.js";

// Décor du bureau : fil rouge, tasse fumante, polaroïd, crayon, trace de tasse — avec parallaxe
let sirenEl = null;
export function sirenFlash() {
  if (!sirenEl) return;
  sirenEl.classList.remove("on"); void sirenEl.offsetWidth; sirenEl.classList.add("on");
}

const MUG = `<svg class="mug" viewBox="0 0 120 150">
    <g class="steam" fill="none" stroke="rgba(255,240,220,.6)" stroke-width="3" stroke-linecap="round">
      <path d="M50 50 q-8 -12 0 -24 q8 -12 0 -24"/><path d="M64 52 q-8 -12 0 -24 q8 -12 0 -24"/><path d="M78 50 q-8 -12 0 -24 q8 -12 0 -24"/>
    </g>
    <ellipse cx="64" cy="142" rx="44" ry="7" fill="rgba(0,0,0,.45)"/>
    <path d="M24 62 h80 v58 a20 20 0 0 1 -20 20 h-40 a20 20 0 0 1 -20 -20z" fill="#e9dcbd"/>
    <path d="M24 62 h80 v58 a20 20 0 0 1 -20 20 h-40 a20 20 0 0 1 -20 -20z" fill="url(#mugShade)"/>
    <path d="M104 76 h6 a14 14 0 0 1 0 28 h-6" fill="none" stroke="#d9c79e" stroke-width="7"/>
    <ellipse cx="64" cy="62" rx="40" ry="8" fill="#cdb98e"/>
    <ellipse cx="64" cy="63" rx="35" ry="6" fill="#3b2314"/>
    <ellipse cx="56" cy="62" rx="10" ry="1.6" fill="rgba(255,255,255,.25)"/>
    <text x="64" y="108" text-anchor="middle" font-family="Bebas Neue, sans-serif" font-size="16" fill="#b3261e" letter-spacing="1">POLICE</text>
    <defs><linearGradient id="mugShade" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".25"/><stop offset=".35" stop-color="#fff" stop-opacity=".15"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient></defs>
  </svg>`;
// Tasse POLICE posée sur le bureau (réutilisée au premier plan de l'accueil)
export function mugEl(cls = "") { const w = document.createElement("div"); w.className = "mug-wrap " + cls; w.innerHTML = MUG.replace(/mugShade/g, "mugShade2"); return w; }

export function desk() {
  const d = h("div", { class: "decor", "aria-hidden": "true" });
  d.innerHTML = `
  <svg class="string" viewBox="0 0 400 900" preserveAspectRatio="none">
    <path d="M-10 120 Q 120 190 230 150 T 420 240" stroke="#b3261e" stroke-width="1.6" fill="none" opacity=".55"/>
    <path d="M-10 620 Q 140 560 260 640 T 420 600" stroke="#b3261e" stroke-width="1.4" fill="none" opacity=".4"/>
  </svg>
  <svg class="ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="38" fill="none" stroke="#6b4a22" stroke-width="5" stroke-dasharray="180 12 40 8"/><circle cx="50" cy="50" r="33" fill="none" stroke="#6b4a22" stroke-width="1.5" opacity=".6"/></svg>
  ${MUG}
  <svg class="polaroid" viewBox="0 0 110 130">
    <rect width="110" height="130" fill="#f6f0e2"/>
    <rect x="8" y="8" width="94" height="90" fill="#3a2c22"/>
    <circle cx="70" cy="34" r="12" fill="#e9c98a" opacity=".8"/>
    <path d="M8 98 L30 66 L46 80 L66 56 L102 98Z" fill="#1a120d"/>
    <path d="M44 98 v-22 a8 8 0 0 1 16 0 v22" fill="#b3261e" opacity=".7"/>
    <text x="55" y="118" text-anchor="middle" font-family="Caveat, cursive" font-size="13" fill="#1f3a5f">suspect n°1 ?</text>
    <rect x="35" y="-6" width="40" height="14" fill="rgba(245,235,200,.6)" transform="rotate(-6 55 0)"/>
  </svg>
  <svg class="pencil" viewBox="0 0 160 20">
    <rect x="20" y="4" width="120" height="12" fill="#c9982e"/><rect x="20" y="4" width="120" height="4" fill="#e2b84a"/>
    <rect x="130" y="4" width="14" height="12" fill="#9aa0a6"/><rect x="144" y="4" width="12" height="12" rx="3" fill="#d98f8f"/>
    <path d="M20 4 L4 10 L20 16Z" fill="#e9cfa0"/><path d="M8.5 8.3 L4 10 L8.5 11.7Z" fill="#26201a"/>
  </svg>`;
  document.body.append(d);

  // Ambiance film noir : ombre de stores vénitiens qui dérive + gyrophare lointain de temps en temps
  const blinds = h("div", { class: "blinds", "aria-hidden": "true" });
  const siren = h("div", { class: "siren", "aria-hidden": "true" }, h("i", { class: "r" }), h("i", { class: "b" }));
  // Premier plan (masqué dans une affaire) : ombre de ventilateur au plafond, poussières dans la lumière, papillon de nuit
  const fg = h("div", { class: "fg", "aria-hidden": "true" });
  fg.innerHTML = `
    <svg class="fan" viewBox="-100 -100 200 200"><g fill="rgba(0,0,0,.9)">
      <path d="M0 0 C 20 -10, 70 -30, 96 -14 C 98 -4, 60 8, 0 0Z"/>
      <path d="M0 0 C 20 -10, 70 -30, 96 -14 C 98 -4, 60 8, 0 0Z" transform="rotate(120)"/>
      <path d="M0 0 C 20 -10, 70 -30, 96 -14 C 98 -4, 60 8, 0 0Z" transform="rotate(240)"/>
      <circle r="9"/></g></svg>
    <div class="motes">${Array.from({ length: 7 }, (_, i) => `<i style="left:${8 + i * 13 + Math.random() * 6}%;top:${10 + Math.random() * 70}%;animation-duration:${14 + Math.random() * 12}s;animation-delay:${-Math.random() * 20}s"></i>`).join("")}</div>
    <svg class="moth" viewBox="0 0 30 20"><g fill="#d9c7a0"><path class="w1" d="M15 10 C 9 0, 1 2, 2 9 C 3 13, 10 13, 15 10Z"/><path class="w2" d="M15 10 C 21 0, 29 2, 28 9 C 27 13, 20 13, 15 10Z"/></g><ellipse cx="15" cy="10.5" rx="1.6" ry="4.5" fill="#6b5536"/></svg>`;
  document.body.append(blinds, siren, fg);
  sirenEl = siren;
  // Papillon de nuit qui traverse de temps en temps, attiré par la lampe
  const moth = fg.querySelector(".moth");
  const flyMoth = () => {
    if (document.visibilityState === "visible" && !document.body.classList.contains("in-case") && !document.querySelector(".modal-bg, .overlay")) {
      const W = innerWidth, H = innerHeight, ltr = Math.random() < 0.5;
      const pts = Array.from({ length: 7 }, (_, i) => {
        const t = i / 6;
        return { x: (ltr ? -40 + t * (W + 80) : W + 40 - t * (W + 80)), y: H * (0.12 + 0.25 * Math.sin(t * 3.1 + Math.random())) + (Math.random() - 0.5) * 60 };
      });
      moth.animate(pts.map((p, i) => ({ transform: `translate(${p.x}px, ${p.y}px) rotate(${(ltr ? 1 : -1) * 70 + (Math.random() - 0.5) * 40}deg)`, opacity: i === 0 || i === 6 ? 0 : 0.9 })),
        { duration: 7000 + Math.random() * 3000, easing: "ease-in-out" });
    }
    setTimeout(flyMoth, 40000 + Math.random() * 50000);
  };
  setTimeout(flyMoth, 16000);
  const sirenLoop = () => {
    setTimeout(() => {
      if (document.visibilityState === "visible" && !document.body.classList.contains("in-case") && !document.querySelector(".game-hud, .ci, .modal-bg")) {
        siren.classList.remove("on"); void siren.offsetWidth; siren.classList.add("on");
      }
      sirenLoop();
    }, 22000 + Math.random() * 28000);
  };
  setTimeout(() => { if (!document.body.classList.contains("in-case")) siren.classList.add("on"); sirenLoop(); }, 6000);

  // Parallaxe : défilement + inclinaison (souris / gyroscope si dispo)
  const layers = [
    [d.querySelector(".mug"), 0.06, 14],
    [d.querySelector(".polaroid"), -0.18, -10],
    [d.querySelector(".pencil"), 0.12, 8],
    [d.querySelector(".ring"), 0.08, 5],
    [d.querySelector(".string"), 0.05, 3],
  ];
  const base = new Map(layers.map(([el]) => [el, getComputedStyle(el).transform === "none" ? "" : getComputedStyle(el).transform]));
  let tx = 0, ty = 0, raf = 0;
  const apply = () => {
    raf = 0;
    const sy = window.scrollY;
    for (const [el, k, m] of layers) el.style.transform = `translate3d(${tx * m}px, ${Math.round(-sy * k + ty * m)}px, 0) ${base.get(el)}`;
  };
  const req = () => { if (!raf) raf = requestAnimationFrame(apply); };
  window.addEventListener("scroll", req, { passive: true });
  window.addEventListener("pointermove", (e) => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; req(); }, { passive: true });
  // gyroscope : on ignore les micro-variations (évite de redessiner 60 fois/s pour rien)
  window.addEventListener("deviceorientation", (e) => {
    if (e.gamma == null) return;
    const nx = Math.round(Math.max(-1, Math.min(1, e.gamma / 30)) * 0.5 * 20) / 20, ny = Math.round(Math.max(-1, Math.min(1, (e.beta - 45) / 30)) * 0.5 * 20) / 20;
    if (nx === tx && ny === ty) return;
    tx = nx; ty = ny; req();
  }, { passive: true });
  apply();
}

// Inclinaison 3D d'une carte sous le doigt
export function tilt(el, max = 6) {
  el.classList.add("tilt");
  const move = (e) => {
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${-y * max}deg) rotateY(${x * max}deg) translateZ(0)`;
  };
  const reset = () => (el.style.transform = "");
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerleave", reset);
  el.addEventListener("pointerup", reset);
  el.addEventListener("pointercancel", reset);
  return el;
}

// Petites étincelles dorées à un point
export function sparkles(x, y, n = 8) {
  for (let i = 0; i < n; i++) {
    const s = h("i", { class: "sparkle", style: { left: x - 3 + "px", top: y - 3 + "px", animationDelay: Math.random() * 0.15 + "s" } });
    const a = Math.random() * Math.PI * 2, r = 20 + Math.random() * 30;
    s.style.setProperty("--dx", Math.cos(a) * r + "px");
    s.style.setProperty("--dy", Math.sin(a) * r + "px");
    document.body.append(s);
    setTimeout(() => s.remove(), 900);
  }
}

// Horloge à volets (split-flap)
export function flipClock() {
  const el = h("div", { class: "flip" });
  let prev = "";
  return {
    el,
    set(text) {
      if (text === prev) return;
      if (text.length !== prev.length) {
        el.innerHTML = "";
        for (const ch of text) el.append(h("div", { class: "cell" + (/\d/.test(ch) ? "" : " sep") }, h("span", {}, ch)));
      } else {
        [...text].forEach((ch, i) => {
          if (ch === prev[i]) return;
          const cell = el.children[i];
          cell.classList.remove("go");
          cell.firstChild.textContent = ch;
          void cell.offsetWidth;
          cell.classList.add("go");
        });
      }
      prev = text;
    },
  };
}
