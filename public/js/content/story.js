// STUB provisoire (remplacé par le vrai texte du fil rouge)
const ch = (n, id, title, from, to, pivot, audioDay) => ({ n, id, title, from, to, pivot, intro: "", outro: "",
  piece: { slot: n, label: `Pièce n°${n}`, caption: "", reveal: "", admin: "" },
  audio: { id: "bande" + n, day: audioDay, title: `Bande n°${n}`, admin: "", script: "Texte de la bande." } });
export const DOSSIER = { id: "0803", title: "Dossier 0803", label: "Ne pas ouvrir avant le 8 mars", prologue: "" };
export const CHAPTERS = [
  ch(1, "carton", "Le carton des archives", "2026-12-25", "2026-12-31", "2026-12-25", "2026-12-25"),
  ch(2, "trace", "La première trace", "2027-01-01", "2027-01-07", "2027-01-01", "2027-01-01"),
  ch(3, "temoins", "Les témoins", "2027-01-08", "2027-01-14", "2027-01-10", "2027-01-08"),
  ch(4, "lieux", "Les lieux", "2027-01-15", "2027-01-21", "2027-01-15", "2027-01-15"),
  ch(5, "emploi", "L'emploi du temps", "2027-01-22", "2027-01-31", "2027-01-23", "2027-01-22"),
  ch(6, "carnet", "Le carnet", "2027-02-01", "2027-02-07", "2027-02-03", "2027-02-01"),
  ch(7, "mobile", "Le mobile", "2027-02-08", "2027-02-14", "2027-02-14", "2027-02-14"),
  ch(8, "portrait", "Le portrait", "2027-02-15", "2027-02-21", "2027-02-17", "2027-02-15"),
  ch(9, "page", "La page manquante", "2027-02-22", "2027-02-28", "2027-02-28", "2027-02-22"),
  ch(10, "audience", "L'audience", "2027-03-01", "2027-03-01", "2027-03-01", "2027-03-01"),
];
export const DAYS = {};
export const FINALE = { day: "2027-03-08", audio: { id: "bande11", title: "Bande finale", admin: "", script: "" }, lastPage: { title: "Dernière page", text: "" } };
export const WEEKLY = {};
