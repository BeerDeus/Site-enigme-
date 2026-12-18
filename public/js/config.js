// Configuration globale de l'Opération 8 Mars
export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyC6traICqXm_XRQM-UAylZtmYk7DN1m61s",
  // Sur le domaine de prod, on sert nous-mêmes /__/auth (indispensable pour iOS / PWA)
  authDomain: /^(localhost|127\.0\.0\.1)$/.test(location.hostname) || location.hostname.endsWith("firebaseapp.com")
    ? "annivgrinder.firebaseapp.com"
    : location.host,
  projectId: "annivgrinder",
  storageBucket: "annivgrinder.firebasestorage.app",
  messagingSenderId: "712197829792",
  appId: "1:712197829792:web:5b7d33d1a93aa7ac4805c5",
};

export const FIREBASE_SDK = "https://www.gstatic.com/firebasejs/13.5.1";

export const START_DAY = "2026-12-25";
export const FINAL_DAY = "2027-03-01";   // dernière affaire (la finale)
export const OPENING_DAY = "2027-03-08"; // anniversaire : ouverture du coffre
export const TIMEZONE = "Europe/Paris";

// Mise de départ : cachée à la joueuse, révélée seulement sur le bulletin de paie du 8 mars
export const BASE_POT = 100;
// Bonus si TOUTES les affaires sont réussies (peu importe quand / en combien d'essais)
export const BONUS_ALL = 50;

// Gains par niveau de difficulté (en étoiles de mérite ; 1 ★ = 1 € à la cérémonie)
export const REWARDS = { 1: 2, 2: 3, 3: 5, 4: 6, 5: 15 };
export const LEVEL_NAMES = { 1: "Simple", 2: "Délicate", 3: "Corsée", 4: "Redoutable", 5: "Affaire finale" };

// Multiplicateur selon le n° d'essai (1-indexé). Au-delà : rejouable, 0 ★.
export const ATTEMPT_MULT = [1, 1, 1, 0.8, 0.5];
export const MAX_PAID_ATTEMPTS = ATTEMPT_MULT.length;
// Épreuve jouée après son jour
export const LATE_MULT = 0.5;

export function attemptMult(n) {
  return ATTEMPT_MULT[n - 1] ?? 0;
}

export function computeGain(level, attempt, late) {
  const g = REWARDS[level] * attemptMult(attempt) * (late ? LATE_MULT : 1);
  return Math.round(g * 100) / 100;
}

// Cagnotte : base + gains + ajustements + bonus « dossier parfait »
export function potOf(progress, adjustments, days) {
  const gains = Object.values(progress).reduce((t, p) => t + (p.gain || 0), 0);
  const adj = adjustments.reduce((t, a) => t + (a.amount || 0), 0);
  const solved = days.filter((d) => progress[d]?.success).length;
  const bonus = solved === days.length ? BONUS_ALL : 0;
  return { gains, adj, bonus, solved, pot: Math.round((BASE_POT + gains + adj + bonus) * 100) / 100 };
}

// Étoiles de mérite affichées à la joueuse = cagnotte sans la mise de départ
export function meritOf(pot) {
  return Math.round((pot - BASE_POT) * 100) / 100;
}
