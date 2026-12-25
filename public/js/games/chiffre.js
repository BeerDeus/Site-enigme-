import { h, normalize } from "../util.js";
import { icon } from "../icons.js";
import { sfx } from "../sfx.js";
import { wordsOfLength } from "../content/words.js";
import { MOTS_PERSO } from "../content/perso.js";
import { tuned, vary } from "./tune.js";

const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const MORSE = { A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..", J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--.." };
const PREFIX = ["LE MOT DE PASSE EST", "LE CODE SECRET EST", "RENDEZ VOUS DEMAIN AU MOT", "LA CLE DU MYSTERE EST", "CHERCHE LE MOT", "LE SUSPECT DIT TOUJOURS"];
const CFG = {
  1: { mode: "caesar", preview: false, len: 6, time: 180000, blind: false },
  2: { mode: "caesar", preview: false, len: 7, time: 150000, blind: true },
  3: { mode: "morse", len: 6, time: 240000, replays: 4 },
  4: { mode: "morse+caesar", len: 6, shift: 6, time: 300000, replays: 4 },
};
// Mot / préfixe imposés (thème) : A-Z majuscules, mot de 4 à 10 lettres
const cleanWord = (w) => { const v = normalize(w || "").replace(/[^a-z]/g, "").toUpperCase(); return v.length >= 4 && v.length <= 10 ? v : null; };
const cleanPrefix = (p) => normalize(p || "").replace(/[^a-z ]/g, "").replace(/ +/g, " ").trim().toUpperCase() || null;
const caesar = (s, k) => s.replace(/[A-Z]/g, (ch) => A[(A.indexOf(ch) + k + 26) % 26]);

