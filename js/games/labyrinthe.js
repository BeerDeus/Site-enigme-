import { h } from "../util.js";
import { icon } from "../icons.js";
import { sfx } from "../sfx.js";
import { tuned, vary } from "./tune.js";

const CFG = {
  1: { w: 11, h: 14, time: 70000, dark: 0, key: false },
  2: { w: 12, h: 16, time: 75000, dark: 3.2, key: false },
  3: { w: 13, h: 17, time: 85000, dark: 2.6, key: true },
  4: { w: 14, h: 18, time: 90000, dark: 2.2, key: true },
};

export default {
  cfg: CFG,
  id: "labyrinthe",
  name: "Les ruelles",
  icon: "labyrinthe",
  cat: "Orientation",
  titles: ["Les traboules", "Le dédale du port", "Les catacombes", "La planque introuvable"],
  brief(level, opts) {
    const c = tuned(CFG, level, opts);
    return {
      story: c.dark ? "Panne de courant dans les catacombes. Votre lampe torche n'éclaire que quelques pas…" : "Le suspect s'est enfui dans un dédale de ruelles. Rejoignez la sortie avant qu'il ne disparaisse.",
      rules: [
        "Glissez le doigt (ou utilisez les flèches) : vous avancez jusqu'au prochain carrefour.",
        `Sortez en ${c.time / 1000} secondes.`,
        c.key ? "La sortie est verrouillée : récupérez d'abord la clé." : null,
      ].filter(Boolean),
    };
  },
  howto: [
    { icon: "pas", text: "Glissez le doigt sur le plan (ou touchez les flèches) pour choisir une direction." },
    { icon: "labyrinthe", text: "Vous avancez seule jusqu'au prochain carrefour ou au prochain mur." },
    { icon: "cle", text: "Rejoignez la case EXIT. Si elle est rouge, trouvez d'abord la clé." },
  ],
  tips(m, level) {
    if (!m?.progress) return null;
    if (m.keyNeeded && !m.hasKey) return "Sans la clé, la porte reste close : explore méthodiquement les couloirs AVANT de foncer vers la sortie.";
    const [done, total] = m.progress;
    if (m.left <= 6) return `Tu étais à ${m.left} cases de la sortie ! Quand un couloir est sans issue, reviens au dernier carrefour.`;
    return vary([
      "Méthode du mur : longe toujours le même mur (celui de droite par exemple), tu finis forcément par sortir.",
      m.dark ? "Dans le noir, ne change pas de stratégie en route : suis un mur sans jamais le lâcher." : "Regarde le plan depuis la sortie et remonte le chemin à l'envers jusqu'à toi : c'est souvent plus simple.",
      m.bumps >= 3 ? `${m.bumps} coups dans les murs : jette un œil au plan avant de glisser, tu gagneras de précieuses secondes.` : "Avant de glisser, repère le prochain carrefour : chaque geste t'y emmène d'un coup.",
    ], done, m.bumps, level);
  },
  mount(board, g) {
    const c = tuned(CFG, g.level, g.opts);
    const W = c.w, H = c.h, R = g.rng;
    // walls[y][x] = {n,e,s,w}
    const cells = Array.from({ length: H }, () => Array.from({ length: W }, () => ({ n: 1, e: 1, s: 1, w: 1, v: 0 })));
    const D = { n: [0, -1, "s"], s: [0, 1, "n"], e: [1, 0, "w"], w: [-1, 0, "e"] };
    const stack = [[0, 0]]; cells[0][0].v = 1;
    while (stack.length) {
      const [x, y] = stack[stack.length - 1];
      const opts = Object.entries(D).filter(([, [dx, dy]]) => cells[y + dy]?.[x + dx] && !cells[y + dy][x + dx].v);
      if (!opts.length) { stack.pop(); continue; }
      const [d, [dx, dy, o]] = R.pick(opts);
      cells[y][x][d] = 0; cells[y + dy][x + dx][o] = 0; cells[y + dy][x + dx].v = 1;
      stack.push([x + dx, y + dy]);
    }
    // quelques boucles en plus pour adoucir
    for (let i = 0; i < Math.floor(W * H * 0.04); i++) {
      const x = R.int(0, W - 2), y = R.int(0, H - 1);
      cells[y][x].e = 0; cells[y][x + 1].w = 0;
    }
    const exit = { x: W - 1, y: H - 1 };
    const keyPos = c.key ? { x: R.int(W - 4, W - 1), y: R.int(0, 2) } : null;
    let hasKey = !c.key;
    const p = { x: 0, y: 0, dx: 0, dy: 0 };

    const cs = 30, pad = 6;
    const cv = h("canvas", { class: "game-canvas" });
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const CW = W * cs + pad * 2, CH = H * cs + pad * 2;
    cv.width = CW * dpr; cv.height = CH * dpr;
    cv.style.maxWidth = "100%"; cv.style.maxHeight = "58vh"; cv.style.width = "auto"; cv.style.margin = "0 auto"; cv.style.aspectRatio = `${CW}/${CH}`;
    const ctx = cv.getContext("2d"); ctx.scale(dpr, dpr);

    const arrows = h("div", { style: { display: "grid", gridTemplateColumns: "repeat(3, 56px)", gap: "6px", justifyContent: "center", marginTop: "10px" } });
    const mk = (d, rot) => { const b = h("button", { class: "tile", style: { height: "50px" } }, icon("suivant")); b.firstChild.style.transform = `rotate(${rot}deg)`; b.onpointerdown = (e) => { e.preventDefault(); go(d); }; return b; };
    arrows.append(h("span"), mk("n", -90), h("span"), mk("w", 180), mk("s", 90), mk("e", 0));
    board.append(cv, arrows);

    let ended = false, anim = null, bumps = 0;
    // Distance (en cases) jusqu'à la sortie, pour mesurer l'avancée
    const dist = Array.from({ length: H }, () => Array(W).fill(-1));
    dist[exit.y][exit.x] = 0;
    for (const q = [[exit.x, exit.y]]; q.length;) {
      const [x, y] = q.shift();
      for (const [d, [dx, dy]] of Object.entries(D)) if (!cells[y][x][d] && dist[y + dy]?.[x + dx] === -1) { dist[y + dy][x + dx] = dist[y][x] + 1; q.push([x + dx, y + dy]); }
    }
    const meta = () => ({ hasKey, keyNeeded: !!c.key, dark: !!c.dark, bumps, left: dist[p.y][p.x], errors: bumps, progress: [dist[0][0] - dist[p.y][p.x], dist[0][0]] });
    function go(d) {
      if (ended || anim || g.paused) return;
      let { x, y } = p;
      const path = [];
      // avance jusqu'à un carrefour / mur
      while (!cells[y][x][d] && path.length < W * H) {
        x += D[d][0]; y += D[d][1];
        path.push([x, y]);
        const cell = cells[y][x];
        const open = ["n", "s", "e", "w"].filter((k) => !cell[k]).length;
        if (open !== 2 || (x === exit.x && y === exit.y) || (keyPos && !hasKey && x === keyPos.x && y === keyPos.y)) break;
        if (cell[d]) { // couloir qui tourne : on suit
          const turn = ["n", "s", "e", "w"].find((k) => !cell[k] && k !== D[d][2]);
          if (!turn) break;
          d = turn;
        }
      }
      if (!path.length) { bumps++; sfx.tick(); return; }
      sfx.paper();
      let i = 0;
      const stepMs = 45;
      anim = g.interval(() => {
        [p.x, p.y] = path[i++];
        if (keyPos && !hasKey && p.x === keyPos.x && p.y === keyPos.y) { hasKey = true; sfx.unlock(); g.msg("Clé récupérée !", "good"); }
        draw();
        if (i >= path.length) {
          anim.cancel(); anim = null;
          if (p.x === exit.x && p.y === exit.y) {
            if (hasKey) { ended = true; t.stop(); sfx.win(); g.timeout(() => g.done(true, `${(t.elapsed() / 1000).toFixed(1)} s`, meta()), 400); }
            else g.msg("La porte est verrouillée… il faut la clé.", "bad");
          }
        }
      }, stepMs);
    }

    function draw() {
      ctx.fillStyle = "#f4ecd8"; ctx.fillRect(0, 0, CW, CH);
      ctx.fillStyle = "rgba(31,58,95,.06)";
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if ((x + y) % 2) ctx.fillRect(pad + x * cs, pad + y * cs, cs, cs);
      ctx.strokeStyle = "#26201a"; ctx.lineWidth = 3; ctx.lineCap = "round";
      ctx.beginPath();
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const c0 = cells[y][x], X = pad + x * cs, Y = pad + y * cs;
        if (c0.n) { ctx.moveTo(X, Y); ctx.lineTo(X + cs, Y); }
        if (c0.w) { ctx.moveTo(X, Y); ctx.lineTo(X, Y + cs); }
        if (y === H - 1 && c0.s) { ctx.moveTo(X, Y + cs); ctx.lineTo(X + cs, Y + cs); }
        if (x === W - 1 && c0.e && !(x === exit.x && y === exit.y)) { ctx.moveTo(X + cs, Y); ctx.lineTo(X + cs, Y + cs); }
      }
      ctx.stroke();
      // sortie
      const ex = pad + exit.x * cs, ey = pad + exit.y * cs;
      ctx.fillStyle = hasKey ? "rgba(47,107,58,.35)" : "rgba(179,38,30,.3)"; ctx.fillRect(ex + 3, ey + 3, cs - 6, cs - 6);
      ctx.fillStyle = hasKey ? "#2f6b3a" : "#b3261e"; ctx.font = "16px 'Bebas Neue'"; ctx.textAlign = "center"; ctx.fillText("EXIT", ex + cs / 2, ey + cs / 2 + 6);
      if (keyPos && !hasKey) {
        const kx = pad + keyPos.x * cs + cs / 2, ky = pad + keyPos.y * cs + cs / 2;
        ctx.strokeStyle = "#a77a12"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(kx - 4, ky, 5, 0, 7); ctx.moveTo(kx + 1, ky); ctx.lineTo(kx + 10, ky); ctx.moveTo(kx + 7, ky); ctx.lineTo(kx + 7, ky + 5); ctx.stroke();
      }
      // joueuse
      const px = pad + p.x * cs + cs / 2, py = pad + p.y * cs + cs / 2;
      ctx.fillStyle = "#b3261e"; ctx.beginPath(); ctx.arc(px, py, cs * 0.3, 0, 7); ctx.fill();
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke();
      // obscurité
      if (c.dark) {
        const r = c.dark * cs;
        const grd = ctx.createRadialGradient(px, py, r * 0.35, px, py, r);
        grd.addColorStop(0, "rgba(10,6,4,0)"); grd.addColorStop(1, "rgba(10,6,4,.97)");
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, CW, CH);
      }
    }

    // Swipe
    let sx = 0, sy = 0, swiping = false;
    cv.addEventListener("pointerdown", (e) => { swiping = true; sx = e.clientX; sy = e.clientY; e.preventDefault(); });
    cv.addEventListener("pointermove", (e) => {
      if (!swiping) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.hypot(dx, dy) > 22) { swiping = false; go(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "e" : "w") : dy > 0 ? "s" : "n"); }
    });
    cv.addEventListener("pointerup", () => (swiping = false));
    const onKey = (e) => { const m = { ArrowUp: "n", ArrowDown: "s", ArrowLeft: "w", ArrowRight: "e" }[e.key]; if (m) { e.preventDefault(); go(m); } };
    window.addEventListener("keydown", onKey);

    g.info(c.key ? "Trouvez la clé puis la sortie" : "Trouvez la sortie");
    const t = g.countdown(c.time, () => { if (!ended) { ended = true; g.done(false, "temps écoulé", meta()); } });
    draw();
    return () => { t.stop(); anim?.cancel(); window.removeEventListener("keydown", onKey); };
  },
};
