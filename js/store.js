import { db, fs, auth } from "./firebase.js";
import { potOf } from "./config.js";
import { SCHEDULE } from "./schedule.js";

const { doc, getDoc, setDoc, updateDoc, deleteDoc, collection, onSnapshot, addDoc, serverTimestamp, getDocs, deleteField } = fs;

// Détection du rôle : on tente de lire un doc protégé par les règles
export async function detectRole() {
  try { await getDoc(doc(db, "meta", "admin")); return "admin"; } catch {}
  try { await getDoc(doc(db, "meta", "modo")); return "modo"; } catch {}
  try { await getDoc(doc(db, "meta", "player")); return "player"; } catch {}
  return null;
}

// Compte inconnu : devient « modo » s'il donne le bon mot de passe (vérifié par les règles Firestore)
export async function joinModo(code) {
  const u = auth.currentUser;
  if (!u) throw new Error("non connecté");
  await setDoc(doc(db, "modos", u.uid), { code: String(code || "").trim(), email: u.email || "", at: Date.now() });
}

// Collection de progression utilisée par le jeu : "progress" (joueuse) ou "testprogress" (parcours test admin)
let COLL = "progress";
export const setScope = (c) => (COLL = c);

// État live : progression + ajustements (le parcours test n'a pas d'ajustements)
export function watchState(cb, coll = COLL) {
  const test = coll !== "progress";
  const state = { progress: {}, adjustments: [], ready: { p: false, a: test } };
  const emit = () => state.ready.p && state.ready.a && cb(snapshotState(state));
  const u1 = onSnapshot(collection(db, coll), (snap) => {
    state.progress = {};
    snap.forEach((d) => (state.progress[d.id] = d.data()));
    state.ready.p = true; emit();
  }, (e) => console.error(e));
  const u2 = test ? () => {} : onSnapshot(collection(db, "adjustments"), (snap) => {
    state.adjustments = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (a.createdAt?.seconds ?? 0) - (b.createdAt?.seconds ?? 0));
    state.ready.a = true; emit();
  }, (e) => console.error(e));
  return () => { u1(); u2(); };
}

function snapshotState(s) {
  return { progress: s.progress, adjustments: s.adjustments, ...potOf(s.progress, s.adjustments, SCHEDULE.map((c) => c.day)) };
}

// Profil d'agent (grade, médailles, bandes écoutées, tutoriels vus…) : un doc par parcours
const AGENT = { progress: "player", testprogress: "test", modoprogress: "modo" };
export const agentId = (coll = COLL) => AGENT[coll] || "player";
export function watchAgent(cb, coll = COLL) {
  return onSnapshot(doc(db, "agent", agentId(coll)), (s) => cb(s.exists() ? s.data() : {}), (e) => { console.error(e); cb({}); });
}
export const saveAgent = (patch, coll = COLL) => setDoc(doc(db, "agent", agentId(coll)), { ...patch, updatedAt: serverTimestamp() }, { merge: true });

// Télégrammes du QG (coups de pouce)
export function watchBoosts(cb, coll = COLL) {
  const to = agentId(coll);
  return onSnapshot(collection(db, "boosts"), (snap) => {
    cb(snap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((b) => b.to === to)
      .sort((a, b) => (a.createdAt?.seconds ?? 9e9) - (b.createdAt?.seconds ?? 9e9)));
  }, (e) => { console.error(e); cb([]); });
}
export const readBoost = (id) => updateDoc(doc(db, "boosts", id), { read: true, readAt: Date.now() });

// Essai annulé (app tuée par iOS pendant l'épreuve) : une seule fois par affaire
export async function voidAttempt(day, prev) {
  await updateDoc(doc(db, COLL, day), {
    attempts: Math.max(0, (prev?.attempts || 1) - 1), open: false, success: false, gain: 0,
    voids: (prev?.voids || 0) + 1, score: "essai annulé (app fermée)", updatedAt: serverTimestamp(),
  });
}

// Fichiers lourds (audio, photos des pièces) découpés en morceaux < 1 Mo, chargés à la demande
const CHUNK = 900000;
const blobCache = new Map();
export async function loadBlob(key) {
  if (blobCache.has(key)) return blobCache.get(key);
  const p = (async () => {
    const meta = await getDoc(doc(db, "content", key));
    if (!meta.exists()) return null;
    const m = meta.data();
    const parts = await Promise.all(Array.from({ length: m.chunks || 0 }, (_, i) => getDoc(doc(db, "content", `${key}_${i}`)).then((d) => d.data()?.data || "")));
    return parts.join("") || null;
  })();
  blobCache.set(key, p);
  p.catch(() => blobCache.delete(key));
  return p;
}
async function saveBlob(key, dataUrl, info = {}) {
  blobCache.delete(key);
  const old = await getDoc(doc(db, "content", key));
  const oldN = old.exists() ? old.data().chunks || 0 : 0;
  if (!dataUrl) {
    await Promise.all(Array.from({ length: oldN }, (_, i) => deleteDoc(doc(db, "content", `${key}_${i}`))));
    await deleteDoc(doc(db, "content", key));
    return;
  }
  const n = Math.ceil(dataUrl.length / CHUNK);
  for (let i = 0; i < n; i++) await setDoc(doc(db, "content", `${key}_${i}`), { data: dataUrl.slice(i * CHUNK, (i + 1) * CHUNK) });
  for (let i = n; i < oldN; i++) await deleteDoc(doc(db, "content", `${key}_${i}`));
  await setDoc(doc(db, "content", key), { chunks: n, size: dataUrl.length, updatedAt: serverTimestamp() });
}

