import { h, sleep } from "../util.js";
import { icon } from "../icons.js";
import { sfx } from "../sfx.js";
import { tuned } from "./tune.js";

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
  mount(board, g) {
    const c = tuned(CFG, g.level, g.opts);
    const seq = [];
    let pos = 0, accepting = false, lives = c.lives, alive = true, ended = false;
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
      await sleep(ms * 0.6);
      btns[i].classList.remove("lit");
      await sleep(ms * 0.4);
    };
    async function play() {
      accepting = false;
      msg.textContent = "Observez…"; msg.className = "g-msg";
      await sleep(600);
      const sp = Math.max(260, c.speed - seq.length * 18);
      for (const i of seq) { if (!alive) return; await light(i, sp); }
      pos = 0; accepting = true;
      msg.textContent = "À vous !";
    }
    function next() {
      seq.push(g.rng.int(0, c.buttons - 1));
      upd(); play();
    }
    async function press(i) {
      if (!accepting || ended) return;
      btns[i].classList.add("lit"); sfx.note(i);
      setTimeout(() => btns[i].classList.remove("lit"), 180);
      if (seq[pos] !== i) {
        accepting = false; sfx.bad(); lives--;
        pad.classList.remove("shake"); void pad.offsetWidth; pad.classList.add("shake");
        if (lives <= 0) {
          ended = true; msg.textContent = "ALARME DÉCLENCHÉE"; msg.className = "g-msg bad";
          return setTimeout(() => g.done(false, `${seq.length - 1}/${c.goal}`), 700);
        }
        msg.textContent = "Erreur… on recommence cette séquence."; msg.className = "g-msg bad";
        await sleep(900); play(); return;
      }
      pos++;
      if (pos === seq.length) {
        accepting = false;
        if (seq.length >= c.goal) { ended = true; sfx.win(); msg.textContent = "Alarme désactivée."; msg.className = "g-msg good"; return setTimeout(() => g.done(true, `${c.goal} signaux`), 600); }
        msg.textContent = "Bien joué."; msg.className = "g-msg good";
        setTimeout(next, 500);
      }
    }
    upd();
    setTimeout(next, 400);
    return () => (alive = false);
  },
};
