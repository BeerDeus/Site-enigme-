import { SCHEDULE, byDay, MAX_TOTAL } from "./schedule.js";
import { computeGain, BASE_POT, MAX_PAID_ATTEMPTS, BONUS_ALL } from "./config.js";
import { today } from "./util.js";

// Contexte partagé de l'application
export const ctx = { role: null, user: null, state: null, playing: false };

export const isAdmin = () => ctx.role === "admin";
// Compte « modo » : interface joueuse, parcours à part, peut changer la date affichée
export const isModo = () => ctx.role === "modo";

export function caseInfo(c, state = ctx.state, now = today()) {
  const prog = state?.progress?.[c.day] || null;
  const attempts = prog?.attempts || 0;
  const won = !!prog?.success;
  const locked = c.day > now;
  const late = c.day < now;
  const nextAttempt = attempts + 1;
  const nextGain = computeGain(c.level, nextAttempt, late);
  let status = "new";
  if (locked) status = "locked";
  else if (won) status = "won";
  else if (attempts > 0) status = "tried";
  return { c, prog, attempts, won, locked, late, nextAttempt, nextGain, status, open: !!prog?.open, paidLeft: Math.max(0, MAX_PAID_ATTEMPTS - attempts) };
}

export function todayCase(now = today()) {
  return byDay[now] || null;
}

export function stats(state = ctx.state) {
  const now = today();
  const all = SCHEDULE.map((c) => caseInfo(c, state, now));
  return {
    solved: all.filter((x) => x.won).length,
    available: all.filter((x) => !x.locked).length,
    pending: all.filter((x) => !x.locked && !x.won && x.late),
    total: SCHEDULE.length,
    maxPot: BASE_POT + MAX_TOTAL + BONUS_ALL,
    maxStars: MAX_TOTAL + BONUS_ALL,
  };
}

export { SCHEDULE, byDay };
