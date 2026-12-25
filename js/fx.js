import { h, sleep } from "./util.js";
import { sfx } from "./sfx.js";

export function toast(msg, ms = 2600) {
  const t = h("div", { class: "toast" }, msg);
  document.body.append(t);
  setTimeout(() => { t.style.transition = "opacity .3s"; t.style.opacity = 0; setTimeout(() => t.remove(), 300); }, ms);
}

// Effet machine à écrire
let typeGen = 0;
// Coupe net toute frappe en cours (texte complété, son arrêté) : appelé à chaque changement d'écran
export function stopTyping() {
  typeGen++;
  sfx.hushTyping();
}
export async function typewrite(el, text, speed = 22) {
  const gen = typeGen;
  // Réserver la hauteur finale pour que rien ne saute pendant la frappe
  el.textContent = text;
  if (el.isConnected) el.style.minHeight = el.offsetHeight + "px";
  else requestAnimationFrame(() => { const t = el.textContent; el.textContent = text; el.style.minHeight = el.offsetHeight + "px"; el.textContent = t; });
  el.textContent = "";
  el.classList.add("caret");
  let skip = false;
  const onTap = () => (skip = true);
  el.addEventListener("click", onTap);
  for (let i = 0; i < text.length; i++) {
    if (skip || gen !== typeGen || !el.isConnected) { el.textContent = text; break; }
    el.textContent += text[i];
    if (text[i] !== " " && i % 2 === 0 && !document.hidden) sfx.type();
    await sleep(text[i] === "." || text[i] === "\n" ? speed * 8 : speed + Math.random() * speed);
  }
  el.classList.remove("caret");
  el.removeEventListener("click", onTap);
  if (gen === typeGen) sfx.hushTyping();
}

// Confettis façon bouts de papier + étoiles : un seul canvas (bien plus fluide que des centaines d'éléments DOM)
let confettiLayer = null;
export function confetti(n = 90) {
  n = Math.min(n, 140);
  const W = innerWidth, H = innerHeight, dpr = Math.min(1.5, devicePixelRatio || 1);
  if (!confettiLayer) {
    const cv = document.createElement("canvas");
    cv.className = "confetti";
    confettiLayer = { cv, c: cv.getContext("2d"), parts: [], raf: 0 };
  }
  const L = confettiLayer;
  if (!L.cv.isConnected) document.body.append(L.cv);
  if (L.cv.width !== Math.round(W * dpr) || L.cv.height !== Math.round(H * dpr)) { L.cv.width = Math.round(W * dpr); L.cv.height = Math.round(H * dpr); }
  const colors = ["#d4a62a", "#f3d27a", "#b3261e", "#f4ecd8", "#d6b47a", "#1f3a5f"];
  for (let i = 0; i < n; i++) {
    const coin = i % 5 === 0;
    L.parts.push({
      x: Math.random() * W, y: -20 - Math.random() * H * 0.35,
      vx: (Math.random() - 0.5) * 1.2, vy: 1.6 + Math.random() * 2.2,
      w: coin ? 13 : 6 + Math.random() * 7, h: coin ? 13 : 8 + Math.random() * 9,
      a: Math.random() * 6.28, va: (Math.random() - 0.5) * 0.25,
      ph: Math.random() * 6.28, vp: 0.08 + Math.random() * 0.12,
      col: colors[i % colors.length], coin,
    });
  }
  if (L.raf) return;
  let last = performance.now();
  const step = (now) => {
    const dt = Math.min(3, (now - last) / 16.7); last = now;
    const { c, parts } = L;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, L.cv.width, L.cv.height);
    let k = 0;
    for (const p of parts) {
      p.ph += p.vp * dt; p.a += p.va * dt;
      p.x += (p.vx + Math.sin(p.ph) * 0.8) * dt; p.y += p.vy * dt;
      if (p.y > H + 30) continue;
      parts[k++] = p;
      const fl = Math.cos(p.ph * 1.3); // retournement 3D simulé
      const cs = Math.cos(p.a), sn = Math.sin(p.a);
      c.setTransform(cs * dpr, sn * dpr, -sn * fl * dpr, cs * fl * dpr, p.x * dpr, p.y * dpr);
      if (p.coin) {
        c.fillStyle = Math.abs(fl) > 0.5 ? "#f3d27a" : "#c4951f";
        c.beginPath();
        for (let j = 0; j < 10; j++) { const an = -1.5708 + j * 0.6283, rr = j % 2 ? p.w * 0.24 : p.w * 0.56; c.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); }
        c.fill();
      } else {
        c.fillStyle = p.col; c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
    }
    parts.length = k;
    if (k) L.raf = requestAnimationFrame(step);
    else { L.raf = 0; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, L.cv.width, L.cv.height); L.cv.remove(); }
  };
  L.raf = requestAnimationFrame(step);
}

