// Cérémonies : promotion de grade, nouvelle médaille
import { h, sleep } from "./util.js";
import { sfx } from "./sfx.js";
import { confetti } from "./fx.js";
import { ctx } from "./logic.js";
import { gradeBadge, medalSVG, MEDALS, GRADES, INSIGNES_CSS } from "./insignes.js";
import { gradeInfo, syncMedals, saveAgent } from "./agent.js";
import { PLAYER_NAME, SENDER_NAME } from "./content/perso.js";

// CSS des reflets des insignes (fourni par insignes.js)
if (INSIGNES_CSS && !document.getElementById("insignes-css")) document.head.append(h("style", { id: "insignes-css" }, INSIGNES_CSS));

let uid = 0, busy = false;

function stage(cls, content) {
  return new Promise((resolve) => {
    const ov = h("div", { class: "cer-ov " + cls }, h("div", { class: "cer-light" }), content);
    document.body.append(ov);
    const close = () => { ov.classList.add("out"); setTimeout(() => ov.remove(), 400); resolve(); };
    ov.querySelector("[data-close]")?.addEventListener("click", close);
  });
}

export function promotion(level, { preview = false } = {}) {
  const g = GRADES[level];
  const badge = h("div", { class: "cer-badge", html: gradeBadge(level, { size: 230, uid: "pr" + ++uid }) });
  const stamp = h("div", { class: "cer-stamp" }, "Promue");
  const btn = h("button", { class: "btn block", "data-close": "" }, "À vos ordres, Commissaire");
  const txt = h("div", { class: "cer-txt" },
    h("div", { class: "cer-k" }, "Avis de promotion"),
    h("div", { class: "cer-t" }, g.name),
    h("p", {}, `Par décision du ${SENDER_NAME}, l'agent ${PLAYER_NAME} est élevée au grade de ${g.name.toLowerCase()}, pour services rendus à l'enquête.`));
  const box = h("div", { class: "cer-box" }, badge, stamp, txt, btn);
  setTimeout(() => sfx.paper(), 200);
  setTimeout(() => { sfx.stamp(); }, 1500);
  setTimeout(() => { sfx.win(); [0, .12, .24, .36].forEach((t) => sfx.coin(t)); confetti(120); }, 2100);
  return stage("promo", box);
}

export function medalReveal(id) {
  const m = MEDALS.find((x) => x.id === id);
  if (!m) return Promise.resolve();
  const btn = h("button", { class: "btn block", "data-close": "" }, "Épingler sur la veste");
  const box = h("div", { class: "cer-box" },
    h("div", { class: "cer-k" }, m.secret ? "Médaille secrète débloquée" : "Nouvelle décoration"),
    h("div", { class: "cer-medal", html: medalSVG(id, { size: 200, uid: "mr" + ++uid }) }),
    h("div", { class: "cer-t" }, m.name),
    h("p", { class: "cer-d" }, m.desc),
    btn);
  setTimeout(() => sfx.unlock(), 300);
  setTimeout(() => { sfx.coin(); confetti(50); }, 1100);
  return stage("medal", box);
}

// Un pli ouvert entre-temps : on le laisse finir sa lecture
const afterReading = async () => { while (document.querySelector(".pl-ov")) await sleep(400); };

// Révèle tout ce qui est en attente : promotion puis nouvelles médailles
export async function celebrate() {
  if (busy || !ctx.agent || !ctx.state || ctx.playing || ctx.mirror) return;
  if (document.querySelector(".cb-overlay, .overlay, .modal-bg, .cer-ov, .ci, .pl-ov")) return;
  busy = true;
  try {
    syncMedals();
    const gi = gradeInfo();
    const seen = ctx.agent.gradeSeen;
    if (seen == null) saveAgent({ gradeSeen: gi.level });
    else if (gi.level > seen) {
      saveAgent({ gradeSeen: gi.level });
      await sleep(300);
      await afterReading();
      await promotion(gi.level);
    }
    const fresh = Object.entries(ctx.agent.medals || {}).filter(([, v]) => !v.seen && !v.shown).map(([k]) => k);
    for (const id of fresh) {
      await sleep(250);
      await afterReading();
      saveAgent({ medals: { [id]: { shown: true } } });
      await medalReveal(id);
    }
  } finally { busy = false; }
}
