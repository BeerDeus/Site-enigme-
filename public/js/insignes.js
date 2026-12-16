// STUB provisoire (remplacé par les vrais SVG)
export const GRADES = [
  { id: "stagiaire", name: "Stagiaire", min: 0 }, { id: "gardienne", name: "Gardienne de la paix", min: 3 },
  { id: "brigadiere", name: "Brigadière", min: 8 }, { id: "brigcheffe", name: "Brigadière-cheffe", min: 15 },
  { id: "lieutenante", name: "Lieutenante", min: 24 }, { id: "capitaine", name: "Capitaine", min: 34 },
  { id: "commandante", name: "Commandante", min: 45 }, { id: "commissaire", name: "Commissaire", min: 56 },
  { id: "divisionnaire", name: "Commissaire divisionnaire", min: 67 },
];
export const MEDALS = ["premiere", "premier_coup", "infaillible", "ponctuelle", "assidue", "tireuse", "elephant", "sang_froid", "tenace", "rattrapage", "noctambule", "leve_tot", "specialiste", "polyvalente", "reveillon", "coeur", "archiviste", "tresoriere", "parfait", "pickpocket"]
  .map((id) => ({ id, name: id, desc: id, secret: ["sang_froid", "noctambule", "pickpocket"].includes(id) }));
export const INSIGNES_CSS = "";
export function gradeBadge(level, { size = 120 } = {}) { return `<svg class="insigne" width="${size}" height="${size}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="#c9a24a" stroke="#7a5a12" stroke-width="4"/><text x="50" y="58" text-anchor="middle" font-size="26" fill="#3a2a08">${level}</text></svg>`; }
export function medalSVG(id, { size = 96, locked = false } = {}) { return `<svg class="medaille" width="${size}" height="${size}" viewBox="0 0 100 100"><circle cx="50" cy="56" r="34" fill="${locked ? "#555" : "#d4a62a"}"/></svg>`; }
