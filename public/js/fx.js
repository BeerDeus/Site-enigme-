import { h, sleep } from "./util.js";
import { sfx } from "./sfx.js";

export function toast(msg, ms = 2600) {
  const t = h("div", { class: "toast" }, msg);
  document.body.append(t);
  setTimeout(() => { t.style.transition = "opacity .3s"; t.style.opacity = 0; setTimeout(() => t.remove(), 300); }, ms);
}

// Effet machine à écrire
export async function typewrite(el, text, speed = 22) {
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
    if (skip || !el.isConnected) { el.textContent = text; break; }
    el.textContent += text[i];
    if (text[i] !== " " && i % 2 === 0) sfx.type();
    await sleep(text[i] === "." || text[i] === "\n" ? speed * 8 : speed + Math.random() * speed);
  }
  el.classList.remove("caret");
  el.removeEventListener("click", onTap);
}

// Confettis façon bouts de papier + pièces
export function confetti(n = 90) {
  const wrap = h("div", { class: "confetti" });
  const colors = ["#d4a62a", "#f3d27a", "#b3261e", "#f4ecd8", "#d6b47a", "#1f3a5f"];
  for (let i = 0; i < n; i++) {
    const c = colors[i % colors.length];
    const coin = i % 5 === 0;
    const el = h("i", {
      style: {
        left: Math.random() * 100 + "vw",
        background: coin ? `radial-gradient(circle at 35% 30%, #fff4c2, #f3d27a 30%, #d4a62a 60%, #a77a12)` : c,
        borderRadius: coin ? "50%" : "1px",
        width: coin ? "14px" : 6 + Math.random() * 8 + "px",
        height: coin ? "14px" : 8 + Math.random() * 10 + "px",
        animationDuration: 2.2 + Math.random() * 2.5 + "s",
        animationDelay: Math.random() * 0.8 + "s",
      },
    });
    el.style.setProperty("--dx", (Math.random() - 0.5) * 200 + "px");
    el.style.setProperty("--r", (Math.random() - 0.5) * 1440 + "deg");
    wrap.append(el);
  }
  document.body.append(wrap);
  setTimeout(() => wrap.remove(), 6000);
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
    requestAnimationFrame(() => (box.querySelector("input, select, textarea") || row.lastChild)?.focus?.({ preventScroll: true }));
  });
}

export const confirmBox = (text, { title = "Confirmation", ok = "Confirmer", cancel = "Annuler", danger = false } = {}) =>
  modal({ title, text, dismiss: false, stamp: danger ? "ATTENTION" : null, actions: [{ label: cancel, value: false, kind: "ghost" }, { label: ok, value: true, kind: danger ? "" : "ink" }] });
