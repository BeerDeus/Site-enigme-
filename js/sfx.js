// Sons synthétisés (WebAudio) — aucun fichier audio
let ctx;
let enabled = localStorage.getItem("sound") !== "off";
let gesture = false;
["pointerdown", "keydown"].forEach((ev) => document.addEventListener(ev, () => { gesture = true; ac(); }, { once: true, capture: true }));

function ac() {
  if (!gesture) throw new Error("no gesture");
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

document.addEventListener("visibilitychange", () => { if (document.hidden) hushTyping(); });

export const sound = {
  get on() { return enabled; },
  toggle() { enabled = !enabled; localStorage.setItem("sound", enabled ? "on" : "off"); if (enabled) sfx.click(); return enabled; },
  unlock() { try { ac(); } catch {} },
};

function tone(freq, dur = 0.1, { type = "sine", vol = 0.15, at = 0, slide = 0, attack = 0.005 } = {}) {
  if (!enabled) return;
  try {
    const c = ac(); const t = c.currentTime + at;
    const o = c.createOscillator(); const g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
  } catch {}
}

// Bus dédié aux frappes de machine à écrire : coupable d'un coup (changement d'écran, app en arrière-plan)
let typeBus = null;
const typeSrcs = new Set();
function getTypeBus(c) {
  if (!typeBus) { typeBus = c.createGain(); typeBus.connect(c.destination); }
  return typeBus;
}
function hushTyping() {
  typeSrcs.forEach((s) => { try { s.stop(); } catch {} });
  typeSrcs.clear();
  if (typeBus) { try { typeBus.gain.value = 0; typeBus.disconnect(); } catch {} typeBus = null; }
}

function noise(dur = 0.08, { vol = 0.2, at = 0, hp = 800, lp = 6000, typing = false } = {}) {
  if (!enabled) return;
  try {
    const c = ac();
    if (typing) {
      // Contexte pas encore actif ou en retard (mobile) : ne rien empiler, sinon ça rejoue plus tard
      if (c.state !== "running" || typeSrcs.size >= 3) return;
    }
    const t = c.currentTime + at;
    const buf = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2.5);
    const s = c.createBufferSource(); s.buffer = buf;
    const f1 = c.createBiquadFilter(); f1.type = "highpass"; f1.frequency.value = hp;
    const f2 = c.createBiquadFilter(); f2.type = "lowpass"; f2.frequency.value = lp;
    const g = c.createGain(); g.gain.value = vol;
    s.connect(f1).connect(f2).connect(g).connect(typing ? getTypeBus(c) : c.destination); s.start(t);
    if (typing) { typeSrcs.add(s); s.onended = () => typeSrcs.delete(s); }
  } catch {}
}

export const sfx = {
  click: () => { noise(0.03, { vol: 0.25, hp: 2000 }); },
  type: () => { noise(0.025, { vol: 0.12 + Math.random() * 0.08, hp: 1500 + Math.random() * 1500, typing: true }); },
  hushTyping,
  stamp: () => { noise(0.18, { vol: 0.6, hp: 60, lp: 900 }); tone(70, 0.2, { type: "sine", vol: 0.35, slide: -30 }); },
  paper: () => { noise(0.25, { vol: 0.12, hp: 2500, lp: 9000 }); },
  coin: (at = 0) => { tone(1568, 0.08, { type: "square", vol: 0.05, at }); tone(2093, 0.35, { type: "square", vol: 0.05, at: at + 0.07 }); },
  clink: (v = 1) => { const f = 2400 + Math.random() * 1800; tone(f, 0.06, { type: "triangle", vol: 0.035 * v }); tone(f * 1.48, 0.1, { type: "sine", vol: 0.025 * v, at: 0.012 }); },
  good: () => { tone(660, 0.08, { type: "triangle", vol: 0.15 }); tone(990, 0.14, { type: "triangle", vol: 0.15, at: 0.07 }); },
  bad: () => { tone(180, 0.25, { type: "sawtooth", vol: 0.08, slide: -60 }); },
  tick: () => { tone(1200, 0.03, { type: "square", vol: 0.04 }); },
  win: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.28, { type: "triangle", vol: 0.14, at: i * 0.11 })); },
  lose: () => { [392, 330, 262].forEach((f, i) => tone(f, 0.35, { type: "sawtooth", vol: 0.06, at: i * 0.16 })); },
  note: (i) => { const f = [262, 330, 392, 494, 587, 698][i % 6]; tone(f, 0.3, { type: "triangle", vol: 0.18 }); },
  bang: () => { noise(0.3, { vol: 0.6, hp: 100, lp: 3000 }); },
  unlock: () => { noise(0.05, { vol: 0.3, hp: 1200 }); tone(880, 0.1, { type: "square", vol: 0.05, at: 0.05 }); },
};
