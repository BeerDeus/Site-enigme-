import { db, fs } from "./firebase.js";
import { potOf } from "./config.js";
import { SCHEDULE } from "./schedule.js";

const { doc, getDoc, setDoc, updateDoc, deleteDoc, collection, onSnapshot, addDoc, serverTimestamp, getDocs } = fs;

// Détection du rôle : on tente de lire un doc protégé par les règles
export async function detectRole() {
  try { await getDoc(doc(db, "meta", "admin")); return "admin"; } catch {}
  try { await getDoc(doc(db, "meta", "modo")); return "modo"; } catch {}
  try { await getDoc(doc(db, "meta", "player")); return "player"; } catch {}
  return null;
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
  return { data, photos, tuning };
}

// ---------- Admin ----------
export const admin = {
  reset: (day) => deleteDoc(doc(db, "progress", day)),
  set: (day, data) => setDoc(doc(db, "progress", day), { ...data, updatedAt: serverTimestamp() }, { merge: true }),
  addAdjustment: (amount, label) => addDoc(collection(db, "adjustments"), { amount, label, createdAt: serverTimestamp() }),
  removeAdjustment: (id) => deleteDoc(doc(db, "adjustments", id)),
  resetTest: (day) => deleteDoc(doc(db, "testprogress", day)),
  async resetModo() { const all = await getDocs(collection(db, "modoprogress")); await Promise.all(all.docs.map((d) => deleteDoc(d.ref))); },
  async resetAllTest() { const all = await getDocs(collection(db, "testprogress")); await Promise.all(all.docs.map((d) => deleteDoc(d.ref))); },
  saveTuning: (days) => setDoc(doc(db, "content", "tuning"), { days, updatedAt: serverTimestamp() }),
  saveContent: (data) => setDoc(doc(db, "content", "perso"), { ...data, updatedAt: serverTimestamp() }),
  savePhoto: (i, dataUrl) => (dataUrl ? setDoc(doc(db, "content", "photo" + i), { data: dataUrl }) : deleteDoc(doc(db, "content", "photo" + i))),
  async exportAll() {
    const out = { progress: {}, adjustments: [] };
    (await getDocs(collection(db, "progress"))).forEach((d) => (out.progress[d.id] = d.data()));
    (await getDocs(collection(db, "adjustments"))).forEach((d) => out.adjustments.push({ id: d.id, ...d.data() }));
    return out;
  },
};

export { login, logout, onUser } from "./firebase.js";
