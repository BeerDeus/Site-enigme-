// Admin · Aperçu 3D de la boîte de Noël (docs/BOITE-NOEL.md) : on tourne autour, on ouvre, on sort les scellés.
import { h } from "../util.js";
import { icon } from "../icons.js";
import { sfx } from "../sfx.js";
import { topbar } from "./common.js";
import { PLAYER_NAME } from "../content/perso.js";
import { piecePhoto } from "../board.js";

const THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js";

// ---------- Contenu (textes de BOITE-NOEL.md) ----------
const ITEMS = {
  ordre: {
    n: "", name: "Ordre de mission", where: "Enveloppe kraft coincée sous la ficelle, à l'extérieur",
    desc: "C'est la première chose qu'elle lit : la « dérogation » qui l'autorise à ouvrir le carton… sauf l'enveloppe scellée.",
    text: () => `BRIGADE SPÉCIALE — Cabinet du Commissaire\nORDRE DE MISSION N° 0803-01 · CONFIDENTIEL\n\nDestinataire : ${PLAYER_NAME}\nObjet : ouverture partielle du dossier 0803 — dérogation exceptionnelle\n\nAgent,\nCe carton a été retrouvé ce matin au sous-sol des archives. Il porte la mention « Ne pas ouvrir avant le 8 mars ». Le règlement est formel.\nToutefois, vous êtes autorisée à :\n 1. rompre la ficelle et soulever le couvercle ;\n 2. examiner les pièces listées sur la fiche d'inventaire ;\n 3. activer votre badge d'agent pour accéder au bureau des affaires.\nIl vous est formellement interdit d'ouvrir l'enveloppe scellée (scellé n°7) avant le 8 mars.\n\nLe Commissaire`,
  },
  cachet: {
    n: "", name: "Ficelle + cachet de cire", where: "Autour du carton, cachet sur le nœud",
    desc: "Ficelle rouge et blanche nouée en croix, cachet de cire rouge sur le nœud. Elle doit le rompre pour ouvrir le carton.",
    action: "Rompre le cachet",
  },
  couvercle: {
    n: "", name: "Étiquette du carton", where: "Collée sur le couvercle (version courte sur la tranche)",
    desc: "Carton d'archives kraft à couvercle. Étiquette tapée à la machine, tampon rouge « Confidentiel ».",
    text: () => "BRIGADE SPÉCIALE — SERVICE DES ARCHIVES\nDOSSIER N° 0803\nObjet ............ l'inconnue\nPièces ........... non répertoriées\nDéposant ......... inconnu\nRetrouvé le ...... 25/12/2026 — sous-sol, travée 8, étagère 3\n\nNE PAS OUVRIR AVANT LE 8 MARS",
    action: "Ouvrir le couvercle",
  },
  fiche: {
    n: 1, name: "Fiche d'inventaire des scellés", where: "Posée sur le dessus, à l'intérieur",
    desc: "Elle coche chaque scellé et signe : elle « prend en charge » le dossier.",
    text: () => "PROCÈS-VERBAL D'INVENTAIRE — DOSSIER N° 0803\n[ ] n°1 Le présent procès-verbal\n[ ] n°2 Note manuscrite du Commissaire\n[ ] n°3 Photographie floue, « pièce n°1 »\n[ ] n°4 Badge d'agent, avec cordon\n[ ] n°5 Carnet de l'Agent et crayon\n[ ] n°6 Loupe d'enquête\n[ ] n°7 Enveloppe scellée — NE PAS OUVRIR AVANT LE 8 MARS\n\nSignature de l'Agent :          Visa du Commissaire :",
  },
  carte: {
    n: 2, name: "Mot du Commissaire", where: "Petite carte écrite à la main (ton écriture)",
    desc: "Écrite de ta main : la même écriture que la page du carnet (pièce n°6, le 3 février). Premier indice discret.",
    text: () => "Agent,\nOn m'a remis ce carton ce matin. Je n'ai aucune idée de qui l'a déposé.\nJe ne connais qu'une personne capable d'en venir à bout.\nPrenez votre temps, mais pas trop : une affaire par jour.\nEt faites-moi plaisir : n'ouvrez pas l'enveloppe.\nJoyeux Noël.\nLe Commissaire\n\nP.-S. La photo est floue. Ce n'est pas un défaut d'impression.",
  },
  photo: {
    n: 3, name: "Photo floue (pièce n°1)", where: "Tirage 10 × 15 dans une pochette calque",
    desc: "La même photo que la pièce n°1 de l'app, floutée avant impression. Au dos, à la main : « Prise de loin. Elle ne s'est doutée de rien. »",
  },
  badge: {
    n: 4, name: "Badge d'agent", where: "Porte-badge transparent + cordon",
    desc: "Format carte bancaire. Son QR code ouvre l'app : « Présentez votre badge ».",
    text: () => `BRIGADE SPÉCIALE — CARTE D'AGENT\nNom de code : ${PLAYER_NAME}\nGrade : Agent spécial · Affectation : Dossier 0803\n[QR code] PRÉSENTEZ VOTRE BADGE\nValable jusqu'au 8 mars 2027 — Le Commissaire`,
  },
  carnet: {
    n: 5, name: "Carnet de l'Agent + crayon", where: "Petit carnet et crayon",
    desc: "Pour noter les indices pendant l'enquête (morse, codes, chiffres…).",
  },
  loupe: {
    n: 6, name: "Loupe", where: "Facultative",
    desc: "Accessoire d'ambiance. Sans loupe : l'enveloppe devient le scellé n°6 (corrige l'inventaire).",
  },
  enveloppe: {
    n: 7, name: "Enveloppe scellée", where: "Tout au fond, cachet de cire",
    desc: "« À n'ouvrir que le 8 mars ». Contient un leurre jusqu'au 7 mars au soir, puis la vraie dernière page.",
    text: () => "Sur l'enveloppe :\nDOSSIER 0803 — SCELLÉ N°7\nÀ N'OUVRIR QUE LE 8 MARS\nToute ouverture anticipée sera consignée au dossier.\n\nLe leurre (jusqu'au 7 mars) :\n« Agent, vous avez ouvert l'enveloppe avant le 8 mars. C'est noté dans votre dossier. La pièce que vous cherchez n'est pas encore ici : elle n'a pas fini d'être écrite. »",
  },
};
const INSIDE = ["fiche", "carte", "photo", "badge", "carnet", "loupe", "enveloppe"];

