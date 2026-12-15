import { h, normalize } from "../util.js";
import { icon } from "../icons.js";
import { sfx } from "../sfx.js";
import { wordsOfLength } from "../content/words.js";
import { MOTS_PERSO } from "../content/perso.js";
import { tuned } from "./tune.js";

const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const MORSE = { A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..", J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--.." };
const PREFIX = ["LE MOT DE PASSE EST", "LE CODE SECRET EST", "RENDEZ VOUS DEMAIN AU MOT", "LA CLE DU MYSTERE EST", "CHERCHE LE MOT", "LE SUSPECT DIT TOUJOURS"];
const CFG = {
  1: { mode: "caesar", preview: true, len: 5 },
  2: { mode: "caesar", preview: false, len: 6 },
  3: { mode: "morse", len: 6 },
  4: { mode: "morse+caesar", len: 6, shift: 8 },
};
const caesar = (s, k) => s.replace(/[A-Z]/g, (ch) => A[(A.indexOf(ch) + k + 26) % 26]);

export default {
  cfg: CFG,
  id: "chiffre",
  name: "Message chiffré",
  icon: "roue",
  cat: "Décryptage",
  resumable: true,
  titles: ["Le télégramme codé", "La carte postale chiffrée", "Les signaux du phare", "Le code du 8"],
  brief(level, opts) {
    const c = tuned(CFG, level, opts);
    const rules = {
      caesar: [
        "Un message a été chiffré par décalage (code de César).",
        "Tournez la roue intérieure pour trouver le bon décalage.",
        c.preview ? "La roue affiche le message déchiffré en direct." : "À vous de lire le message avec la roue : pas d'aperçu !",
        "Tapez le mot secret révélé par le message.",
      ],
      morse: ["Un phare clignote en morse.", "Décodez le mot grâce à la table (point = court, trait = long).", "Tapez le mot décodé."],
      "morse+caesar": ["Le phare clignote en morse… mais le mot décodé est lui-même chiffré par César.", "Indice : le décalage correspond au jour de votre anniversaire.", "Tapez le mot final."],
    }[c.mode];
    return { story: "Une transmission interceptée. Le Commissariat compte sur vous pour la décrypter.", rules };
  },
  mount(board, g) {
    const c = tuned(CFG, g.level, g.opts);
    const word = g.rng.pick(wordsOfLength(c.len, MOTS_PERSO));
    let ended = false;

    const answerRow = h("div", { class: "row mt" });
    const input = h("input", { class: "field", placeholder: "Mot secret…", autocomplete: "off", autocapitalize: "characters", spellcheck: "false" });
    const ok = h("button", { class: "btn ink", style: { flex: "0 0 auto" } }, icon("check"));
    answerRow.append(input, ok);
    const saved = g.state.load();
    if (saved?.draft) input.value = saved.draft;
    input.addEventListener("input", () => g.state.save({ draft: input.value }));

    const submit = () => {
      if (ended || !input.value.trim()) return;
      ended = true;
      const win = normalize(input.value).replace(/ /g, "") === normalize(word);
      if (win) sfx.win(); else sfx.bad();
      g.done(win, win ? "décrypté" : `réponse : ${input.value.trim().toUpperCase()}`);
    };
    ok.onclick = submit;
    input.addEventListener("keydown", (e) => e.key === "Enter" && submit());

    if (c.mode === "caesar") {
      const shift = g.rng.int(3, 23);
      const plain = `${g.rng.pick(PREFIX)} ${word}`;
      const cipher = caesar(plain, shift);
      let rot = 0;
      const msgEl = h("div", { style: { fontFamily: "var(--f-type)", fontSize: "20px", letterSpacing: ".12em", lineHeight: 1.5, textAlign: "center", wordBreak: "break-word" } }, cipher);
      const prev = h("div", { class: "hand", style: { textAlign: "center", minHeight: "1.5em", fontSize: "24px" } });
      const S = 300, cx = 150;
      const svgNS = "http://www.w3.org/2000/svg";
      const svg = document.createElementNS(svgNS, "svg");
      svg.setAttribute("viewBox", `0 0 ${S} ${S}`);
      svg.style.cssText = "width:100%;max-width:300px;display:block;margin:6px auto;touch-action:none";
      let outer = `<circle cx="${cx}" cy="${cx}" r="146" fill="#d6b47a" stroke="#8a6634" stroke-width="2"/>`;
      let inner = `<circle cx="${cx}" cy="${cx}" r="104" fill="#f4ecd8" stroke="#8a6634" stroke-width="2"/>`;
      for (let i = 0; i < 26; i++) {
        const a = (i * 360) / 26;
        outer += `<text x="${cx}" y="${cx - 120}" transform="rotate(${a} ${cx} ${cx})" text-anchor="middle" font-family="Bebas Neue" font-size="20" fill="#26201a">${A[i]}</text>`;
        inner += `<text x="${cx}" y="${cx - 80}" transform="rotate(${a} ${cx} ${cx})" text-anchor="middle" font-family="Bebas Neue" font-size="18" fill="#b3261e">${A[i]}</text>`;
        inner += `<line x1="${cx}" y1="${cx - 104}" x2="${cx}" y2="${cx - 98}" transform="rotate(${a + 360 / 52} ${cx} ${cx})" stroke="#8a6634"/>`;
      }
      svg.innerHTML = `${outer}<g class="inner">${inner}<circle cx="${cx}" cy="${cx}" r="56" fill="#26201a"/><text x="${cx}" y="${cx + 6}" text-anchor="middle" font-family="Special Elite" font-size="13" fill="#f4ecd8">TOURNEZ</text></g>
        <path d="M${cx - 8} 2 L${cx + 8} 2 L${cx} 16Z" fill="#b3261e"/>`;
      const innerG = svg.querySelector(".inner");
      const setRot = (r) => {
        rot = ((r % 26) + 26) % 26;
        innerG.setAttribute("transform", `rotate(${(rot * 360) / 26} ${cx} ${cx})`);
        g.info(`Décalage : ${rot}`);
        if (c.preview) prev.textContent = caesar(cipher, rot).toLowerCase();
      };
      // rotation au doigt
      let dragging = false, startA = 0, startRot = 0;
      const ang = (e) => { const r = svg.getBoundingClientRect(); return (Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180) / Math.PI; };
      svg.addEventListener("pointerdown", (e) => { dragging = true; startA = ang(e); startRot = rot; svg.setPointerCapture(e.pointerId); });
      svg.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        const d = Math.round(((ang(e) - startA) * 26) / 360);
        const nr = (((startRot + d) % 26) + 26) % 26;
        if (nr !== rot) { sfx.tick(); setRot(nr); }
      });
      svg.addEventListener("pointerup", () => (dragging = false));
      const minus = h("button", { class: "icon-btn" }, icon("retour"));
      const plus = h("button", { class: "icon-btn" }, icon("suivant"));
      minus.onclick = () => { sfx.tick(); setRot(rot - 1); };
      plus.onclick = () => { sfx.tick(); setRot(rot + 1); };
      board.append(
        h("div", { class: "paper" }, h("div", { class: "muted small center mb" }, "Message intercepté"), msgEl, prev),
        h("div", { style: { display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", marginTop: "10px" } }, minus, svg, plus),
        h("div", { class: "g-msg small" }, "Lettre rouge (intérieur) = lettre chiffrée · lettre noire (extérieur) = lettre claire"),
        answerRow
      );
      setRot(0);
    } else {
      const shown = c.mode === "morse+caesar" ? caesar(word, c.shift) : word;
      const code = shown.split("").map((ch) => MORSE[ch]);
      const lamp = h("div", { style: { width: "90px", height: "90px", borderRadius: "50%", margin: "0 auto 12px", background: "#3a2c22", boxShadow: "inset 0 0 20px #000", transition: "background .05s, box-shadow .05s" } });
      const written = h("div", { style: { fontFamily: "var(--f-stamp)", fontSize: "26px", letterSpacing: ".14em", textAlign: "center", lineHeight: 1.6, wordBreak: "break-word" } },
        code.map((m) => m.replace(/\./g, "•").replace(/-/g, "—")).join("  /  "));
      const table = h("div", { class: "grid", style: { gridTemplateColumns: "repeat(4, 1fr)", gap: "2px 8px", fontSize: "13px", marginTop: "10px" } },
        Object.entries(MORSE).map(([k, v]) => h("div", {}, h("b", {}, k), " ", v.replace(/\./g, "•").replace(/-/g, "—"))));
      let playing = false;
      const replay = h("button", { class: "btn dark small" }, icon("projecteur"), "Rejouer le signal");
      replay.onclick = async () => {
        if (playing) return; playing = true;
        for (const m of code) {
          for (const s of m) {
            lamp.style.background = "#fff2b8"; lamp.style.boxShadow = "0 0 40px #ffd25e, inset 0 0 10px #fff";
            sfx.note(2);
            await new Promise((r) => setTimeout(r, s === "." ? 180 : 520));
            lamp.style.background = "#3a2c22"; lamp.style.boxShadow = "inset 0 0 20px #000";
            await new Promise((r) => setTimeout(r, 180));
          }
          await new Promise((r) => setTimeout(r, 520));
        }
        playing = false;
      };
      board.append(
        h("div", { class: "g-card", style: { background: "#1a120d", textAlign: "center" } }, lamp, h("div", { class: "center" }, replay)),
        h("div", { class: "paper mt" }, h("div", { class: "muted small center mb" }, "Transcription du signal"), written,
          c.mode === "morse+caesar" ? h("div", { class: "hand center mt" }, "…puis décaler chaque lettre de ", h("span", { class: "redact" }, "le jour J"), " vers l'arrière.") : null,
          h("details", { class: "mt" }, h("summary", { style: { fontFamily: "var(--f-type)", cursor: "pointer" } }, "Table morse"), table)),
        answerRow
      );
      g.info(`${shown.length} lettres`);
    }
  },
};
