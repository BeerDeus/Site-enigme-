import { h } from "../util.js";
import { sfx } from "../sfx.js";
import { tuned, vary } from "./tune.js";

const CFG = {
  1: { time: 30000, lives: 2, rate: 1.4, speed: 230, beams: 1 },
  2: { time: 35000, lives: 2, rate: 1.8, speed: 260, beams: 1 },
  3: { time: 40000, lives: 2, rate: 2.2, speed: 290, beams: 2 },
  4: { time: 45000, lives: 1, rate: 2.5, speed: 320, beams: 2 },
};

export default {
  cfg: CFG,
  id: "evasion",
  name: "L'évasion",
  icon: "projecteur",
  cat: "Adresse",
  titles: ["Sortie par les toits", "Le couloir des archives", "Fuite au clair de lune", "La grande évasion"],
  brief(level, opts) {
    const c = tuned(CFG, level, opts);
    return {
      story: "Vous avez été repérée dans les archives ! Les dossiers dégringolent des étagères et les projecteurs balaient la pièce. Tenez bon jusqu'à l'arrivée des renforts.",
      rules: [
        `Survivez ${c.time / 1000} secondes : glissez le doigt pour vous déplacer.`,
        `Vous avez ${c.lives} vie${c.lives > 1 ? "s" : ""}.`,
        c.beams ? "Ne restez pas dans la lumière des projecteurs : traversez-la vite, ou attendez sur les côtés." : "Évitez les cartons qui tombent.",
      ],
    };
  },
  howto: [
    { icon: "pas", text: "Glissez le doigt sur l'écran de jeu : votre agent suit à gauche ou à droite." },
    { icon: "projecteur", text: "Esquivez les cartons. La lumière ne vous repère que si vous y restez : traversez-la vite." },
    { icon: "sablier", text: "Tenez jusqu'à la fin du chrono : les renforts arrivent !" },
  ],
  tips(m, level) {
    if (!m?.progress) return null;
    const [s, total] = m.progress;
    if (m.beamHits > m.boxHits) return "Les projecteurs t'ont repérée : les bords de la pièce sont à l'abri, et on peut traverser la lumière d'un coup sec.";
    if (total - s <= 5) return `Tenu ${s} s sur ${total} : les renforts étaient au coin de la rue !`;
    return vary([
      `Tenu ${s} s sur ${total} : reste plutôt en bas de l'écran et bouge par petites touches, sans à-coups.`,
      "Ne fixe pas ton agent : regarde le haut de l'écran pour voir les cartons arriver.",
      "Garde ton doigt posé et glisse doucement : lever le doigt fait perdre une fraction de seconde.",
    ], s, level);
  },
  mount(board, g) {
    const c = tuned(CFG, g.level, g.opts);
    const cv = h("canvas", { class: "game-canvas" });
    board.append(cv);
    const msg = h("div", { class: "g-msg" }, "Glissez le doigt n'importe où sur l'écran de jeu");
    board.append(msg);
    const W = 360, H = 480, dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr;
    cv.style.aspectRatio = `${W}/${H}`;
    cv.style.maxHeight = "62vh"; cv.style.width = "auto"; cv.style.margin = "0 auto";
    const ctx = cv.getContext("2d");
    ctx.scale(dpr, dpr);

    const player = { x: W / 2, y: H - 46, r: 15, inv: 0 };
    let targetX = W / 2, lives = c.lives, objs = [], alive = true, ended = false, last = g.now(), spawnAcc = 0, elapsed = 0, boxHits = 0, beamHits = 0, exposure = 0;
    const SWEEP = W / 2 - 72; // les bords restent dans l'ombre (zones sûres)
    const SPOT = 0.35; // secondes dans la lumière avant d'être repérée
    const beams = Array.from({ length: c.beams }, (_, i) => ({ x: (i + 1) * W / (c.beams + 1), phase: g.rng() * 6, sp: 0.6 + g.rng() * 0.5 }));

    const toLocal = (e) => {
      const r = cv.getBoundingClientRect();
      return ((e.clientX - r.left) / r.width) * W;
    };
    const move = (e) => { e.preventDefault(); if (g.paused) return; targetX = Math.max(player.r, Math.min(W - player.r, toLocal(e))); };
    cv.addEventListener("pointerdown", move);
    cv.addEventListener("pointermove", move);

    const upd = () => g.info(`Vies : ${Math.max(0, lives)}/${c.lives}`);
    upd();
    const t = g.countdown(c.time, () => finish(true));

    function hit(beam) {
      if (player.inv > 0) return;
      beam ? beamHits++ : boxHits++;
      lives--; player.inv = 1.2; sfx.bad(); upd();
      cv.classList.remove("shake"); void cv.offsetWidth; cv.classList.add("shake");
      if (lives <= 0) finish(false);
    }
    function finish(win) {
      if (ended) return;
      ended = true; t.stop();
      const meta = { noClock: true, errors: c.lives - lives, lives, boxHits, beamHits, progress: [win ? c.time / 1000 : Math.floor(elapsed), c.time / 1000] };
      g.timeout(() => g.done(win, win ? `${lives} vie(s) restante(s)` : `tenu ${(elapsed).toFixed(1)} s`, meta), 400);
    }

    function draw(now) {
      ctx.clearRect(0, 0, W, H);
      // sol / murs
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#1a120d"); bg.addColorStop(1, "#3a2a1f");
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "rgba(214,180,122,.08)";
      for (let y = 30; y < H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      // projecteurs
      beams.forEach((b) => {
        const bx = W / 2 + Math.sin(now / 1000 * b.sp + b.phase) * SWEEP;
        b.cx = bx;
        const grd = ctx.createRadialGradient(bx, H - 50, 5, bx, H - 50, 52);
        const hot = Math.abs(bx - player.x) < 30 && exposure > 0;
        grd.addColorStop(0, hot ? "rgba(255,150,120,.7)" : "rgba(255,240,190,.55)"); grd.addColorStop(1, "rgba(255,240,190,0)");
        ctx.fillStyle = "rgba(255,240,190,.07)";
        ctx.beginPath(); ctx.moveTo(W / 2, -10); ctx.lineTo(bx - 40, H - 50); ctx.lineTo(bx + 40, H - 50); ctx.fill();
        ctx.fillStyle = grd; ctx.beginPath(); ctx.ellipse(bx, H - 50, 46, 22, 0, 0, Math.PI * 2); ctx.fill();
      });
      // cartons
      objs.forEach((o) => {
        ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot);
        ctx.fillStyle = "#c49a5a"; ctx.fillRect(-o.w / 2, -o.h / 2, o.w, o.h);
        ctx.strokeStyle = "#6b4a22"; ctx.lineWidth = 2; ctx.strokeRect(-o.w / 2, -o.h / 2, o.w, o.h);
        ctx.fillStyle = "rgba(179,38,30,.85)"; ctx.font = "bold 9px 'Bebas Neue', sans-serif"; ctx.textAlign = "center";
        ctx.fillText("CLASSÉ", 0, 3);
        ctx.restore();
      });
      // joueuse (silhouette en trench)
      if (!(player.inv > 0 && Math.floor(now / 90) % 2)) {
        ctx.save(); ctx.translate(player.x, player.y);
        ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.beginPath(); ctx.ellipse(0, 22, 16, 5, 0, 0, 7); ctx.fill();
        ctx.fillStyle = "#b3261e"; ctx.beginPath(); ctx.moveTo(-13, 20); ctx.lineTo(-9, -4); ctx.lineTo(9, -4); ctx.lineTo(13, 20); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#f0c9a0"; ctx.beginPath(); ctx.arc(0, -11, 7, 0, 7); ctx.fill();
        ctx.fillStyle = "#1d1612"; ctx.fillRect(-11, -18, 22, 3); ctx.beginPath(); ctx.ellipse(0, -19, 7, 5, 0, Math.PI, 0); ctx.fill();
        ctx.restore();
      }
      // jauge « repérée » : se remplit tant qu'elle reste dans la lumière
      if (exposure > 0.02) {
        const k = Math.min(1, exposure / SPOT);
        ctx.save(); ctx.translate(player.x, player.y - 36);
        ctx.fillStyle = `rgba(255,${Math.round(200 - 150 * k)},60,${0.5 + 0.5 * k})`;
        ctx.font = `bold ${14 + 8 * k}px 'Bebas Neue', sans-serif`; ctx.textAlign = "center"; ctx.fillText("!", 0, 0);
        ctx.restore();
      }
    }

    function loop() {
      if (!alive) return;
      const now = g.now(); // horloge de jeu : figée pendant la pause (rien n'avance)
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!ended && !g.paused) {
        elapsed += dt;
        player.x += (targetX - player.x) * Math.min(1, dt * 14);
        player.inv = Math.max(0, player.inv - dt);
        const prog = elapsed / (c.time / 1000);
        spawnAcc += dt * c.rate * (1 + prog * 0.8);
        while (spawnAcc > 1) {
          spawnAcc--;
          const w = 26 + g.rng() * 26;
          objs.push({ x: w / 2 + g.rng() * (W - w), y: -30, w, h: w * 0.75, vy: c.speed * (0.8 + g.rng() * 0.5) * (1 + prog * 0.4), rot: 0, vr: (g.rng() - 0.5) * 3 });
        }
        objs.forEach((o) => { o.y += o.vy * dt; o.rot += o.vr * dt; });
        objs = objs.filter((o) => o.y < H + 40);
        for (const o of objs) {
          if (Math.abs(o.x - player.x) < o.w / 2 + player.r * 0.75 && Math.abs(o.y - player.y) < o.h / 2 + player.r) { hit(false); o.y = H + 100; }
        }
        const lit = elapsed > 2 && beams.some((b) => b.cx != null && Math.abs(b.cx - player.x) < 30); // 2 s pour se mettre en place
        exposure = lit ? exposure + dt : Math.max(0, exposure - dt * 2);
        if (exposure >= SPOT) { exposure = 0; hit(true); }
      }
      draw(now);
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
    return () => { alive = false; t.stop(); };
  },
};