// ---------- Textures dessinées ----------
const KRAFT = "#c49a5e", PAPER = "#f1e6cc";
function canvasTex(T, w, hgt, draw) {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = hgt;
  const g = cv.getContext("2d"); draw(g, w, hgt);
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
function grain(g, w, hgt, base, n = 1800, a = 0.07) {
  g.fillStyle = base; g.fillRect(0, 0, w, hgt);
  for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? "0,0,0" : "255,255,255"},${Math.random() * a})`; g.fillRect(Math.random() * w, Math.random() * hgt, 2 + Math.random() * 3, 1 + Math.random() * 2); }
}
function lines(g, txt, x, y, lh, maxW) {
  for (const para of txt.split("\n")) {
    let cur = "";
    for (const word of para.split(" ")) {
      const t = cur ? cur + " " + word : word;
      if (g.measureText(t).width > maxW && cur) { g.fillText(cur, x, y); y += lh; cur = word; } else cur = t;
    }
    g.fillText(cur, x, y); y += lh;
  }
  return y;
}
function stamp(g, txt, x, y, size, rot, color = "#b3261e") {
  g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = 0.82;
  g.font = `${size}px "Bebas Neue", Impact, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
  const w = g.measureText(txt).width + size * 0.7;
  g.strokeStyle = color; g.lineWidth = size * 0.09; g.strokeRect(-w / 2, -size * 0.62, w, size * 1.2);
  g.fillStyle = color; g.fillText(txt, 0, size * 0.04); g.restore();
}

// Object.assign qui sait copier position / rotation (propriétés en lecture seule dans three.js)
const put = (o, props = {}) => { for (const [k, v] of Object.entries(props)) { if (o[k]?.copy) o[k].copy(v); else o[k] = v; } return o; };

