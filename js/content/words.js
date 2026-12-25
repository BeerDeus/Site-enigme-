// Mots par défaut (thème enquête / amour), complétés par MOTS_PERSO
const VALID = {
  5: ["INDIC", "ALIBI", "INDEX", "PISTE", "TRACE", "OMBRE", "PIEGE", "CRIME", "TEMPS", "CLEFS", "AMOUR", "COEUR", "FLEUR", "ROSES", "BIJOU", "PERLE", "SUCRE", "REVES", "CODES", "LOUPE", "AGENT", "ARMES", "GARDE", "PORTE", "SALON", "VOLER", "BAGUE", "PLUIE", "NUAGE", "PLAGE", "MAGIE", "CHATS", "VOILE", "ORAGE", "PLUME"],
  6: ["ALIBIS", "ENIGME", "INDICE", "PREUVE", "ESPION", "MASQUE", "COFFRE", "TEMOIN", "FILEUR", "SECRET", "BAISER", "BOUGIE", "CADEAU", "VOYAGE", "CALINS", "ETOILE", "POLICE", "VERROU", "BUREAU", "TIROIR", "SIGNAL", "CAMERA", "MOBILE", "LETTRE", "BALADE", "SOLEIL", "GATEAU", "BONBON"],
  7: ["SUSPECT", "DOSSIER", "ENQUETE", "MYSTERE", "SOURIRE", "BRIGADE", "INDICES", "CHIFFRE", "TEMOINS", "SERRURE", "CADENAS", "PASSION", "BONHEUR", "VOYAGES", "CARNETS", "COMPLOT", "ECHARPE", "FENETRE", "PARFUMS", "LUMIERE", "HORLOGE"],
  8: ["COUPABLE", "FILATURE", "SOUVENIR", "PROMESSE", "MENSONGE", "SURPRISE", "CHOCOLAT", "LANTERNE", "COMPLICE", "MOUCHARD", "BOUQUETS", "MYSTERES", "INSPECTE", "DOUCEURS"],
};

export function wordsOfLength(n, extra = []) {
  const base = (VALID[n] || []).filter((w) => w.length === n && !/[^A-Z]/.test(w));
  const ext = extra.map((w) => String(w).toUpperCase().normalize("NFD").replace(/[^A-Z]/g, "")).filter((w) => w.length === n);
  // Les mots perso sont doublés pour sortir plus souvent
  return [...ext, ...ext, ...base];
}

export function allWords(extra = []) {
  return [5, 6, 7, 8].flatMap((n) => wordsOfLength(n, extra));
}
