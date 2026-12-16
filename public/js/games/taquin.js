import { h } from "../util.js";
import { sfx } from "../sfx.js";
import { PHOTOS } from "../content/perso.js";
import { tuned, vary } from "./tune.js";

const CFG = {
  1: { n: 4, time: 360000, shuffle: 300 },
  2: { n: 4, time: 270000, shuffle: 400 },
  3: { n: 5, time: 600000, shuffle: 600 },
  4: { n: 5, time: 480000, shuffle: 800 },
};

// Illustration de secours générée (si pas de photo)
function generatedArt(rng) {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 600;
  const x = cv.getContext("2d");
  const hue = rng.int(0, 40);
  const bg = x.createLinearGradient(0, 0, 600, 600);
  bg.addColorStop(0, `hsl(${hue + 25},55%,72%)`); bg.addColorStop(1, `hsl(${hue},45%,38%)`);
  x.fillStyle = bg; x.fillRect(0, 0, 600, 600);
  // lune & toits
  x.fillStyle = "#f8edc9"; x.beginPath(); x.arc(430, 150, 70, 0, 7); x.fill();
  x.fillStyle = "#2a1d15";
  for (let i = 0; i < 9; i++) { const w = 60 + rng() * 60, hh = 180 + rng() * 200, px = i * 70 - 20; x.fillRect(px, 600 - hh, w, hh); x.beginPath(); x.moveTo(px - 5, 600 - hh); x.lineTo(px + w / 2, 560 - hh - rng() * 40); x.lineTo(px + w + 5, 600 - hh); x.fill(); }
  x.fillStyle = "#f3d27a";
  for (let i = 0; i < 40; i++) x.fillRect(rng() * 600, 300 + rng() * 280, 10, 14);
  // silhouette
  x.fillStyle = "#b3261e"; x.beginPath(); x.moveTo(270, 600); x.lineTo(285, 470); x.lineTo(325, 470); x.lineTo(340, 600); x.fill();
  x.fillStyle = "#111"; x.beginPath(); x.arc(305, 450, 20, 0, 7); x.fill(); x.fillRect(270, 425, 70, 8); x.beginPath(); x.ellipse(305, 425, 22, 16, 0, Math.PI, 0); x.fill();
  x.font = "bold 92px 'Bebas Neue', sans-serif"; x.fillStyle = "rgba(255,248,230,.92)"; x.textAlign = "center";
  x.fillText("8 MARS", 300, 120);
  x.strokeStyle = "rgba(255,248,230,.6)"; x.lineWidth = 4; x.strokeRect(20, 20, 560, 560);
  return cv.toDataURL("image/jpeg", 0.85);
}

