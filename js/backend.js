// Façade : rempli au démarrage par le vrai backend Firebase (store.js) ou par le mode démo local
export const backend = {
  beginAttempt: null,
  endAttempt: null,
  admin: null,
  login: null,
  logout: null,
};
