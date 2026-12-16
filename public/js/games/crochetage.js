import { h } from "../util.js";
import { sfx } from "../sfx.js";
import { tuned, vary } from "./tune.js";

const CFG = {
  1: { pins: 6, arc: 38, speed: 180, picks: 3 },
  2: { pins: 7, arc: 32, speed: 210, picks: 3 },
  3: { pins: 8, arc: 26, speed: 240, picks: 3 },
  4: { pins: 9, arc: 22, speed: 270, picks: 2 },
};

const NS = "http://www.w3.org/2000/svg";
const polar = (a, r) => [100 + r * Math.cos((a - 90) * Math.PI / 180), 100 + r * Math.sin((a - 90) * Math.PI / 180)];
const arcPath = (a1, a2, r) => {
  const [x1, y1] = polar(a1, r), [x2, y2] = polar(a2, r);
  return `M${x1} ${y1} A${r} ${r} 0 ${a2 - a1 > 180 ? 1 : 0} 1 ${x2} ${y2}`;
};

export default {
  cfg: CFG,
  id: "crochetage",
  name: "Crochetage",
  icon: "crochet",
  cat: "Précision",
  titles: ["Le coffre du notaire", "La serrure à goupilles", "Le cadenas du hangar", "La chambre forte"],
  brief(level, opts) {
    const c = tuned(CFG, level, opts);
    return {
      story: "La porte du bureau du suspect est verrouillée. Votre crochet doit soulever chaque goupille au moment exact.",
      rules: [
        `Touchez quand l'aiguille traverse la zone dorée : ${c.pins} goupilles à soulever.`,
        `Vous avez ${c.picks} crochets : chaque raté en casse un.`,
        "À chaque goupille, la zone rétrécit et l'aiguille accélère.",
      ],
    };
  },
  howto: [
    { icon: "horloge", text: "L'aiguille rouge tourne autour du cadran : suivez-la des yeux." },
    { icon: "crochet", text: "Touchez l'écran quand elle traverse la zone dorée : une goupille se lève." },
    { icon: "croix", text: "Touchez à côté et un crochet casse. Plus de crochets, essai perdu." },
  ],
  tips(m, level) {
    if (!m?.progress) return null;
    const [n, total] = m.progress;
    if (m.early > m.late) return vary([
      "Tu as souvent touché trop tôt : attends que la pointe de l'aiguille soit DANS l'or, pas à son bord.",
      `${m.early} touche${m.early > 1 ? "s" : ""} avant la zone : laisse l'aiguille entrer dans l'or, il y a plus de temps qu'il n'y paraît.`,
    ], n, level);
    if (m.late > m.early) return vary([
      "Tu as souvent touché trop tard : l'aiguille accélère, déclenche dès qu'elle touche le bord doré.",
      `${m.late} touche${m.late > 1 ? "s" : ""} après la zone : anticipe un peu, surtout quand l'aiguille change de sens.`,
    ], n, level);
    return total - n <= 2
      ? `${n} goupilles sur ${total} : la serrure cédait presque ! Respire entre deux touches.`
      : "Ne te presse pas : laisse l'aiguille faire un tour pour sentir sa vitesse avant de toucher.";
  },
  mount(board, g) {
    const c = tuned(CFG, g.level, g.opts);
    let pin = 0, picks = c.picks, angle = 0, dir = 1, speed = c.speed, arc = c.arc, target = 0, alive = true, last = g.now(), ended = false, early = 0, late = 0;

    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 200 200");
    svg.style.cssText = "width:100%;max-width:360px;display:block;margin:0 auto;touch-action:manipulation;cursor:pointer;filter:drop-shadow(0 10px 18px rgba(0,0,0,.5))";
    svg.innerHTML = `
      <defs>
        <radialGradient id="brass" cx=".4" cy=".35"><stop offset="0" stop-color="#f6dc8c"/><stop offset=".55" stop-color="#c9982e"/><stop offset="1" stop-color="#7a5510"/></radialGradient>
        <radialGradient id="steel" cx=".4" cy=".35"><stop offset="0" stop-color="#e9ecef"/><stop offset=".6" stop-color="#9aa0a6"/><stop offset="1" stop-color="#55595e"/></radialGradient>
      </defs>
      <circle cx="100" cy="100" r="96" fill="url(#brass)"/>
      <circle cx="100" cy="100" r="86" fill="#2a1d15"/>
      <g class="ticks"></g>
      <path class="zone" stroke="#f3d27a" stroke-width="14" fill="none" stroke-linecap="round" style="filter:drop-shadow(0 0 6px #f3d27a)"/>
      <circle cx="100" cy="100" r="54" fill="url(#steel)"/>
      <path d="M100 82a8 8 0 0 1 5 14l4 22h-18l4-22a8 8 0 0 1 5-14Z" fill="#1d1612"/>
      <g class="needle"><line x1="100" y1="100" x2="100" y2="20" stroke="#b3261e" stroke-width="4" stroke-linecap="round"/><circle cx="100" cy="100" r="6" fill="#b3261e"/></g>
      <g class="pins"></g>`;
    const ticks = svg.querySelector(".ticks");
    for (let i = 0; i < 60; i++) {
      const [x1, y1] = polar(i * 6, 84), [x2, y2] = polar(i * 6, i % 5 ? 80 : 75);
      const l = document.createElementNS(NS, "line");
      l.setAttribute("x1", x1); l.setAttribute("y1", y1); l.setAttribute("x2", x2); l.setAttribute("y2", y2);
      l.setAttribute("stroke", "#d6b47a"); l.setAttribute("stroke-width", i % 5 ? 0.8 : 1.6); l.setAttribute("opacity", ".7");
      ticks.append(l);
    }
    const zone = svg.querySelector(".zone");
    const needle = svg.querySelector(".needle");
    const pinsG = svg.querySelector(".pins");
    for (let i = 0; i < c.pins; i++) {
      const x = 100 - (c.pins - 1) * 9 + i * 18;
      const r = document.createElementNS(NS, "rect");
      r.setAttribute("x", x - 4); r.setAttribute("y", 192); r.setAttribute("width", 8); r.setAttribute("height", 6); r.setAttribute("rx", 2);
      r.setAttribute("fill", "#55595e");
      pinsG.append(r);
    }
    board.append(h("div", { class: "g-card", style: { padding: "18px 10px" } }, svg));
    const msg = h("div", { class: "g-msg" }, "Touchez n'importe où sur le cadran");
    board.append(msg);

    const newTarget = () => {
      let a;
      do { a = g.rng() * 360; } while (Math.abs(((a - angle + 540) % 360) - 180) < 70);
      target = a;
      zone.setAttribute("d", arcPath(target - arc / 2, target + arc / 2, 70));
    };
    const upd = () => g.info(`Goupilles ${pin}/${c.pins} · crochets ${"I".repeat(picks)}`);
    newTarget(); upd();

    const loop = () => {
      if (!alive) return;
      const t = g.now(), dt = Math.min(0.05, (t - last) / 1000); last = t; // horloge de jeu : figée pendant la pause
      if (!g.paused) angle = (angle + dir * speed * dt + 360) % 360;
      needle.setAttribute("transform", `rotate(${angle} 100 100)`);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);

    svg.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      if (ended || g.paused) return;
      const d = Math.abs(((angle - target + 540) % 360) - 180);
      if (d <= arc / 2 + 3) {
        sfx.unlock();
        pinsG.children[pin].setAttribute("fill", "#f3d27a");
        pinsG.children[pin].animate([{ transform: "translateY(0)" }, { transform: "translateY(-8px)" }], { duration: 200, fill: "forwards" });
        pin++;
        msg.textContent = "Clic ! Goupille levée.";
        msg.className = "g-msg good";
        if (pin >= c.pins) { ended = true; upd(); return g.timeout(() => g.done(true, `${c.picks - picks} crochet(s) cassé(s)`, { progress: [pin, c.pins], errors: c.picks - picks, early, late }), 500); }
        dir = g.rng() < 0.5 ? -dir : dir;
        speed *= 1.09; arc = Math.max(14, arc * 0.92);
        newTarget();
      } else {
        sfx.bad();
        picks--;
        // l'aiguille n'avait pas encore atteint la zone (trop tôt) ou l'avait dépassée (trop tard)
        const off = ((target - angle + 540) % 360) - 180;
        if (Math.abs(off) < 60) off * dir > 0 ? early++ : late++;
        svg.classList.remove("shake"); void svg.offsetWidth; svg.classList.add("shake");
        msg.textContent = picks > 0 ? "Crac… crochet cassé !" : "Plus de crochets.";
        msg.className = "g-msg bad";
        if (picks <= 0) { ended = true; upd(); return g.timeout(() => g.done(false, `${pin}/${c.pins} goupilles`, { progress: [pin, c.pins], errors: c.picks, early, late }), 500); }
      }
      upd();
    });
    return () => (alive = false);
  },
};
