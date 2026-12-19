// Mode démo local (http://localhost:xxxx/?demo ou ?demo=admin) : aucune donnée Firebase
import { potOf } from "./config.js";
import { SCHEDULE } from "./schedule.js";

const KEY = "demo:data";
const EMPTY = () => ({ progress: {}, adjustments: [], testprogress: {}, modoprogress: {}, agent: {}, boosts: [] });
const load = () => { try { return { ...EMPTY(), ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return EMPTY(); } };
let data = load();
let COLL = "progress";
const subs = new Set();
const snap = (coll) => {
  const prog = data[coll];
  const adjs = coll === "progress" ? data.adjustments : [];
  return { progress: structuredClone(prog), adjustments: adjs.slice(), ...potOf(prog, adjs, SCHEDULE.map((c) => c.day)) };
};
const AG = { progress: "player", testprogress: "test", modoprogress: "modo" };
const agentSubs = new Set(), boostSubs = new Set();
const merge = (a, b) => { for (const [k, v] of Object.entries(b)) { if (v && typeof v === "object" && !Array.isArray(v)) a[k] = merge(a[k] && typeof a[k] === "object" ? a[k] : {}, v); else if (v === undefined) delete a[k]; else a[k] = v; } return a; };
const emit = () => {
  localStorage.setItem(KEY, JSON.stringify(data));
  subs.forEach(([cb, coll]) => cb(snap(coll)));
  agentSubs.forEach(([cb, id]) => cb(structuredClone(data.agent[id] || {})));
  boostSubs.forEach(([cb, id]) => cb(id === "__all" ? data.boosts.slice() : data.boosts.filter((b) => b.to === id).map((b) => ({ ...b }))));
};
const media = () => JSON.parse(localStorage.getItem("demo:media") || "{}");
const DQ = new URLSearchParams(location.search).get("demo");
let role = DQ === "admin" ? "admin" : DQ === "modo" ? "modo" : DQ === "inconnu" ? (sessionStorage.getItem("demo:joined") ? "modo" : null) : "player"; // ?demo=inconnu : compte non habilité
let authCb = null;
let logged = sessionStorage.getItem("demo:logged") === "1";

export const backend = {
  detectRole: async () => role,
  setScope: (c) => (COLL = c),
  watchState(cb, coll = COLL) { const e = [cb, coll]; subs.add(e); setTimeout(() => cb(snap(coll))); return () => subs.delete(e); },
  async beginAttempt(day, prev) {
    const p = data[COLL][day] || { attempts: 0 };
    data[COLL][day] = { ...p, attempts: (p.attempts || 0) + 1, open: true, success: false, gain: 0 };
    emit();
    return data[COLL][day].attempts;
  },
  watchAgent(cb, coll = COLL) { const e = [cb, AG[coll]]; agentSubs.add(e); setTimeout(() => cb(structuredClone(data.agent[AG[coll]] || {}))); return () => agentSubs.delete(e); },
  async saveAgent(patch, coll = COLL) { const id = AG[coll]; data.agent[id] = merge(data.agent[id] || {}, structuredClone(patch)); emit(); },
  watchBoosts(cb, coll = COLL) { const e = [cb, AG[coll]]; boostSubs.add(e); setTimeout(() => cb(data.boosts.filter((b) => b.to === AG[coll]))); return () => boostSubs.delete(e); },
  async readBoost(id) { const b = data.boosts.find((x) => x.id === id); if (b) { b.read = true; b.readAt = Date.now(); } emit(); },
  async voidAttempt(day, prev) { Object.assign(data[COLL][day], { attempts: Math.max(0, (prev?.attempts || 1) - 1), open: false, success: false, gain: 0, voids: (prev?.voids || 0) + 1, score: "essai annulé (app fermée)" }); emit(); },
  async loadBlob(key) { return localStorage.getItem("demo:blob:" + key); },
  async endAttempt(day, r) {
    Object.assign(data[COLL][day], { open: false, success: !!r.success, gain: r.success ? r.gain : 0, late: !!r.late, score: r.score });
    emit();
  },
  admin: {
    getModoCode: async () => localStorage.getItem("demo:modoCode") || "modo",
    setModoCode: async (c) => localStorage.setItem("demo:modoCode", c),
    listModos: async () => [],
    removeModo: async () => {},
    reset: async (day) => { delete data.progress[day]; emit(); },
    set: async (day, v) => { data.progress[day] = { ...(data.progress[day] || {}), ...v }; emit(); },
    addAdjustment: async (amount, label) => { data.adjustments.push({ id: String(Date.now()), amount, label }); emit(); },
    resetTest: async (day) => { delete data.testprogress[day]; emit(); },
    resetAllTest: async () => { data.testprogress = {}; delete data.agent.test; emit(); },
    resetModo: async () => { data.modoprogress = {}; delete data.agent.modo; emit(); },
    async saveMedia(kind, id, dataUrl, info = {}) {
      const m = media(); const f = kind === "audio" ? "audios" : "pieces"; m[f] ||= {};
      if (dataUrl) { try { localStorage.setItem(`demo:blob:${kind}_${id}`, dataUrl); } catch { throw new Error("trop gros pour le mode démo"); } m[f][id] = { ...info, at: Date.now() }; }
      else { localStorage.removeItem(`demo:blob:${kind}_${id}`); delete m[f][id]; }
      localStorage.setItem("demo:media", JSON.stringify(m));
    },
    async saveMediaInfo(kind, id, info) { const m = media(); const f = kind === "audio" ? "audios" : "pieces"; m[f] ||= {}; m[f][id] = { ...(m[f][id] || {}), ...info }; localStorage.setItem("demo:media", JSON.stringify(m)); },
    async addBoost(b) { data.boosts.push({ ...b, id: String(Date.now()), read: false, createdAt: { seconds: Date.now() / 1000 } }); emit(); },
    watchBoostsAll(cb) { const e = [(bs) => cb(data.boosts.slice()), "__all"]; boostSubs.add(e); setTimeout(() => cb(data.boosts.slice())); return () => boostSubs.delete(e); },
    async removeBoost(id) { data.boosts = data.boosts.filter((b) => b.id !== id); emit(); },
    watchAgentOf(id, cb) { const e = [cb, id]; agentSubs.add(e); setTimeout(() => cb(structuredClone(data.agent[id] || {}))); return () => agentSubs.delete(e); },
    async resetAgent(id) { delete data.agent[id]; emit(); },
    removeAdjustment: async (id) => { data.adjustments = data.adjustments.filter((a) => a.id !== id); emit(); },
    exportAll: async () => data,
    saveTuning: async (d) => localStorage.setItem("demo:tuning", JSON.stringify(d)),
    saveContent: async (c) => localStorage.setItem("demo:content", JSON.stringify(c)),
    savePhoto: async (i, d) => { const ph = JSON.parse(localStorage.getItem("demo:photos") || "[]"); ph[i] = d; localStorage.setItem("demo:photos", JSON.stringify(ph)); },
  },
  loadContent: async () => ({ data: JSON.parse(localStorage.getItem("demo:content") || "{}"), photos: JSON.parse(localStorage.getItem("demo:photos") || "[]"), tuning: JSON.parse(localStorage.getItem("demo:tuning") || "{}"), media: media() }),
  async joinModo(code) {
    const want = localStorage.getItem("demo:modoCode") || "modo";
    if (String(code).trim().toLowerCase() !== want.toLowerCase()) throw Object.assign(new Error("refusé"), { code: "permission-denied" });
    role = "modo"; sessionStorage.setItem("demo:joined", "1");
  },
  login: async () => { logged = true; sessionStorage.setItem("demo:logged", "1"); authCb?.({ uid: "demo", email: "demo@local" }); },
  logout: async () => { logged = false; sessionStorage.removeItem("demo:logged"); authCb?.(null); },
};

export function start(cb) {
  authCb = cb;
  cb(logged ? { uid: "demo", email: "demo@local" } : null);
}