// Pièces qui volent d'un point vers un élément cible
export async function coinsTo(target, count = 8, from = null) {
  if (!target) return;
  const tr = target.getBoundingClientRect();
  const tx = tr.left + tr.width / 2 - 14, ty = tr.top + tr.height * 0.35;
  const fx = from ? from.x : window.innerWidth / 2, fy = from ? from.y : window.innerHeight * 0.75;
  const jobs = [];
  for (let i = 0; i < count; i++) {
    const c = h("div", { class: "coin-drop", style: { left: fx + "px", top: fy + "px" } });
    document.body.append(c);
    const midX = (fx + tx) / 2 + (Math.random() - 0.5) * 220;
    const midY = Math.min(fy, ty) - 80 - Math.random() * 120;
    const anim = c.animate(
      [
        { transform: "translate(0,0) scale(.4) rotateY(0)", opacity: 0 },
        { transform: `translate(${midX - fx}px, ${midY - fy}px) scale(1.15) rotateY(540deg)`, opacity: 1, offset: 0.5 },
        { transform: `translate(${tx - fx}px, ${ty - fy}px) scale(.7) rotateY(1080deg)`, opacity: 1 },
      ],
      { duration: 900 + Math.random() * 300, delay: i * 90, easing: "cubic-bezier(.4,.1,.3,1)", fill: "forwards" }
    );
    jobs.push(anim.finished.then(() => { sfx.coin(); c.remove(); }));
  }
  await Promise.all(jobs);
}

// Compteur animé (odomètre)
export function countUp(el, from, to, ms = 1400, fmt = (v) => Math.round(v).toString()) {
  return new Promise((res) => {
    const start = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - start) / ms);
      const e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(from + (to - from) * e);
      if (p < 1) requestAnimationFrame(step);
      else res();
    };
    requestAnimationFrame(step);
  });
}

// Particules de poussière dans la lumière de la lampe
export function dust(n = 18) {
  const wrap = h("div", { class: "dust" });
  for (let i = 0; i < n; i++) {
    const el = h("i", {
      style: {
        left: Math.random() * 100 + "vw",
        top: 100 + Math.random() * 20 + "vh",
        animationDuration: 18 + Math.random() * 26 + "s",
        animationDelay: -Math.random() * 40 + "s",
        opacity: 0.3 + Math.random() * 0.6,
        transform: `scale(${0.5 + Math.random()})`,
      },
    });
    el.style.setProperty("--dx", (Math.random() - 0.5) * 120 + "px");
    wrap.append(el);
  }
  document.body.append(wrap);
}

// ---------- Modales (remplacent alert / confirm / prompt) ----------
// actions : [{ label, value, kind: "ink" | "dark" | "" (rouge) | "ghost", icon }]
export function modal({ title, text, body, actions = [{ label: "OK", value: true }], dismiss = null, stamp = null }) {
  return new Promise((resolve) => {
    const prevFocus = document.activeElement;
    const box = h("div", { class: "modal paper", role: "dialog", "aria-modal": "true" });
    const bg = h("div", { class: "modal-bg" }, box);
    const close = (v) => {
      document.removeEventListener("keydown", onKey);
      box.classList.add("out"); bg.classList.add("out");
      setTimeout(() => { bg.remove(); prevFocus?.focus?.(); }, 220);
      resolve(v);
    };
    const onKey = (e) => { if (e.key === "Escape") close(dismiss); };
    document.addEventListener("keydown", onKey);
    bg.addEventListener("click", (e) => { if (e.target === bg) close(dismiss); });
    if (stamp) box.append(h("div", { class: "modal-stamp" }, stamp));
    if (title) box.append(h("h3", { class: "h-type" }, title));
    if (text) box.append(h("p", { class: "modal-text" }, text));
    if (body) box.append(typeof body === "function" ? body(close) : body);
    const row = h("div", { class: "modal-actions" });
    actions.forEach((a) => {
      const b = h("button", { class: "btn small " + (a.kind ?? "") }, a.label);
      b.onclick = async () => {
        if (a.validate) { const v = await a.validate(); if (v === false) return; close(v === true ? a.value : v); }
        else close(a.value);
      };
      row.append(b);
    });
    if (actions.length) box.append(row);
    document.body.append(bg);
    sfx.paper();
    requestAnimationFrame(() => (box.querySelector("[autofocus]") || row.lastChild)?.focus?.({ preventScroll: true }));
  });
}

export const confirmBox = (text, { title = "Confirmation", ok = "Confirmer", cancel = "Annuler", danger = false } = {}) =>
  modal({ title, text, dismiss: false, stamp: danger ? "ATTENTION" : null, actions: [{ label: cancel, value: false, kind: "ghost" }, { label: ok, value: true, kind: danger ? "" : "ink" }] });
