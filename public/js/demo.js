// Mode démo local (http://localhost:xxxx/?demo ou ?demo=admin) : aucune donnée Firebase
import { potOf } from "./config.js";
import { SCHEDULE } from "./schedule.js";

const KEY = "demo:data";
const load = () => { try { return { progress: {}, adjustments: [], testprogress: {}, modoprogress: {}, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return { progress: {}, adjustments: [], testprogress: {}, modoprogress: {} }; } };
let data = load();
let COLL = "progress";
const subs = new Set();
const snap = (coll) => {
  const prog = data[coll];
  const adjs = coll === "progress" ? data.adjustments : [];
  return { progress: structuredClone(prog), adjustments: adjs.slice(), ...potOf(prog, adjs, SCHEDULE.map((c) => c.day)) };
};
const emit = () => {
  localStorage.setItem(KEY, JSON.stringify(data));
  subs.forEach(([cb, coll]) => cb(snap(coll)));
};
const role = ({ admin: "admin", modo: "modo" })[new URLSearchParams(location.search).get("demo")] || "player";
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
  async endAttempt(day, r) {
    Object.assign(data[COLL][day], { open: false, success: !!r.success, gain: r.success ? r.gain : 0, late: !!r.late, score: r.score });
    emit();
  },
  admin: {
    reset: async (day) => { delete data.progress[day]; emit(); },
    set: async (day, v) => { data.progress[day] = { ...(data.progress[day] || {}), ...v }; emit(); },
    addAdjustment: async (amount, label) => { data.adjustments.push({ id: String(Date.now()), amount, label }); emit(); },
    resetTest: async (day) => { delete data.testprogress[day]; emit(); },
    resetAllTest: async () => { data.testprogress = {}; emit(); },
    resetModo: async () => { data.modoprogress = {}; emit(); },
    removeAdjustment: async (id) => { data.adjustments = data.adjustments.filter((a) => a.id !== id); emit(); },
    exportAll: async () => data,
    saveTuning: async (d) => localStorage.setItem("demo:tuning", JSON.stringify(d)),
    saveContent: async (c) => localStorage.setItem("demo:content", JSON.stringify(c)),
    savePhoto: async (i, d) => { const ph = JSON.parse(localStorage.getItem("demo:photos") || "[]"); ph[i] = d; localStorage.setItem("demo:photos", JSON.stringify(ph)); },
  },
  loadContent: async () => ({ data: JSON.parse(localStorage.getItem("demo:content") || "{}"), photos: JSON.parse(localStorage.getItem("demo:photos") || "[]"), tuning: JSON.parse(localStorage.getItem("demo:tuning") || "{}") }),
  login: async () => { logged = true; sessionStorage.setItem("demo:logged", "1"); authCb?.({ uid: "demo", email: "demo@local" }); },
  logout: async () => { logged = false; sessionStorage.removeItem("demo:logged"); authCb?.(null); },
};

export function start(cb) {
  authCb = cb;
  cb(logged ? { uid: "demo", email: "demo@local" } : null);
}
