import { h } from "../util.js";
import { sfx } from "../sfx.js";
import { wordsOfLength } from "../content/words.js";
import { MOTS_PERSO } from "../content/perso.js";
import { tuned, vary } from "./tune.js";

const CFG = {
  1: { len: 6, tries: 6 },
  2: { len: 6, tries: 5 },
  3: { len: 7, tries: 6 },
  4: { len: 8, tries: 6 },
};

export default {
  cfg: CFG,
  id: "motmystere",
  name: "Le mot de passe",
  icon: "lettres",
  cat: "Lettres",
  resumable: true,
  titles: ["Le mot de passe", "Le nom de code", "Le mot interdit", "Le sésame"],
  brief(level, opts) {
    const c = tuned(CFG, level, opts);
    const len = opts?.word ? opts.word.length : c.len;
    return {
      story: "L'ordinateur du suspect est protégé par un mot de passe. À chaque essai, le système vous trahit un peu plus.",
      rules: [
        `Trouvez le mot de ${len} lettres en ${opts?.tries || c.tries} essais.`,
        "Vert : bonne lettre bien placée. Doré : lettre présente ailleurs. Sombre : absente.",
      ],
    };
  },
  howto: [
    { icon: "clavier", text: "Tapez un mot de la bonne longueur sur le clavier, puis OK." },
    { icon: "lettres", text: "Vert : bonne lettre bien placée. Doré : présente ailleurs. Sombre : absente." },
    { icon: "loupe", text: "Servez-vous de ces couleurs pour affiner chaque nouvel essai." },
  ],
  tips(m, level) {
    if (!m?.rows) return null;
    if (m.reusedGrey) return "Les lettres sombres sont hors du coup : ne les rejoue plus, regarde le clavier avant de valider.";
    if (m.greens >= m.len - 2) return vary([
      `${m.greens} lettres vertes sur ${m.len} : tu y étais ! Garde-les en place et essaie les lettres jamais jouées.`,
      "Tu brûlais : quand il manque une ou deux lettres, pense aux terminaisons et aux doubles lettres.",
    ], m.rows, level);
    return vary([
      "Ouvre avec des mots riches en voyelles et consonnes courantes (E, A, R, S, T) : ils débusquent vite les lettres.",
      "Une lettre dorée n'est pas à cette place : essaie-la ailleurs au prochain mot, ça la situe.",
      "Pense au thème de l'enquête : les mots de passe du suspect ne sont jamais choisis au hasard.",
    ], m.rows, m.greens, level);
  },
  mount(board, g) {
    const c = tuned(CFG, g.level, g.opts);
    const word = (g.opts.word || g.rng.pick(wordsOfLength(c.len, g.opts.practice ? [] : MOTS_PERSO))).toUpperCase();
    const L = word.length, tries = g.opts.tries || c.tries;
    const saved = g.state.load() || { rows: [] };
    const rows = saved.rows;
    let cur = "", ended = false;

    const gridEl = h("div", { class: "wd-grid", style: { maxWidth: `${Math.min(380, L * 56)}px` } });
    const rowEls = Array.from({ length: tries }, () => {
      const r = h("div", { class: "wd-row", style: { gridTemplateColumns: `repeat(${L}, 1fr)` } });
      for (let i = 0; i < L; i++) r.append(h("div", { class: "wd-cell", style: { fontSize: L > 6 ? "22px" : "28px" } }));
      gridEl.append(r);
      return r;
    });
    const kb = h("div", { class: "kbd" });
    const keyEls = {};
    ["AZERTYUIOP", "QSDFGHJKLM", "<WXCVBN>"].forEach((rowStr) => {
      const r = h("div", { class: "kbd-row" });
      for (const k of rowStr) {
        const b = h("button", { class: k === "<" || k === ">" ? "wide" : "" }, k === "<" ? "EFF." : k === ">" ? "OK" : k);
        b.onclick = () => press(k);
        keyEls[k] = b; r.append(b);
      }
      kb.append(r);
    });
    board.append(gridEl, kb);

    function score(guess) {
      const res = Array(L).fill("no"), rest = {};
      for (let i = 0; i < L; i++) { if (guess[i] === word[i]) res[i] = "ok"; else rest[word[i]] = (rest[word[i]] || 0) + 1; }
      for (let i = 0; i < L; i++) if (res[i] !== "ok" && rest[guess[i]]) { res[i] = "mid"; rest[guess[i]]--; }
      return res;
    }
    function paintRow(ri, guess, res, anim) {
      [...rowEls[ri].children].forEach((cell, i) => {
        cell.textContent = guess[i] || "";
        cell.className = "wd-cell" + (guess[i] ? " filled" : "");
        if (res) {
          const apply = () => { cell.classList.add(res[i]); };
          if (anim) { cell.style.animationDelay = i * 0.12 + "s"; cell.classList.add("reveal"); setTimeout(apply, i * 120 + 250); }
          else apply();
        }
      });
    }
    function paintKeys() {
      const rank = { no: 0, mid: 1, ok: 2 };
      const best = {};
      rows.forEach((r) => r.g.split("").forEach((ch, i) => { if (best[ch] == null || rank[r.s[i]] > rank[best[ch]]) best[ch] = r.s[i]; }));
      Object.entries(best).forEach(([ch, s]) => keyEls[ch] && (keyEls[ch].className = s));
    }
    function upd() { g.info(`Essai ${Math.min(rows.length + 1, tries)}/${tries}`); }
    // Résumé pour le conseil du Commissaire (jamais le mot)
    const meta = () => {
      const dead = new Set();
      let reusedGrey = 0;
      rows.forEach((r) => {
        if ([...r.g].some((ch) => dead.has(ch))) reusedGrey++;
        [...r.g].forEach((ch, i) => { if (r.s[i] === "no" && ![...r.g].some((x, j) => x === ch && r.s[j] !== "no")) dead.add(ch); });
      });
      const cnt = (r, k) => r.s.filter((x) => x === k).length;
      return {
        rows: rows.length, tries, len: L, errors: rows.filter((r) => r.g !== word).length, progress: [rows.length, tries], reusedGrey,
        greens: Math.max(0, ...rows.map((r) => cnt(r, "ok"))), yellows: Math.max(0, ...rows.map((r) => cnt(r, "mid"))),
      };
    };

    rows.forEach((r, i) => paintRow(i, r.g, r.s, false));
    paintKeys(); upd();

    function press(k) {
      if (ended || g.paused) return;
      sfx.type();
      if (k === "<") cur = cur.slice(0, -1);
      else if (k === ">") return submit();
      else if (cur.length < L) cur += k;
      paintRow(rows.length, cur, null);
    }
    function submit() {
      if (cur.length !== L) { g.msg(`Le mot fait ${L} lettres.`, "bad"); rowEls[rows.length].classList.remove("shake"); void rowEls[rows.length].offsetWidth; rowEls[rows.length].classList.add("shake"); return; }
      const s = score(cur);
      rows.push({ g: cur, s });
      g.state.save({ rows });
      paintRow(rows.length - 1, cur, s, true);
      const won = cur === word;
      cur = "";
      if (won || rows.length >= tries) ended = true;
      g.timeout(() => {
        paintKeys(); upd();
        if (won) { sfx.win(); return g.timeout(() => g.done(true, `trouvé en ${rows.length} essais`, meta()), 500); }
        if (rows.length >= tries) { g.msg(`Le mot était : ${word}`, "bad"); return g.timeout(() => g.done(false, `mot : ${word}`, meta()), 1400); }
        g.msg("", "");
      }, L * 120 + 300);
    }
    // Clavier physique
    const onKey = (e) => {
      if (e.key === "Backspace") press("<");
      else if (e.key === "Enter") press(">");
      else if (/^[a-z]$/i.test(e.key)) press(e.key.toUpperCase());
    };
    window.addEventListener("keydown", onKey);
    if (rows.some((r) => r.g === word)) { ended = true; g.timeout(() => g.done(true, `trouvé en ${rows.length} essais`, meta()), 300); }
    else if (rows.length >= tries) { ended = true; g.timeout(() => g.done(false, `mot : ${word}`, meta()), 300); }
    return () => window.removeEventListener("keydown", onKey);
  },
};