export default {
  cfg: CFG,
  id: "chiffre",
  name: "Message chiffré",
  icon: "roue",
  cat: "Décryptage",
  resumable: true,
  titles: ["Le télégramme codé", "La carte postale chiffrée", "Les signaux du phare", "Le code du 6"],
  brief(level, opts) {
    const c = tuned(CFG, level, opts);
    const rules = {
      caesar: [
        "Un message a été chiffré par décalage (code de César).",
        "Tournez la roue intérieure pour trouver le bon décalage.",
        c.preview ? "La roue affiche le message déchiffré en direct." : "À vous de lire le message avec la roue : pas d'aperçu !",
        c.blind ? "Les espaces ont été supprimés du message." : null,
        `Une seule réponse possible, en ${Math.round(c.time / 60000 * 10) / 10} minutes.`,
      ].filter(Boolean),
      morse: ["Un phare clignote en morse : il n'existe AUCUNE transcription, seulement la lumière.", "Court = point, long = trait. Notez ce que vous voyez sur le bloc-notes, puis décodez avec la table.", `Le signal ne peut être rejoué que ${c.replays} fois. ${Math.round(c.time / 60000)} minutes, une seule réponse.`],
      "morse+caesar": ["Le phare clignote en morse (aucune transcription)… et le mot décodé est lui-même chiffré par César.", "Indice : le décalage correspond au jour de votre anniversaire.", `Signal rejouable ${c.replays} fois. ${Math.round(c.time / 60000)} minutes, une seule réponse.`],
    }[c.mode];
    return { story: "Une transmission interceptée. Le Commissariat compte sur vous pour la décrypter.", rules };
  },
  howto: [
    { icon: "roue", text: "Un message a été chiffré : décalage de lettres (roue) ou signaux lumineux en morse." },
    { icon: "plume", text: "Décodez-le avec les outils fournis : roue à tourner, ou bloc-notes et table morse." },
    { icon: "check", text: "Tapez le mot secret et validez : une seule réponse possible, réfléchissez bien." },
  ],
  tips(m, level) {
    if (!m?.mode) return null;
    if (m.reason === "time") return m.mode === "caesar"
      ? "Le temps a filé : trouve d'abord le décalage sur un petit mot, puis déchiffre seulement la fin du message."
      : "Le temps a filé : relève tout le signal d'abord, tu décoderas tranquillement ensuite.";
    if (m.mode === "caesar" && m.typedLen > m.len + 2) return "Le mot secret, c'est le dernier mot du message : déchiffre tout, puis tape uniquement celui-là.";
    if (m.mode === "caesar") return vary([
      "Cherche un petit mot du message (LE, EST…) : le décalage qui le révèle vaut pour toutes les lettres.",
      m.blind ? "Sans espaces, déchiffre les 3 premières lettres : si elles forment un début de mot, tu tiens le décalage." : "Tourne la roue cran par cran en lisant la 1re lettre : quand le message s'éclaire, tu y es.",
    ], m.typedLen, level);
    return vary([
      "Note un « / » entre chaque lettre sur le bloc-notes : sans séparateur, les signaux se mélangent.",
      m.mode === "morse+caesar" ? "Décode d'abord tout le morse, puis recule chaque lettre du jour J, une par une." : "Relève un premier jet, puis vérifie-le pendant une 2e écoute avant de décoder.",
      "Court ou long ? Compte dans ta tête « un » pour un point, « un-deux-trois » pour un trait.",
    ], m.typedLen, m.used, level);
  },
  mount(board, g) {
    const c = tuned(CFG, g.level, g.opts);
    const word = cleanWord(g.opts.word) || g.rng.pick(wordsOfLength(c.len, g.opts.practice ? [] : MOTS_PERSO));
    let ended = false;

    const answerRow = h("div", { class: "row mt" });
    const input = h("input", { class: "field", placeholder: "Mot secret…", autocomplete: "off", autocapitalize: "characters", spellcheck: "false" });
    const ok = h("button", { class: "btn ink", style: { flex: "0 0 auto" } }, icon("check"));
    answerRow.append(input, ok);
    const saved = g.state.load() || {};
    const st = { draft: saved.draft || "", notes: saved.notes || "", used: saved.used || 0 };
    const persist = () => g.state.save(st);
    input.value = st.draft;
    input.addEventListener("input", () => { st.draft = input.value; persist(); });
    const meta = (reason) => ({ mode: c.mode, reason, errors: reason === "wrong" ? 1 : 0, typedLen: normalize(input.value).replace(/ /g, "").length, used: st.used, replays: c.replays, blind: !!c.blind, len: word.length });
    const timer = g.countdown(c.time, () => { if (!ended) { ended = true; g.done(false, "temps écoulé", meta("time")); } }, true);

    const submit = () => {
      if (ended || g.paused || !input.value.trim()) return;
      ended = true;
      timer.stop();
      const win = normalize(input.value).replace(/ /g, "") === normalize(word);
      if (win) sfx.win(); else sfx.bad();
      g.done(win, win ? "décrypté" : `réponse : ${input.value.trim().toUpperCase()}`, meta(win ? null : "wrong"));
    };
    ok.onclick = submit;
    input.addEventListener("keydown", (e) => e.key === "Enter" && submit());

    if (c.mode === "caesar") {
      const shift = g.rng.int(3, 23);
      const pre = g.rng.pick(PREFIX);
      let plain = `${cleanPrefix(g.opts.prefix) || pre} ${word}`;
      if (c.blind) plain = plain.replace(/ /g, "");
      const cipher = caesar(plain, shift);
      let rot = 0;
      const msgEl = h("div", { style: { fontFamily: "var(--f-type)", fontSize: "20px", letterSpacing: ".12em", lineHeight: 1.5, textAlign: "center", wordBreak: "break-all" } }, cipher);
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
      const lamp = h("div", { style: { width: "96px", height: "96px", borderRadius: "50%", margin: "0 auto 12px", background: "#3a2c22", boxShadow: "inset 0 0 20px #000", transition: "background .04s, box-shadow .04s" } });
      const table = h("div", { class: "grid", style: { gridTemplateColumns: "repeat(4, 1fr)", gap: "2px 8px", fontSize: "13px", marginTop: "10px" } },
        Object.entries(MORSE).map(([k, v]) => h("div", {}, h("b", {}, k), " ", v.replace(/\./g, "•").replace(/-/g, "—"))));
      const left = () => Math.max(0, c.replays - st.used);
      const info = () => g.info(`${shown.length} lettres · ${left()} écoute${left() > 1 ? "s" : ""}`);
      let playing = false, run = 0;
      const replay = h("button", { class: "btn dark small" }, icon("projecteur"), "Allumer le phare");
      const upd = () => { replay.disabled = !left() || playing; replay.lastChild.textContent = st.used ? `Rejouer (${left()})` : "Allumer le phare"; info(); };
      const wait = (ms) => new Promise((r) => g.timeout(r, ms));
      const lampOff = () => { lamp.style.background = "#3a2c22"; lamp.style.boxShadow = "inset 0 0 20px #000"; };
      replay.onclick = async () => {
        if (playing || !left() || ended || g.paused) return;
        const id = ++run;
        playing = true; st.used++; persist(); upd();
        await wait(700);
        for (const m of code) {
          for (const sg of m) {
            if (ended || id !== run) return;
            lamp.style.background = "#fff2b8"; lamp.style.boxShadow = "0 0 44px #ffd25e, inset 0 0 10px #fff";
            sfx.note(2);
            await wait(sg === "." ? 200 : 620);
            lampOff();
            await wait(220);
          }
          await wait(900);
        }
        if (id !== run) return;
        playing = false; upd();
      };
      // Interruption pendant le signal : il est coupé et l'écoute n'est pas décomptée
      g.onPause(() => {
        if (!playing || ended) return;
        run++; playing = false; st.used = Math.max(0, st.used - 1); persist(); lampOff(); upd();
      });
      // bloc-notes : l'agent note lui-même ce qu'il voit
      const pad = h("div", { style: { fontFamily: "var(--f-stamp)", fontSize: "26px", letterSpacing: ".1em", minHeight: "1.6em", textAlign: "center", wordBreak: "break-word", borderBottom: "2px dashed rgba(0,0,0,.25)", paddingBottom: "4px" } });
      const showPad = () => { pad.textContent = st.notes.replace(/\./g, "•").replace(/-/g, "—").replace(/\//g, "  /  ") || " "; };
      const key = (lbl, fn) => { const b = h("button", { class: "btn small ink", style: { flex: "1 1 0", fontSize: "30px", fontFamily: "Georgia, serif", lineHeight: 1, padding: "10px 0" } }, lbl); b.onclick = () => { sfx.click(); fn(); showPad(); persist(); }; return b; };
      const keys = h("div", { class: "row mt", style: { gap: "6px" } },
        key("•", () => (st.notes += ".")), key("—", () => (st.notes += "-")), key("/", () => (st.notes += "/")),
        key("⌫", () => (st.notes = st.notes.slice(0, -1))));
      showPad();
      board.append(
        h("div", { class: "g-card", style: { background: "#1a120d", textAlign: "center" } }, lamp, h("div", { class: "center" }, replay)),
        h("div", { class: "paper mt" }, h("div", { class: "muted small center mb" }, "Bloc-notes (vos propres relevés)"), pad, keys,
          c.mode === "morse+caesar" ? h("div", { class: "hand center mt" }, "…puis décaler chaque lettre de ", h("span", { class: "redact" }, "le jour J"), " vers l'arrière.") : null,
          h("details", { class: "mt" }, h("summary", { style: { fontFamily: "var(--f-type)", cursor: "pointer" } }, "Table morse"), table)),
        answerRow
      );
      upd();

    }
  },
};