export default {
  cfg: CFG,
  id: "taquin",
  name: "La photo déchirée",
  icon: "puzzle",
  cat: "Logique",
  resumable: true,
  titles: ["La photo déchirée", "Le cliché compromettant", "Le portrait en morceaux", "Le négatif volé"],
  brief(level, opts) {
    const c = tuned(CFG, level, opts);
    return {
      story: "Le suspect a déchiqueté une photo… mais les morceaux sont restés dans leur cadre. Reconstituez-la en faisant glisser les pièces.",
      rules: [
        `Grille ${c.n}×${c.n} : touchez une pièce voisine de la case vide pour la déplacer.`,
        `Temps imparti : ${Math.round(c.time / 60000)} minutes.`,
        "Touchez la miniature pour voir le modèle.",
      ],
    };
  },
  howto: [
    { icon: "puzzle", text: "La photo est découpée en pièces mélangées, avec une case vide." },
    { icon: "suivant", text: "Touchez une pièce voisine de la case vide pour l'y faire glisser." },
    { icon: "oeil", text: "Maintenez la miniature pour revoir le modèle à reconstituer." },
  ],
  tips(m, level) {
    if (!m?.n) return null;
    const N = m.n;
    if (!m.solvedRows && !m.solvedCols) return vary([
      "Termine la 1re ligne, puis la 1re colonne, et n'y touche plus : le reste devient un plus petit puzzle.",
      "Ne cherche pas à tout placer : finis d'abord la ligne du haut, pièce par pièce, de gauche à droite.",
    ], m.moves, level);
    if (m.solvedRows + m.solvedCols < 2 * N - 4) return vary([
      "Bon début ! Alterne : une ligne, puis une colonne, et ainsi de suite, en réduisant le puzzle.",
      "Pour la dernière pièce d'une ligne, place-la d'abord sous sa case, puis fais tourner les deux ensemble.",
    ], m.moves, level);
    return vary([
      "Tu y étais presque ! Le dernier carré 2×2 se résout en faisant tourner les pièces autour de la case vide.",
      `${m.correct} pièces sur ${m.total - 1} en place : il ne restait que le dernier coin, fais-le tourner patiemment.`,
    ], m.moves, level);
  },
  mount(board, g) {
    const c = tuned(CFG, g.level, g.opts);
    const N = c.n, total = N * N;
    const photos = g.opts.practice ? [] : PHOTOS.filter(Boolean); // essai blanc : illustration générée
    const set = g.opts.set ?? 0;
    const src = photos.length ? photos[set % photos.length] : null;

    // Mélange par coups valides (toujours soluble)
    let tiles = [...Array(total).keys()]; // valeur = pièce, total-1 = vide
    const saved = g.state.load();
    let moves = 0;
    if (saved?.tiles?.length === total) { tiles = saved.tiles; moves = saved.moves || 0; }
    else {
      let empty = total - 1, prev = -1;
      for (let i = 0; i < c.shuffle; i++) {
        const nb = neighbors(empty).filter((p) => p !== prev);
        const p = g.rng.pick(nb);
        [tiles[empty], tiles[p]] = [tiles[p], tiles[empty]];
        prev = empty; empty = p;
      }
      if (solved()) { [tiles[0], tiles[1]] = [tiles[1], tiles[0]]; [tiles[2], tiles[3]] = [tiles[3], tiles[2]]; }
    }
    function neighbors(i) {
      const r = Math.floor(i / N), col = i % N, out = [];
      if (r > 0) out.push(i - N); if (r < N - 1) out.push(i + N);
      if (col > 0) out.push(i - 1); if (col < N - 1) out.push(i + 1);
      return out;
    }
    function solved() { return tiles.every((v, i) => v === i); }

    let url = src;
    const frame = h("div", { style: { position: "relative", width: "100%", maxWidth: "380px", aspectRatio: "1", margin: "0 auto", background: "#2a1d15", padding: "6px", borderRadius: "4px", boxShadow: "var(--shadow)" } });
    const inner = h("div", { style: { position: "relative", width: "100%", height: "100%" } });
    frame.append(inner);
    const thumb = h("div", { style: { width: "64px", height: "64px", backgroundSize: "cover", border: "3px solid #fbf7ee", boxShadow: "0 3px 8px rgba(0,0,0,.4)", transform: "rotate(4deg)", cursor: "pointer" } });
    const peek = h("div", { style: { position: "absolute", inset: "6px", backgroundSize: "cover", opacity: 0, transition: "opacity .25s", pointerEvents: "none", zIndex: 3 } });
    frame.append(peek);
    thumb.addEventListener("pointerdown", () => (peek.style.opacity = 1));
    ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => thumb.addEventListener(ev, () => (peek.style.opacity = 0)));
    board.append(frame, h("div", { style: { display: "flex", alignItems: "center", gap: "12px", justifyContent: "center", marginTop: "12px", color: "var(--paper-2)", fontFamily: "var(--f-type)", fontSize: "13px" } }, thumb, "Maintenir pour voir le modèle"));

    const els = [];
    let ended = false;
    function build() {
      for (let v = 0; v < total; v++) {
        const el = h("div", {
          style: {
            position: "absolute", width: `${100 / N}%`, height: `${100 / N}%`, padding: "2px", transition: "left .14s ease-out, top .14s ease-out", cursor: "pointer",
          },
        }, h("div", { style: { width: "100%", height: "100%", backgroundImage: `url("${url}")`, backgroundSize: `${N * 100}% ${N * 100}%`, backgroundPosition: `${(v % N) / (N - 1) * 100}% ${Math.floor(v / N) / (N - 1) * 100}%`, borderRadius: "2px", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.25), 0 2px 4px rgba(0,0,0,.5)" } }));
        if (v === total - 1) el.style.visibility = "hidden";
        el.addEventListener("click", () => tap(v));
        els[v] = el; inner.append(el);
      }
      thumb.style.backgroundImage = peek.style.backgroundImage = `url("${url}")`;
      layout();
    }
    function layout() {
      tiles.forEach((v, i) => { els[v].style.left = `${(i % N) * 100 / N}%`; els[v].style.top = `${Math.floor(i / N) * 100 / N}%`; });
      g.info(`Déplacements : ${moves}`);
    }
    function tap(v) {
      if (ended || g.paused) return;
      const i = tiles.indexOf(v), e = tiles.indexOf(total - 1);
      if (!neighbors(e).includes(i)) return;
      [tiles[i], tiles[e]] = [tiles[e], tiles[i]];
      moves++; sfx.click(); layout();
      g.state.save({ tiles, moves });
      if (solved()) {
        ended = true; t.stop();
        els[total - 1].style.visibility = "visible";
        els[total - 1].animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
        sfx.win();
        g.timeout(() => g.done(true, `${moves} déplacements`, meta()), 1100);
      }
    }
    // Avancement : lignes du haut et colonnes de gauche entièrement en place
    const meta = () => {
      const ok = (i) => tiles[i] === i;
      let solvedRows = 0, solvedCols = 0;
      while (solvedRows < N && [...Array(N).keys()].every((x) => ok(solvedRows * N + x))) solvedRows++;
      while (solvedCols < N && [...Array(N).keys()].every((y) => ok(y * N + solvedCols))) solvedCols++;
      const correct = tiles.filter((v, i) => v === i && v !== total - 1).length;
      return { n: N, moves, solvedRows, solvedCols, correct, total, progress: [correct, total - 1] };
    };
    const t = g.countdown(c.time, () => { if (!ended) { ended = true; g.done(false, `${moves} déplacements`, meta()); } }, true);
    if (src) {
      const img = new Image();
      img.onload = build;
      img.onerror = () => { url = generatedArt(g.rng); build(); };
      img.src = src;
    } else { url = generatedArt(g.rng); build(); }
    return () => t.stop();
  },
};