// ---------- Écran ----------
export function renderBoite3D(root) {
  let disposed = false, cleanup = () => {};
  root.append(topbar({ back: "#/admin", title: "Boîte de Noël · 3D" }));
  const stage = h("div", { class: "b3d" });
  const hint = h("div", { class: "b3d-hint" }, "Chargement du moteur 3D…");
  const labelsBox = h("div", { class: "b3d-labels" });
  const panel = h("div", { class: "b3d-panel", hidden: true });
  const resetBtn = h("button", { class: "btn small" }, icon("rafraichir"), "Tout remettre");
  const labelBtn = h("button", { class: "btn small ink" }, "Étiquettes : oui");
  stage.append(labelsBox, hint, panel, h("div", { class: "b3d-bar" }, labelBtn, resetBtn));
  const legend = h("div", { class: "paper mt" },
    h("h3", { class: "h-type" }, "Mode d'emploi"),
    h("p", { class: "small" }, "Glisse pour tourner autour, pince (ou molette) pour zoomer. Touche un élément pour le voir de près et lire son texte. Dans l'ordre : l'ordre de mission → le cachet → le couvercle → les scellés n°1 à 7."),
    h("p", { class: "small muted" }, "Aperçu indicatif d'après docs/BOITE-NOEL.md : proportions d'une boîte archive kraft (≈ 34 × 26 × 12 cm). La photo floue utilise ta vraie pièce n°1."),
    h("div", { class: "b3d-chips" }));
  root.append(stage, legend);

  import(THREE_URL).then((T) => { if (!disposed) cleanup = build(T); }).catch((e) => { console.error(e); hint.textContent = "Impossible de charger le moteur 3D (connexion internet ?)."; });

  function build(T) {
    // ----- Rendu -----
    const renderer = new T.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    stage.prepend(renderer.domElement);
    const scene = new T.Scene();
    scene.background = new T.Color("#241812"); scene.fog = new T.Fog("#241812", 14, 30);
    const camera = new T.PerspectiveCamera(42, 1, 0.1, 80);
    scene.add(new T.HemisphereLight("#fff1dc", "#3a2a1c", 0.9));
    const sun = new T.DirectionalLight("#ffe2b8", 1.6); sun.position.set(5, 10, 7); sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 }); sun.shadow.bias = -0.0008;
    scene.add(sun);
    const glow = new T.PointLight("#ffb860", 14, 12, 1.6); glow.position.set(-2.6, 3.2, -2.2); scene.add(glow);

    const std = (o) => new T.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...o });
    const kraftTex = canvasTex(T, 256, 256, (g, w, hh) => grain(g, w, hh, KRAFT, 1400, 0.09));
    const kraft = std({ map: kraftTex }), kraftIn = std({ color: "#a47d48", map: kraftTex });
    const cast = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };

    // ----- Sol, sapin, cadeaux -----
    const floorTex = canvasTex(T, 512, 512, (g, w, hh) => {
      for (let i = 0; i < 8; i++) { g.fillStyle = ["#6b4a2e", "#73502f", "#5f4128", "#6f4c2d"][i % 4]; g.fillRect(0, i * 64, w, 64); g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(0, i * 64, w, 2); g.fillRect(((i * 197) % w), i * 64, 2, 64); }
      for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.08})`; g.fillRect(Math.random() * w, Math.random() * hh, 30 + Math.random() * 60, 1); }
    });
    floorTex.wrapS = floorTex.wrapT = T.RepeatWrapping; floorTex.repeat.set(5, 5);
    const floor = new T.Mesh(new T.PlaneGeometry(40, 40), std({ map: floorTex, roughness: 0.7 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    const tree = new T.Group(); tree.position.set(-3.1, 0, -4.2); scene.add(tree);
    tree.add(put(new T.Mesh(new T.CircleGeometry(3.4, 40), std({ color: "#7d1d1d" })), { rotation: new T.Euler(-Math.PI / 2, 0, 0), position: new T.Vector3(0, 0.01, 0) }));
    tree.add(cast(put(new T.Mesh(new T.CylinderGeometry(0.28, 0.35, 1.6, 12), std({ color: "#4a3020" })), { position: new T.Vector3(0, 0.8, 0) })));
    const green = std({ color: "#1d5634", flatShading: true });
    [[3.3, 1.2], [2.7, 3.0], [2.1, 4.7], [1.5, 6.3], [0.9, 7.7]].forEach(([r, y]) => tree.add(cast(put(new T.Mesh(new T.ConeGeometry(r, 2.6, 14), green), { position: new T.Vector3(0, y + 1.3, 0) }))));
    const balls = ["#c0392b", "#d4a017", "#2e6fb0", "#e8e0d0"];
    for (let i = 0; i < 46; i++) {
      const t = Math.random(), y = 1.4 + t * 7.4, r = (1 - t) * 3.1 + 0.15, a = Math.random() * Math.PI * 2;
      const light = i % 2 === 0;
      const m = new T.Mesh(new T.SphereGeometry(light ? 0.06 : 0.16, 10, 8), light ? new T.MeshBasicMaterial({ color: "#ffd37a" }) : std({ color: balls[i % 4], roughness: 0.25, metalness: 0.4 }));
      m.position.set(Math.cos(a) * r * 0.92, y, Math.sin(a) * r * 0.92); tree.add(m);
    }
    tree.add(put(new T.Mesh(new T.OctahedronGeometry(0.42), new T.MeshBasicMaterial({ color: "#ffd66b" })), { position: new T.Vector3(0, 10.4, 0) }));
    const gift = (x, z, w, hh, d, col, rib, ry) => {
      const gr = new T.Group(); gr.position.set(x, 0, z); gr.rotation.y = ry;
      gr.add(cast(put(new T.Mesh(new T.BoxGeometry(w, hh, d), std({ color: col })), { position: new T.Vector3(0, hh / 2, 0) })));
      const rm = std({ color: rib, roughness: 0.4, metalness: 0.3 });
      gr.add(put(new T.Mesh(new T.BoxGeometry(w + 0.02, hh + 0.02, 0.14), rm), { position: new T.Vector3(0, hh / 2, 0) }));
      gr.add(put(new T.Mesh(new T.BoxGeometry(0.14, hh + 0.02, d + 0.02), rm), { position: new T.Vector3(0, hh / 2, 0) }));
      scene.add(gr);
    };
    gift(-5.2, -1.4, 1.4, 1.1, 1.4, "#8e1f24", "#d9b24c", 0.4);
    gift(-1.0, -3.3, 1.1, 0.8, 1.6, "#1f4d3a", "#b3261e", -0.3);

    // ----- Le carton -----
    const BW = 3.4, BD = 2.6, BH = 1.2, WT = 0.05;
    const box = new T.Group(); box.rotation.y = -0.18; scene.add(box);
    const wall = (w, hh, d, x, y, z, mat = kraft) => { const m = cast(new T.Mesh(new T.BoxGeometry(w, hh, d), mat)); m.position.set(x, y, z); box.add(m); return m; };
    wall(BW, WT, BD, 0, WT / 2, 0, kraftIn);
    wall(BW, BH, WT, 0, BH / 2, BD / 2 - WT / 2); wall(BW, BH, WT, 0, BH / 2, -BD / 2 + WT / 2);
    wall(WT, BH, BD, BW / 2 - WT / 2, BH / 2, 0); wall(WT, BH, BD, -BW / 2 + WT / 2, BH / 2, 0);
    const sideLabel = new T.Mesh(new T.PlaneGeometry(1.5, 0.5), std({ map: canvasTex(T, 600, 200, (g, w, hh) => {
      grain(g, w, hh, PAPER, 600, 0.05); g.fillStyle = "#222"; g.font = '64px "Special Elite", monospace'; g.textAlign = "center"; g.fillText("DOSSIER 0803", w / 2, 125);
    }) }));
    sideLabel.position.set(-0.6, 0.48, BD / 2 + 0.003); box.add(sideLabel);

    // Couvercle (+ étiquette, tampon, ficelle, cachet, ordre de mission)
    const LW = 3.52, LD = 2.72, LH = 0.34;
    const lid = new T.Group(); lid.position.set(0, BH, 0); box.add(lid);
    const lidHome = { pos: lid.position.clone(), quat: lid.quaternion.clone() };
    const lidMesh = cast(new T.Mesh(new T.BoxGeometry(LW, LH, LD), kraft)); lidMesh.position.y = 0.06 - LH / 2 + 0.02; lid.add(lidMesh);
    const TOP = 0.08; // dessus du couvercle (repère du couvercle)
    const labelTex = canvasTex(T, 900, 600, (g, w, hh) => {
      grain(g, w, hh, PAPER, 900, 0.06); g.fillStyle = "#1d1d1d";
      g.font = '30px "Special Elite", monospace'; g.fillText("BRIGADE SPÉCIALE — SERVICE DES ARCHIVES", 40, 70);
      g.font = '92px "Special Elite", monospace'; g.fillText("DOSSIER N° 0803", 40, 190);
      g.font = '30px "Special Elite", monospace';
      ["Objet ........ l'inconnue", "Pièces ....... non répertoriées", "Déposant ..... inconnu", "Retrouvé le .. 25/12/2026"].forEach((t, i) => g.fillText(t, 40, 270 + i * 46));
      stamp(g, "NE PAS OUVRIR AVANT LE 8 MARS", w / 2, 520, 50, -0.03);
    });
    const label = new T.Mesh(new T.PlaneGeometry(1.45, 0.97), std({ map: labelTex }));
    label.rotation.x = -Math.PI / 2; label.position.set(0.86, TOP + 0.002, 0.66); lid.add(label);
    const stampTex = canvasTex(T, 500, 200, (g, w, hh) => { g.clearRect(0, 0, w, hh); stamp(g, "CONFIDENTIEL", w / 2, hh / 2, 90, -0.15); });
    const stampM = new T.Mesh(new T.PlaneGeometry(1.3, 0.52), new T.MeshStandardMaterial({ map: stampTex, transparent: true, roughness: 1 }));
    stampM.rotation.x = -Math.PI / 2; stampM.position.set(0.85, TOP + 0.003, -0.68); lid.add(stampM);

    // Ficelle rouge et blanche en croix
    const stringTex = canvasTex(T, 64, 16, (g) => { g.fillStyle = "#f4eee4"; g.fillRect(0, 0, 64, 16); g.fillStyle = "#b3261e"; g.fillRect(0, 0, 32, 16); });
    stringTex.wrapS = T.RepeatWrapping; stringTex.repeat.set(90, 1);
    const twine = new T.Group(); lid.add(twine);
    const loopPath = (pts) => { const p = new T.CurvePath(); for (let i = 0; i < pts.length; i++) p.add(new T.LineCurve3(pts[i], pts[(i + 1) % pts.length])); return p; };
    const yTop = TOP + 0.02, yBot = -BH + 0.01, ex = LW / 2 + 0.015, ez = LD / 2 + 0.015;
    const strMat = std({ map: stringTex, roughness: 0.9 });
    twine.add(cast(new T.Mesh(new T.TubeGeometry(loopPath([new T.Vector3(-ex, yBot, 0), new T.Vector3(-ex, yTop, 0), new T.Vector3(ex, yTop, 0), new T.Vector3(ex, yBot, 0)]), 200, 0.022, 6, true), strMat)));
    twine.add(cast(new T.Mesh(new T.TubeGeometry(loopPath([new T.Vector3(0, yBot, -ez), new T.Vector3(0, yTop, -ez), new T.Vector3(0, yTop, ez), new T.Vector3(0, yBot, ez)]), 200, 0.022, 6, true), strMat)));
    const seal = new T.Group(); seal.position.set(0, TOP + 0.04, 0); lid.add(seal);
    const sealGeo = new T.CylinderGeometry(0.2, 0.22, 0.05, 22);
    const pos = sealGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), r = Math.hypot(x, z); if (r > 0.15) { const k = 1 + (Math.sin(Math.atan2(z, x) * 7) * 0.06 + (Math.random() - 0.5) * 0.06); pos.setX(i, x * k); pos.setZ(i, z * k); } }
    sealGeo.computeVertexNormals();
    const sealTop = canvasTex(T, 256, 256, (g, w) => { g.fillStyle = "#8f1010"; g.fillRect(0, 0, w, w); g.strokeStyle = "#6e1010"; g.lineWidth = 10; g.beginPath(); g.arc(128, 128, 88, 0, 7); g.stroke(); g.fillStyle = "#6e1010"; g.font = 'bold 64px "Bebas Neue", Impact'; g.textAlign = "center"; g.fillText("0803", 128, 152); });
    const wax = std({ color: "#8f1010", roughness: 0.3, metalness: 0.05 });
    seal.add(cast(new T.Mesh(sealGeo, wax)));
    seal.add(put(new T.Mesh(new T.CircleGeometry(0.17, 24), new T.MeshStandardMaterial({ map: sealTop, roughness: 0.3 })), { rotation: new T.Euler(-Math.PI / 2, 0, 0), position: new T.Vector3(0, 0.027, 0) }));
    seal.add(put(new T.Mesh(new T.TorusGeometry(0.09, 0.03, 8, 16), strMat), { rotation: new T.Euler(Math.PI / 2, 0, 0), position: new T.Vector3(0.18, -0.02, 0.16) }));

    // ----- Objets « plats » : pivot (face +Z) posé à plat au repos -----
    const pickables = [];
    const objs = {};
    const flat = (key, w, hh, t, faceTex, sideCol = PAPER, extra) => {
      const pivot = new T.Group(); pivot.userData.key = key;
      const side = std({ color: sideCol, map: sideCol === KRAFT ? kraftTex : null });
      const mats = [side, side, side, side, std({ map: faceTex, roughness: 0.8 }), side];
      const m = cast(new T.Mesh(new T.BoxGeometry(w, hh, t), mats)); m.position.z = t / 2; pivot.add(m);
      extra?.(pivot);
      pivot.userData.size = Math.max(w, hh);
      objs[key] = pivot; pickables.push(pivot);
      return pivot;
    };
    const restQuat = (ry) => new T.Quaternion().setFromEuler(new T.Euler(-Math.PI / 2, ry, 0, "YXZ"));
    const place = (o, parent, x, y, z, ry) => { parent.add(o); o.position.set(x, y, z); o.quaternion.copy(restQuat(ry)); o.userData.home = { parent, pos: o.position.clone(), quat: o.quaternion.clone() }; o.userData.state = "home"; };
    const tag = (pivot, n, x, y) => {
      const tt = canvasTex(T, 220, 110, (g, w, hh) => { grain(g, w, hh, "#caa36a", 300, 0.08); g.fillStyle = "#3a2410"; g.font = '26px "Special Elite", monospace'; g.fillText("SCELLÉ N°" + n, 16, 46); g.font = '20px "Special Elite", monospace'; g.fillText("DOSSIER 0803", 16, 82); g.beginPath(); g.arc(200, 55, 8, 0, 7); g.fillStyle = "#7a5a30"; g.fill(); });
      const m = new T.Mesh(new T.PlaneGeometry(0.42, 0.21), std({ map: tt, side: T.DoubleSide })); m.position.set(x, y, 0.012 + (pivot.children[0].geometry.parameters.depth || 0)); m.rotation.z = 0.25; pivot.add(m);
    };

    // Ordre de mission (sous la ficelle)
    const ordreTex = canvasTex(T, 440, 880, (g, w, hh) => { grain(g, w, hh, "#ead3a2", 900, 0.06); g.save(); g.translate(w / 2, hh / 2); g.rotate(-Math.PI / 2); g.textAlign = "center"; g.fillStyle = "#b3261e"; g.font = '96px "Bebas Neue", Impact'; g.fillText("ORDRE DE MISSION", 0, -10); g.fillStyle = "#2a1a0a"; g.font = '32px "Special Elite", monospace'; g.fillText("À l'attention de l'Agent", 0, 60); g.restore(); g.strokeStyle = "rgba(90,60,20,.5)"; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, hh - 20); });
    place(flat("ordre", 1.05, 2.1, 0.02, ordreTex, "#ead3a2"), lid, -1.15, TOP + 0.005, 0.45, 0.32);

    // Fiche d'inventaire (A4 paysage, sur le dessus)
    const ficheTex = canvasTex(T, 1188, 840, (g, w, hh) => { grain(g, w, hh, PAPER, 1500, 0.05); g.fillStyle = "#1d1d1d"; g.font = '40px "Special Elite", monospace'; g.fillText("PROCÈS-VERBAL D'INVENTAIRE — DOSSIER 0803", 50, 80); g.font = '30px "Special Elite", monospace'; ["□ n°1 Le présent procès-verbal", "□ n°2 Note manuscrite du Commissaire", "□ n°3 Photographie floue (pièce n°1)", "□ n°4 Badge d'agent + cordon", "□ n°5 Carnet de l'Agent + crayon", "□ n°6 Loupe d'enquête", "□ n°7 Enveloppe scellée — NE PAS OUVRIR AVANT LE 8 MARS"].forEach((t, i) => g.fillText(t, 70, 170 + i * 66)); g.fillText("Signature de l'Agent :              Visa du Commissaire :", 50, 790); stamp(g, "SCELLÉ", 1010, 680, 70, -0.2); });
    // Mot du Commissaire
    const carteTex = canvasTex(T, 700, 470, (g, w, hh) => { g.fillStyle = "#fbf8f0"; g.fillRect(0, 0, w, hh); g.fillStyle = "#1f3a6b"; g.font = '38px "Caveat", cursive'; lines(g, "Agent, on m'a remis ce carton ce matin. Je n'ai aucune idée de qui l'a déposé. Je ne connais qu'une personne capable d'en venir à bout… N'ouvrez pas l'enveloppe. Joyeux Noël. — Le Commissaire", 40, 70, 46, w - 80); });
    // Photo floue (pochette calque)
    const photoCv = document.createElement("canvas"); photoCv.width = 400; photoCv.height = 600;
    const pg = photoCv.getContext("2d"); pg.fillStyle = "#fff"; pg.fillRect(0, 0, 400, 600);
    const pgrad = pg.createLinearGradient(0, 0, 0, 560); pgrad.addColorStop(0, "#8aa18a"); pgrad.addColorStop(1, "#4b3b2a"); pg.fillStyle = pgrad; pg.fillRect(20, 20, 360, 540);
    pg.fillStyle = "rgba(40,30,20,.6)"; pg.beginPath(); pg.ellipse(200, 300, 40, 110, 0, 0, 7); pg.fill();
    const photoTex = new T.CanvasTexture(photoCv); photoTex.colorSpace = T.SRGBColorSpace;
    piecePhoto(1).then((src) => { if (!src || disposed) return; const im = new Image(); im.onload = () => {
      const s = document.createElement("canvas"); s.width = 18; s.height = 27; s.getContext("2d").drawImage(im, 0, 0, 18, 27); // flou par réduction
      pg.imageSmoothingEnabled = true; pg.drawImage(s, 20, 20, 360, 540); photoTex.needsUpdate = true; }; im.src = src; });
    // Badge
    const badgeTex = canvasTex(T, 680, 430, (g, w, hh) => { g.fillStyle = "#f4f1ea"; g.fillRect(0, 0, w, hh); g.fillStyle = "#1f3a5f"; g.fillRect(0, 0, w, 80); g.fillStyle = "#fff"; g.font = '40px "Bebas Neue", Impact'; g.fillText("BRIGADE SPÉCIALE · CARTE D'AGENT", 26, 55); g.fillStyle = "#c9c2b4"; g.fillRect(30, 110, 150, 190); g.fillStyle = "#222"; g.font = '30px "Special Elite", monospace'; g.fillText("Nom de code :", 210, 140); g.font = '36px "Special Elite", monospace'; lines(g, PLAYER_NAME || "Agent", 210, 185, 40, 440); g.font = '24px "Special Elite", monospace'; g.fillText("Affectation : Dossier 0803", 210, 280);
      for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) if ((i * 7 + j * 3 + i * j) % 3 === 0 || i < 2 && j < 2 || i < 2 && j > 6 || i > 6 && j < 2) { g.fillStyle = "#111"; g.fillRect(40 + i * 11, 318 + j * 11, 11, 11); }
      g.font = '26px "Bebas Neue", Impact'; g.fillText("PRÉSENTEZ VOTRE BADGE", 160, 370); });
    // Carnet
    const carnetTex = canvasTex(T, 400, 560, (g, w, hh) => { g.fillStyle = "#2d2a26"; g.fillRect(0, 0, w, hh); g.fillStyle = "#e9dfc6"; g.fillRect(70, 150, 260, 110); g.fillStyle = "#222"; g.font = '30px "Special Elite", monospace'; g.textAlign = "center"; g.fillText("CARNET", 200, 198); g.fillText("DE L'AGENT", 200, 238); g.fillStyle = "#8b1d1d"; g.fillRect(300, 0, 18, hh); });
    // Enveloppe scellée
    const envTex = canvasTex(T, 900, 640, (g, w, hh) => { grain(g, w, hh, "#c49a5e", 1100, 0.08); g.strokeStyle = "rgba(60,35,10,.35)"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(w / 2, hh * 0.55); g.lineTo(w, 0); g.stroke(); g.fillStyle = "#1d1d1d"; g.textAlign = "center"; g.font = '46px "Special Elite", monospace'; g.fillText("DOSSIER 0803 — SCELLÉ N°7", w / 2, hh * 0.72); stamp(g, "À N'OUVRIR QUE LE 8 MARS", w / 2, hh * 0.86, 56, -0.02); });

    // Dans le carton, du fond vers le dessus
    const inside = (key, mk, x, y, z, ry) => place(mk, box, x, y, z, ry);
    inside("enveloppe", flat("enveloppe", 2.29, 1.62, 0.04, envTex, KRAFT, (p) => {
      const s = new T.Group(); s.add(cast(new T.Mesh(sealGeo, wax))); s.add(put(new T.Mesh(new T.CircleGeometry(0.17, 24), new T.MeshStandardMaterial({ map: sealTop, roughness: 0.3 })), { rotation: new T.Euler(-Math.PI / 2, 0, 0), position: new T.Vector3(0, 0.027, 0) }));
      s.rotation.x = Math.PI / 2; s.position.set(0, 0.1, 0.07); s.scale.setScalar(0.8); p.add(s); tag(p, 7, 0.9, -0.62);
    }), 0.05, 0.08, 0.1, 0.04);
    // Loupe (objet en relief)
    const loupe = new T.Group(); loupe.userData.key = "loupe"; loupe.userData.size = 1.5;
    const brass = std({ color: "#b8913a", roughness: 0.35, metalness: 0.8 });
    loupe.add(cast(put(new T.Mesh(new T.TorusGeometry(0.34, 0.045, 10, 40), brass), {})));
    loupe.add(put(new T.Mesh(new T.CircleGeometry(0.33, 32), new T.MeshStandardMaterial({ color: "#cfe8ff", transparent: true, opacity: 0.35, roughness: 0.05, metalness: 0.1 })), {}));
    loupe.add(cast(put(new T.Mesh(new T.CylinderGeometry(0.06, 0.07, 0.75, 12), std({ color: "#3b2415" })), { position: new T.Vector3(0, -0.74, 0) })));
    loupe.children.forEach((c) => (c.position.z += 0.05)); objs.loupe = loupe; pickables.push(loupe);
    inside("loupe", loupe, 1.05, 0.15, -0.62, -0.9);
    inside("carnet", flat("carnet", 1.05, 1.45, 0.14, carnetTex, "#e9dfc6", (p) => {
      p.add(cast(put(new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 1.2, 8), std({ color: "#d9a520" })), { position: new T.Vector3(0.72, 0, 0.05) }))); tag(p, 5, -0.25, -0.6);
    }), -1.0, 0.12, 0.25, 0.08);
    inside("badge", flat("badge", 0.86, 0.55, 0.03, badgeTex, "#ffffff", (p) => {
      const cord = new T.Mesh(new T.TorusGeometry(0.42, 0.018, 6, 40, Math.PI * 1.5), std({ color: "#1f3a5f" })); cord.position.set(0, 0.55, 0.02); cord.rotation.z = -Math.PI * 0.25; p.add(cord); tag(p, 4, -0.35, -0.38);
    }), 0.78, 0.2, 0.5, -0.12);
    inside("photo", flat("photo", 1.0, 1.5, 0.02, photoTex, "#ffffff", (p) => {
      p.add(put(new T.Mesh(new T.BoxGeometry(1.12, 1.62, 0.012), new T.MeshStandardMaterial({ color: "#eef2ee", transparent: true, opacity: 0.32, roughness: 0.3 })), { position: new T.Vector3(0, 0, 0.03) })); tag(p, 3, 0.4, -0.7);
    }), 0.05, 0.26, -0.22, 0.18);
    inside("carte", flat("carte", 1.4, 0.94, 0.03, carteTex, "#fbf8f0", (p) => tag(p, 2, 0.55, -0.45)), -0.7, 0.33, -0.55, -0.12);
    inside("fiche", flat("fiche", 2.97, 2.1, 0.012, ficheTex, PAPER, (p) => tag(p, 1, 1.3, -0.92)), 0, 0.4, 0.02, 0.02);
    // Le couvercle et le cachet sont aussi « touchables »
    lidMesh.userData.key = "couvercle"; label.userData.key = "couvercle"; stampM.userData.key = "couvercle"; pickables.push(lidMesh, label, stampM);
    seal.userData.key = "cachet"; twine.userData.key = "cachet"; pickables.push(seal, twine);

    // ----- État -----
    const S = { cut: false, open: false, inspect: null, labels: true };
    // Où chaque objet est posé une fois sorti (autour du carton, sans se chevaucher)
    const SLOTS = { ordre: [-3.7, 0.7, 0.35], carte: [-3.5, -1.5, -0.2], carnet: [-2.7, 3.0, 0.15], fiche: [0.3, 3.3, 0.04], photo: [3.0, 3.0, -0.2], badge: [3.8, 0.9, 0.25], loupe: [3.6, -0.6, -0.7], enveloppe: [0.4, 5.6, -0.05] };

    // ----- Caméra en orbite -----
    const target = new T.Vector3(0, 0.9, 0);
    const orb = { th: 0.35, ph: 0.95, r: 11, auto: true };
    const placeCam = () => { const s = Math.sin(orb.ph); camera.position.set(target.x + orb.r * s * Math.sin(orb.th), target.y + orb.r * Math.cos(orb.ph), target.z + orb.r * s * Math.cos(orb.th)); camera.lookAt(target); };
    const ptrs = new Map(); let downAt = null, moved = 0, pinch0 = 0;
    const el = renderer.domElement; el.style.touchAction = "none";
    const onDown = (e) => { el.setPointerCapture?.(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); downAt = [e.clientX, e.clientY]; moved = 0; orb.auto = false; if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); } };
    const onMove = (e) => {
      if (!ptrs.has(e.pointerId)) { hover(e); return; }
      const prev = ptrs.get(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      moved += Math.abs(e.clientX - prev[0]) + Math.abs(e.clientY - prev[1]);
      if (S.inspect) return;
      if (ptrs.size === 1) { orb.th -= (e.clientX - prev[0]) * 0.008; orb.ph = Math.min(1.45, Math.max(0.2, orb.ph - (e.clientY - prev[1]) * 0.006)); }
      else if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch0) orb.r = Math.min(17, Math.max(3.5, orb.r * pinch0 / d)); pinch0 = d; }
    };
    const onUp = (e) => { ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch0 = 0; if (downAt && moved < 8 && ptrs.size === 0) click(e); downAt = null; };
    const onWheel = (e) => { e.preventDefault(); orb.auto = false; if (!S.inspect) orb.r = Math.min(17, Math.max(3.5, orb.r * (1 + Math.sign(e.deltaY) * 0.08))); };
    el.addEventListener("pointerdown", onDown); el.addEventListener("pointermove", onMove); el.addEventListener("pointerup", onUp); el.addEventListener("pointercancel", onUp); el.addEventListener("wheel", onWheel, { passive: false });

    // ----- Sélection -----
    const ray = new T.Raycaster(), ndc = new T.Vector2();
    const keyAt = (e) => {
      const r = el.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObjects(pickables.filter((p) => p.visible !== false), true)[0];
      let o = hit?.object; while (o && !o.userData.key) o = o.parent;
      return o?.userData.key || null;
    };
    let hovered = null;
    function hover(e) { if (e.pointerType !== "mouse") return; const k = keyAt(e); if (k !== hovered) { hovered = k; el.style.cursor = k ? "pointer" : "grab"; } }
    function click(e) { const k = keyAt(e); if (S.inspect) { if (!k || k === S.inspect) putDown(); return; } if (k) select(k); }

    // ----- Animations -----
    const tweens = [];
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const tween = (o, pos, quat, dur = 650, arc = 0) => new Promise((res) => tweens.push({ o, p0: o.position.clone(), p1: pos, q0: o.quaternion.clone(), q1: quat, t0: performance.now(), dur, arc, res }));
    const world = (o) => { scene.attach(o); };

    function inspectPose(o) {
      const dir = new T.Vector3(); camera.getWorldDirection(dir);
      const fov = (camera.fov * Math.PI) / 180, vis = 2 * Math.tan(fov / 2);
      const s = o.userData.size || 1.5;
      const d = s / (0.62 * vis * Math.min(1, camera.aspect));
      const p = camera.position.clone().add(dir.multiplyScalar(d));
      p.add(new T.Vector3(0, 1, 0).applyQuaternion(camera.quaternion).multiplyScalar(d * vis * 0.17));
      const tmp = new T.Object3D(); tmp.position.copy(p); tmp.up.set(0, 1, 0); tmp.lookAt(camera.position);
      return { pos: p, quat: tmp.quaternion.clone() };
    }
    async function takeOut(key) {
      const o = objs[key]; S.inspect = key; world(o);
      const { pos, quat } = inspectPose(o); sfx.paper(); await tween(o, pos, quat, 700, 0.6);
    }
    async function putDown() {
      const key = S.inspect; if (!key) return; S.inspect = null; showPanel(null);
      const o = objs[key];
      o.userData.state = "out";
      const [x, z, ry] = SLOTS[key];
      sfx.paper(); await tween(o, new T.Vector3(x, key === "loupe" ? 0.12 : 0.03, z), restQuat(ry), 650, 0.4);
      updateHint();
    }
    async function openLid() {
      S.open = true; showPanel(null); sfx.paper(); world(lid);
      const up = lid.position.clone().add(new T.Vector3(0, 1.1, 0));
      await tween(lid, up, lid.quaternion.clone(), 500);
      await tween(lid, new T.Vector3(4.4, 0.38, -3.1), new T.Quaternion().setFromEuler(new T.Euler(0, 0.5, 0)), 750);
      updateHint();
    }
    async function cutString() {
      S.cut = true; showPanel(null); sfx.click();
      const t0 = performance.now();
      await new Promise((res) => { const step = () => { const k = Math.min(1, (performance.now() - t0) / 500); twine.scale.set(1 + k * 0.05, 1 - k, 1 + k * 0.05); seal.position.y = TOP + 0.04 + k * 0.4; seal.scale.setScalar(1 - k); if (k < 1) requestAnimationFrame(step); else res(); }; step(); });
      twine.visible = false; seal.visible = false; updateHint();
    }
    function reset() {
      tweens.length = 0; S.inspect = null; S.cut = false; S.open = false; showPanel(null);
      lid.parent !== box && box.attach(lid); lid.position.copy(lidHome.pos); lid.quaternion.copy(lidHome.quat);
      twine.visible = seal.visible = true; twine.scale.set(1, 1, 1); seal.scale.setScalar(1); seal.position.y = TOP + 0.04;
      for (const o of Object.values(objs)) { const hm = o.userData.home; if (!hm) continue; hm.parent.add(o); o.position.copy(hm.pos); o.quaternion.copy(hm.quat); o.userData.state = "home"; }
      updateHint();
    }

    // ----- Actions -----
    function select(key) {
      orb.auto = false;
      if (key === "cachet") return showPanel(key, S.cut ? null : cutString);
      if (key === "couvercle") {
        if (S.open) return;
        return showPanel(key, S.cut ? openLid : async () => { await cutString(); select("couvercle"); }, S.cut ? null : "Rompre la ficelle d'abord");
      }
      if (INSIDE.includes(key) && !S.open && objs[key].userData.state === "home") { hint.textContent = "C'est dans le carton : il faut d'abord l'ouvrir."; return; }
      takeOut(key).then(() => showPanel(key));
    }
    function showPanel(key, action, actionLabel) {
      if (!key) { panel.hidden = true; return; }
      const it = ITEMS[key];
      const btns = h("div", { class: "row mt" });
      if (objs[key] && S.inspect === key) btns.append(h("button", { class: "btn small ink", onclick: () => putDown() }, "Poser à côté"));
      if (action) btns.append(h("button", { class: "btn small ink", onclick: action }, actionLabel || it.action));
      btns.append(h("button", { class: "btn small", onclick: () => (S.inspect ? putDown() : showPanel(null)) }, "Fermer"));
      panel.replaceChildren(...[
        h("div", { class: "b3d-k" }, it.n ? `SCELLÉ N°${it.n}` : "À L'EXTÉRIEUR"),
        h("h3", { class: "h-type" }, it.name),
        h("div", { class: "small muted" }, it.where),
        h("p", { class: "small" }, it.desc),
        it.text ? h("pre", { class: "b3d-text" }, it.text()) : null,
        btns].filter(Boolean));
      panel.hidden = false; panel.scrollTop = 0;
    }
    function updateHint() {
      const out = INSIDE.filter((k) => objs[k].userData.state === "out").length;
      hint.textContent = objs.ordre.userData.state === "home" ? "① Touche l'enveloppe kraft coincée sous la ficelle : l'ordre de mission."
        : !S.cut ? "② Touche le cachet de cire rouge pour rompre la ficelle."
        : !S.open ? "③ Touche le couvercle pour ouvrir le carton."
        : out < INSIDE.length ? `④ Sors les scellés un par un (${out}/${INSIDE.length}) : n°1 sur le dessus, n°7 tout au fond.`
        : "Tout est sorti ! « Tout remettre » pour recommencer.";
    }
    resetBtn.onclick = () => { reset(); sfx.paper(); };
    labelBtn.onclick = () => { S.labels = !S.labels; labelBtn.textContent = "Étiquettes : " + (S.labels ? "oui" : "non"); labelsBox.hidden = !S.labels; };

    // ----- Étiquettes flottantes (pour reconnaître chaque élément) -----
    const TAGS = [["ordre", () => objs.ordre], ["cachet", () => seal], ["couvercle", () => label], ...INSIDE.map((k) => [k, () => objs[k]])];
    const tagEls = TAGS.map(([k]) => { const it = ITEMS[k]; const b = h("button", { class: "b3d-lab" }, it.n ? h("b", {}, it.n) : null, k === "couvercle" ? "Couvercle · étiquette" : it.name); b.onclick = () => (S.inspect ? null : select(k)); labelsBox.append(b); return b; });
    const chips = legend.querySelector(".b3d-chips");
    TAGS.forEach(([k]) => { const it = ITEMS[k]; chips.append(h("button", { class: "idea-chip", onclick: () => { stage.scrollIntoView({ behavior: "smooth", block: "start" }); if (!S.inspect) select(k); } }, (it.n ? `n°${it.n} · ` : "") + (k === "couvercle" ? "Couvercle · étiquette" : it.name))); });
    const v = new T.Vector3(), camDir = new T.Vector3();
    function placeTags() {
      if (!S.labels) return;
      const W = el.clientWidth, H = el.clientHeight;
      camera.getWorldDirection(camDir);
      TAGS.forEach(([k, get], i) => {
        const o = get(), b = tagEls[i];
        let show = o.visible !== false && S.inspect == null;
        if (INSIDE.includes(k) && objs[k].userData.state === "home") {
          // dans le carton : visible seulement si le carton est ouvert et l'objet au-dessus de la pile
          const above = INSIDE.slice(0, INSIDE.indexOf(k)).some((x) => objs[x].userData.state === "home");
          show = show && S.open && !above;
        }
        o.getWorldPosition(v); v.y += 0.12;
        const toObj = v.clone().sub(camera.position);
        if (toObj.dot(camDir) < 0) show = false;
        v.project(camera);
        b.hidden = !show;
        if (show) b.style.transform = `translate(${((v.x + 1) / 2) * W}px, ${((1 - v.y) / 2) * H}px) translate(-50%, -130%)`;
      });
    }

    // ----- Boucle -----
    const resize = () => { const w = stage.clientWidth, hh = stage.clientHeight; renderer.setSize(w, hh, false); camera.aspect = w / hh; camera.updateProjectionMatrix(); };
    const ro = new ResizeObserver(resize); ro.observe(stage); resize();
    let raf = 0, last = performance.now();
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (orb.auto && !S.inspect) orb.th += dt * 0.12;
      placeCam();
      for (let i = tweens.length - 1; i >= 0; i--) {
        const tw = tweens[i], k = Math.min(1, (now - tw.t0) / tw.dur), e = ease(k);
        tw.o.position.lerpVectors(tw.p0, tw.p1, e); if (tw.arc) tw.o.position.y += Math.sin(Math.PI * e) * tw.arc;
        tw.o.quaternion.slerpQuaternions(tw.q0, tw.q1, e);
        if (k >= 1) { tweens.splice(i, 1); tw.res(); }
      }
      glow.intensity = 13 + Math.sin(now / 400) * 1.5;
      renderer.render(scene, camera);
      placeTags();
    };
    raf = requestAnimationFrame(loop);
    updateHint();
    el.style.cursor = "grab";

    return () => {
      cancelAnimationFrame(raf); ro.disconnect();
      el.removeEventListener("pointerdown", onDown); el.removeEventListener("pointermove", onMove); el.removeEventListener("pointerup", onUp); el.removeEventListener("pointercancel", onUp); el.removeEventListener("wheel", onWheel);
      scene.traverse((o) => { o.geometry?.dispose?.(); [].concat(o.material || []).forEach((m) => { m.map?.dispose?.(); m.dispose?.(); }); });
      renderer.dispose();
    };
  }

  return () => { disposed = true; cleanup(); };
}