// Démarre un nouvel essai (compté immédiatement)
export async function beginAttempt(day, prev) {
  const ref = doc(db, COLL, day);
  const attempts = (prev?.attempts || 0) + 1;
  const data = { attempts, open: true, success: false, gain: 0, late: false, score: prev?.score || "", updatedAt: serverTimestamp() };
  if (!prev) await setDoc(ref, data);
  else await updateDoc(ref, data);
  return attempts;
}

// Clôture l'essai en cours
export async function endAttempt(day, { success, gain, late, score }) {
  await updateDoc(doc(db, COLL, day), {
    open: false, success: !!success, gain: success ? gain : 0, late: !!late,
    score: String(score ?? "").slice(0, 180), updatedAt: serverTimestamp(),
  });
}

// ---------- Contenu perso ----------
export async function loadContent() {
  const snap = await getDoc(doc(db, "content", "perso"));
  const data = snap.exists() ? snap.data() : {};
  const photos = await Promise.all([0, 1, 2].map(async (i) => {
    try { const p = await getDoc(doc(db, "content", "photo" + i)); return p.exists() ? p.data().data : null; } catch { return null; }
  }));
  let tuning = {};
  try { const t = await getDoc(doc(db, "content", "tuning")); if (t.exists()) tuning = t.data().days || {}; } catch {}
  // Index des médias du dossier 0803 : { audios: { bande1: { transcript, dur, at } }, pieces: { 1: { at } } }
  let media = {};
  try { const t = await getDoc(doc(db, "content", "media")); if (t.exists()) media = t.data(); } catch {}
  return { data, photos, tuning, media };
}

// ---------- Admin ----------
export const admin = {
  getModoCode: async () => (await getDoc(doc(db, "meta", "access"))).data()?.modoCode || "",
  setModoCode: (code) => setDoc(doc(db, "meta", "access"), { modoCode: code }, { merge: true }),
  listModos: async () => (await getDocs(collection(db, "modos"))).docs.map((d) => ({ uid: d.id, email: d.data().email, at: d.data().at })),
  removeModo: (uid) => deleteDoc(doc(db, "modos", uid)),
  reset: (day) => deleteDoc(doc(db, "progress", day)),
  set: (day, data) => setDoc(doc(db, "progress", day), { ...data, updatedAt: serverTimestamp() }, { merge: true }),
  addAdjustment: (amount, label) => addDoc(collection(db, "adjustments"), { amount, label, createdAt: serverTimestamp() }),
  removeAdjustment: (id) => deleteDoc(doc(db, "adjustments", id)),
  resetTest: (day) => deleteDoc(doc(db, "testprogress", day)),
  async resetModo() { const all = await getDocs(collection(db, "modoprogress")); await Promise.all([...all.docs.map((d) => deleteDoc(d.ref)), deleteDoc(doc(db, "agent", "modo"))]); },
  async resetAllTest() { const all = await getDocs(collection(db, "testprogress")); await Promise.all([...all.docs.map((d) => deleteDoc(d.ref)), deleteDoc(doc(db, "agent", "test"))]); },
  saveTuning: (days) => setDoc(doc(db, "content", "tuning"), { days, updatedAt: serverTimestamp() }),
  saveContent: (data) => setDoc(doc(db, "content", "perso"), { ...data, updatedAt: serverTimestamp() }),
  // Médias du dossier 0803 (kind : "audio" | "piece")
  async saveMedia(kind, id, dataUrl, info = {}) {
    await saveBlob(`${kind}_${id}`, dataUrl);
    const field = kind === "audio" ? "audios" : "pieces";
    await setDoc(doc(db, "content", "media"), { [field]: { [id]: dataUrl ? { ...info, at: Date.now() } : deleteField() } }, { merge: true });
  },
  saveMediaInfo: (kind, id, info) => setDoc(doc(db, "content", "media"), { [kind === "audio" ? "audios" : "pieces"]: { [id]: info } }, { merge: true }),
  addBoost: (b) => addDoc(collection(db, "boosts"), { ...b, read: false, createdAt: serverTimestamp() }),
  removeBoost: (id) => deleteDoc(doc(db, "boosts", id)),
  watchBoostsAll: (cb) => onSnapshot(collection(db, "boosts"), (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (a.createdAt?.seconds ?? 9e9) - (b.createdAt?.seconds ?? 9e9))), (e) => { console.error(e); cb([]); }),
  watchAgentOf: (id, cb) => onSnapshot(doc(db, "agent", id), (s) => cb(s.exists() ? s.data() : {})),
  resetAgent: (id) => deleteDoc(doc(db, "agent", id)),
  savePhoto: (i, dataUrl) => (dataUrl ? setDoc(doc(db, "content", "photo" + i), { data: dataUrl }) : deleteDoc(doc(db, "content", "photo" + i))),
  async exportAll() {
    const out = { progress: {}, adjustments: [] };
    (await getDocs(collection(db, "progress"))).forEach((d) => (out.progress[d.id] = d.data()));
    (await getDocs(collection(db, "adjustments"))).forEach((d) => out.adjustments.push({ id: d.id, ...d.data() }));
    return out;
  },
};

export { login, logout, onUser } from "./firebase.js";
