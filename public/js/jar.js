// Bocal "pièce à conviction" qui se remplit de pièces d'or
let uid = 0;

export function createJar() {
  const id = "j" + ++uid;
  const wrap = document.createElement("div");
  wrap.className = "jar";
  wrap.innerHTML = `
  <svg viewBox="0 0 130 160">
    <defs>
      <clipPath id="${id}c"><path d="M30 34 Q14 40 14 60 L14 142 Q14 154 28 154 L102 154 Q116 154 116 142 L116 60 Q116 40 100 34 Z"/></clipPath>
      <linearGradient id="${id}g" x1="0" x2="1">
        <stop offset="0" stop-color="#a77a12"/><stop offset=".35" stop-color="#f3d27a"/><stop offset=".6" stop-color="#d4a62a"/><stop offset="1" stop-color="#8a620c"/>
      </linearGradient>
      <pattern id="${id}p" width="22" height="11" patternUnits="userSpaceOnUse">
        <ellipse cx="11" cy="6" rx="10" ry="4.2" fill="#e8bf4a" stroke="#8a620c" stroke-width=".8"/>
        <ellipse cx="0" cy="0.5" rx="10" ry="4.2" fill="#f3d27a" stroke="#8a620c" stroke-width=".8"/>
        <ellipse cx="22" cy="0.5" rx="10" ry="4.2" fill="#f3d27a" stroke="#8a620c" stroke-width=".8"/>
      </pattern>
      <linearGradient id="${id}glass" x1="0" x2="1">
        <stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".2" stop-color="#fff" stop-opacity=".05"/>
        <stop offset=".8" stop-color="#fff" stop-opacity=".02"/><stop offset="1" stop-color="#fff" stop-opacity=".18"/>
      </linearGradient>
    </defs>
    <ellipse cx="65" cy="156" rx="52" ry="5" fill="rgba(0,0,0,.35)"/>
    <path d="M30 34 Q14 40 14 60 L14 142 Q14 154 28 154 L102 154 Q116 154 116 142 L116 60 Q116 40 100 34 Z" fill="rgba(40,30,20,.35)"/>
    <g clip-path="url(#${id}c)">
      <g class="fill" style="transition: transform 1.8s cubic-bezier(.3,1.2,.4,1); transform: translateY(130px)">
        <rect x="0" y="34" width="130" height="200" fill="url(#${id}g)"/>
        <rect x="0" y="34" width="130" height="200" fill="url(#${id}p)" opacity=".85"/>
        <path class="wave" d="M-40 34 Q-25 28 -10 34 T20 34 T50 34 T80 34 T110 34 T140 34 T170 34 V44 H-40Z" fill="#f7dc8a">
          <animateTransform attributeName="transform" type="translate" from="0 0" to="30 0" dur="2.4s" repeatCount="indefinite"/>
        </path>
        <g class="sparkles">
          <circle cx="40" cy="44" r="1.6" fill="#fff"><animate attributeName="opacity" values="0;1;0" dur="1.9s" repeatCount="indefinite"/></circle>
          <circle cx="88" cy="52" r="1.3" fill="#fff"><animate attributeName="opacity" values="0;1;0" dur="2.6s" begin=".7s" repeatCount="indefinite"/></circle>
          <circle cx="64" cy="70" r="1.1" fill="#fff"><animate attributeName="opacity" values="0;1;0" dur="2.2s" begin="1.3s" repeatCount="indefinite"/></circle>
        </g>
      </g>
    </g>
    <path d="M30 34 Q14 40 14 60 L14 142 Q14 154 28 154 L102 154 Q116 154 116 142 L116 60 Q116 40 100 34 Z" fill="url(#${id}glass)" stroke="rgba(240,230,210,.65)" stroke-width="2.2"/>
    <path d="M22 62 Q22 50 30 45" stroke="rgba(255,255,255,.6)" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M22 72 L22 120" stroke="rgba(255,255,255,.3)" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M106 80 L106 130" stroke="rgba(255,255,255,.15)" stroke-width="2" fill="none" stroke-linecap="round"/>
    <!-- couvercle -->
    <rect x="27" y="14" width="76" height="20" rx="3" fill="#6d6f72"/>
    <rect x="27" y="14" width="76" height="20" rx="3" fill="url(#${id}g)" opacity=".25"/>
    <g stroke="#4a4c4f" stroke-width="1.2">${Array.from({ length: 12 }, (_, i) => `<line x1="${32 + i * 6}" y1="16" x2="${32 + i * 6}" y2="32"/>`).join("")}</g>
    <rect x="27" y="14" width="76" height="5" rx="2" fill="rgba(255,255,255,.25)"/>
    <rect x="58" y="8" width="14" height="8" rx="1" fill="#3a2c22"/>
    <!-- ficelle + étiquette -->
    <path d="M100 36 Q112 40 118 48" stroke="#c9b48a" stroke-width="1.4" fill="none"/>
    <!-- étiquette papier sur le bocal -->
    <g transform="rotate(-4 65 112)">
      <rect x="34" y="100" width="62" height="26" fill="#f4ecd8" stroke="rgba(0,0,0,.25)"/>
      <text x="65" y="111" text-anchor="middle" font-family="Special Elite, monospace" font-size="7" fill="#5b4d3d">PIÈCE À CONVICTION</text>
      <text x="65" y="121" text-anchor="middle" font-family="Bebas Neue, sans-serif" font-size="9" fill="#b3261e" letter-spacing="1">N° 0803</text>
    </g>
  </svg>`;
  const fill = wrap.querySelector(".fill");

  return {
    el: wrap,
    set(frac, animate = true) {
      const f = Math.max(0, Math.min(1, frac));
      // 0 → fond (y +122), 1 → haut (y +2)
      const y = 122 - f * 116;
      if (!animate) {
        fill.style.transition = "none";
        fill.style.transform = `translateY(${y}px)`;
        fill.getBoundingClientRect();
        fill.style.transition = "";
      } else {
        fill.style.transform = `translateY(${y}px)`;
      }
    },
    bump() {
      wrap.animate([{ transform: "scale(1)" }, { transform: "scale(1.06,.95)" }, { transform: "scale(.98,1.03)" }, { transform: "scale(1)" }], { duration: 420, easing: "ease-out" });
    },
  };
}
