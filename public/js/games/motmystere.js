import { h } from "../util.js";
import { sfx } from "../sfx.js";
import { wordsOfLength } from "../content/words.js";
import { MOTS_PERSO } from "../content/perso.js";
import { tuned } from "./tune.js";

const CFG = {
  1: { len: 5, tries: 7 },
  2: { len: 5, tries: 6 },
  3: { len: 6, tries: 6 },
  4: { len: 7, tries: 6 },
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
  mount(board, g) {
    const c = tuned(CFG, g.level, g.opts);
    const word = (g.opts.word || g.rng.pick(wordsOfLength(c.len, MOTS_PERSO))).toUpperCase();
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

    rows.forEach((r, i) => paintRow(i, r.g, r.s, false));
    paintKeys(); upd();

    function press(k) {
      if (ended) return;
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
      setTimeout(() => {
        paintKeys(); upd();
        if (won) { ended = true; sfx.win(); return setTimeout(() => g.done(true, `trouvé en ${rows.length} essais`), 500); }
        if (rows.length >= tries) { ended = true; g.msg(`Le mot était : ${word}`, "bad"); return setTimeout(() => g.done(false, `mot : ${word}`), 1400); }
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
    if (rows.some((r) => r.g === word)) { ended = true; setTimeout(() => g.done(true, `trouvé en ${rows.length} essais`), 300); }
    else if (rows.length >= tries) { ended = true; setTimeout(() => g.done(false, `mot : ${word}`), 300); }
    return () => window.removeEventListener("keydown", onKey);
  },
};
