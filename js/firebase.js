import { FIREBASE_CONFIG, FIREBASE_SDK } from "./config.js";

const { initializeApp } = await import(`${FIREBASE_SDK}/firebase-app.js`);
const authMod = await import(`${FIREBASE_SDK}/firebase-auth.js`);
const fs = await import(`${FIREBASE_SDK}/firebase-firestore.js`);

export const app = initializeApp(FIREBASE_CONFIG);
export const auth = authMod.getAuth(app);

let db;
try {
  db = fs.initializeFirestore(app, {
    localCache: fs.persistentLocalCache({ tabManager: fs.persistentSingleTabManager() }),
  });
} catch {
  db = fs.getFirestore(app);
}
export { db, fs };

const provider = new authMod.GoogleAuthProvider();
provider.setCustomParameters({ prompt: "select_account" });

const isStandalone = () => window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

export async function login() {
  if (isStandalone()) return authMod.signInWithRedirect(auth, provider);
  try {
    return await authMod.signInWithPopup(auth, provider);
  } catch (e) {
    if (["auth/popup-blocked", "auth/operation-not-supported-in-this-environment", "auth/cancelled-popup-request"].includes(e.code)) {
      return authMod.signInWithRedirect(auth, provider);
    }
    throw e;
  }
}

export function logout() {
  return authMod.signOut(auth);
}

export function onUser(cb) {
  authMod.getRedirectResult(auth).catch((e) => console.warn("redirect", e));
  return authMod.onAuthStateChanged(auth, cb);
}
