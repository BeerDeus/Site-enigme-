import { h } from "../util.js";
import { icon } from "../icons.js";
import { sfx } from "../sfx.js";
import { tuned, vary } from "./tune.js";

const CFG = {
  1: { buttons: 4, goal: 8, speed: 550, lives: 1 },
  2: { buttons: 6, goal: 9, speed: 500, lives: 1 },
  3: { buttons: 6, goal: 11, speed: 450, lives: 1 },
  4: { buttons: 6, goal: 13, speed: 400, lives: 1 },
};
const COLORS = [
  ["#a3302a", "#ff6b5e"], ["#284b74", "#6fa8ff"], ["#2f6b3a", "#7be08b"],
  ["#a8801a", "#ffd25e"], ["#5b3570", "#c792ff"], ["#2b6f6c", "#6fe3dc"],
];
const ICONS = ["empreinte", "cle", "oeil", "cadenas", "loupe", "horloge"];

export default {
  cfg: CFG,
  id: "sequence",
  name: "Code d'alarme",
  icon: "clavier",
  cat: "Mémoire",
  titles: ["Le boîtier d'alarme", "Le digicode de la galerie", "Le système Vauban", "L'alarme du musée"],
  brief(level, opts) {
    const c = tuned(CFG, level, opts);
    return {
      story: "Le gardien a composé le code d'alarme devant vous. Reproduisez la séquence lumineuse… elle s'allonge à chaque fois.",
      rules: [
        `Mémorisez puis répétez la séquence jusqu'à ${c.goal} signaux.`,
        c.lives > 1 ? `Vous pouvez vous tromper ${c.lives - 1} fois (la séquence est rejouée).` : "Une seule erreur et l'alarme se déclenche.",
      ],
    };
  },
  howto: [
    { icon: "oeil", text: "Observez : les boutons s'allument un par un, dans un certain ordre." },
    { icon: "clavier", text: "À vous ! Touchez les boutons dans le même ordre." },
    { icon: "suivant", text: "À chaque tour, un signal s'ajoute à la fin : la série s'allonge." },
  ],
  tips(m, level) {
    if (!m?.progress) return null;
    const [n, goal] = m.progress;
    if (goal - n <= 2) return `${n} signaux sur ${goal} : l'alarme était presque coupée, agent !`;
    return vary([
      `Tu as calé à ${n + 1} signaux : récite les couleurs à voix basse pendant qu'elles s'allument.`,
      "Découpe la série en paquets de 3 ou 4 : c'est plus facile à retenir qu'une longue file.",
      "Seul le dernier signal est nouveau : concentre-toi sur lui, le début tu le connais déjà.",
    ], n, m.failAt, level);
  },
  mount(board, g) {
    const c = tuned(CFG, g.level, g.opts);
    const seq = [];
    let pos = 0, accepting = false, lives = c.lives, alive = true, ended = false, run = 0, showing = false, errors = 0;
    const wait = (ms) => new Promise((r) => g.timeout(r, ms));
    const pad = h("div", { class: "seq-pad", style: { gridTemplateColumns: c.buttons === 6 ? "1fr 1fr 1fr" : "1fr 1fr" } });
    const btns = Array.from({ length: c.buttons }, (_, i) => {
      const b = h("button", { class: "seq-btn", style: { background: COLORS[i][0], "--glow": COLORS[i][1] } }, icon(ICONS[i]));
      b.style.setProperty("--glow", COLORS[i][1]);
      b.addEventListener("pointerdown", (e) => { e.preventDefault(); press(i); });
      pad.append(b);
      return b;
    });
    board.append(h("div", { class: "g-card", style: { background: "#2a1d15", backgroundImage: "var(--noise)", padding: "22px" } }, pad));
    const msg = h("div", { class: "g-msg" }, "Observez…");
    board.append(msg);
    const upd = () => g.info(`Longueur ${seq.length}/${c.goal}`);

    const light = async (i, ms) => {
      btns[i].classList.add("lit"); sfx.note(i);
      await wait(ms * 0.6);
      btns[i].classList.remove("lit");
      await wait(ms * 0.4);
    };
    async function play() {
      const id = ++run;
      accepting = false; showing = true;
      msg.textContent = "Observez…"; msg.className = "g-msg";
      await wait(600);
      const sp = Math.max(260, c.speed - seq.length * 18);
      for (const i of seq) { if (!alive || id !== run) return; await light(i, sp); }
      if (!alive || id !== run) return;
      pos = 0; accepting = true; showing = false;
      msg.textContent = "À vous !";
    }
    // Interruption pendant que la séquence est montrée : elle sera rejouée en entier au retour
    g.onPause(() => { if (showing) { run++; btns.forEach((b) => b.classList.remove("lit")); } });
    g.onResume(() => { if (showing && !ended) play(); });
    function next() {
      seq.push(g.rng.int(0, c.buttons - 1));
      upd(); play();
    }
    async function press(i) {
      if (!accepting || ended || g.paused) return;
      btns[i].classList.add("lit"); sfx.note(i);
      g.timeout(() => btns[i].classList.remove("lit"), 180);
      if (seq[pos] !== i) {
        accepting = false; sfx.bad(); lives--; errors++;
        pad.classList.remove("shake"); void pad.offsetWidth; pad.classList.add("shake");
        if (lives <= 0) {
          ended = true; msg.textContent = "ALARME DÉCLENCHÉE"; msg.className = "g-msg bad";
          const meta = { progress: [seq.length - 1, c.goal], errors, failAt: pos + 1, length: seq.length };
          return g.timeout(() => g.done(false, `${seq.length - 1}/${c.goal}`, meta), 700);
        }
        msg.textContent = "Erreur… on recommence cette séquence."; msg.className = "g-msg bad";
        await wait(900); play(); return;
      }
      pos++;
      if (pos === seq.length) {
        accepting = false;
        if (seq.length >= c.goal) { ended = true; sfx.win(); msg.textContent = "Alarme désactivée."; msg.className = "g-msg good"; return g.timeout(() => g.done(true, `${c.goal} signaux`, { progress: [c.goal, c.goal], errors }), 600); }
        msg.textContent = "Bien joué."; msg.className = "g-msg good";
        g.timeout(next, 500);
      }
    }
    upd();
    g.timeout(next, 400);
    return () => (alive = false);
  },
};
