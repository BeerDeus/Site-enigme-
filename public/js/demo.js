// Mode démo local (http://localhost:xxxx/?demo ou ?demo=admin) : aucune donnée Firebase
import { BASE_POT } from "./config.js";

const KEY = "demo:data";
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || { progress: {}, adjustments: [] }; } catch { return { progress: {}, adjustments: [] }; } };
let data = load();
const subs = new Set();
const emit = () => {
  localStorage.setItem(KEY, JSON.stringify(data));
  const gains = Object.values(data.progress).reduce((t, p) => t + (p.gain || 0), 0);
  const adj = data.adjustments.reduce((t, a) => t + a.amount, 0);
  const s = { progress: structuredClone(data.progress), adjustments: data.adjustments.slice(), gains, adj, pot: Math.round((BASE_POT + gains + adj) * 100) / 100 };
  subs.forEach((cb) => cb(s));
};
const role = new URLSearchParams(location.search).get("demo") === "admin" ? "admin" : "player";
let authCb = null;
let logged = sessionStorage.getItem("demo:logged") === "1";

export const backend = {
  detectRole: async () => role,
  watchState(cb) { subs.add(cb); setTimeout(emit); return () => subs.delete(cb); },
  async beginAttempt(day, prev) {
    const p = data.progress[day] || { attempts: 0 };
    data.progress[day] = { ...p, attempts: (p.attempts || 0) + 1, open: true, success: false, gain: 0 };
    emit();
    return data.progress[day].attempts;
  },
  async endAttempt(day, r) {
    Object.assign(data.progress[day], { open: false, success: !!r.success, gain: r.success ? r.gain : 0, late: !!r.late, score: r.score });
    emit();
  },
  admin: {
    reset: async (day) => { delete data.progress[day]; emit(); },
    set: async (day, v) => { data.progress[day] = { ...(data.progress[day] || {}), ...v }; emit(); },
    addAdjustment: async (amount, label) => { data.adjustments.push({ id: String(Date.now()), amount, label }); emit(); },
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
