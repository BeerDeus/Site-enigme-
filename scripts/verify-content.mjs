// Vérifie le contenu saisi dans l'admin (Firestore) : n'affiche que des statuts, jamais le contenu lui-même
// (le dépôt est public : les journaux GitHub le sont aussi).
import { readFileSync, appendFileSync } from "node:fs";
import { GoogleAuth } from "google-auth-library";

// Les modules de l'app attendent un navigateur : quelques bouchons suffisent
globalThis.location = { search: "", hostname: "verify", hash: "" };
globalThis.sessionStorage = globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { runChecks, summary } = await import("../public/js/checks.js");

const PROJECT = "annivgrinder";
const DOCS = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
const auth = new GoogleAuth({ scopes: ["https://www.googleapis.com/auth/datastore"] });
const client = await auth.getClient();

const val = (v) => {
  if (!v) return null;
  if ("stringValue" in v) return v.stringValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return v.doubleValue;
  if ("booleanValue" in v) return v.booleanValue;
  if ("nullValue" in v) return null;
  if ("timestampValue" in v) return v.timestampValue;
  if ("arrayValue" in v) return (v.arrayValue.values || []).map(val);
  if ("mapValue" in v) return obj(v.mapValue.fields);
  return null;
};
const obj = (f = {}) => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, val(v)]));
async function get(path) {
  try { const { data } = await client.request({ url: `${DOCS}/${path}` }); return obj(data.fields); }
  catch (e) { if (e.response?.status === 404) return null; throw e; }
}

const perso = (await get("content/perso")) || {};
const photos = await Promise.all([0, 1, 2].map(async (i) => !!(await get("content/photo" + i))?.data));
const media = (await get("content/media")) || {};
const list = runChecks({ perso, photos, media });

// Email de la joueuse dans les règles
const rules = readFileSync(new URL("../firestore.rules", import.meta.url), "utf8");
list.unshift({ group: "Technique", status: /email\.de\.ta\.copine/.test(rules) ? "ko" : "ok", label: "Email de la joueuse dans firestore.rules", detail: /email\.de\.ta\.copine/.test(rules) ? "Encore l'adresse d'exemple : elle ne pourra pas se connecter" : "" });

// Partie en direct : sur quel parcours joue-t-elle ? (statuts et compteurs seulement)
async function all(path) {
  try { const { data } = await client.request({ url: `${DOCS}/${path}?pageSize=200` }); return (data.documents || []).map((d) => ({ id: d.name.split("/").pop(), ...obj(d.fields) })); }
  catch (e) { if (e.response?.status === 404) return []; throw e; }
}
const playerMail = /isPlayer\(\)\s*\{\s*return email\(\) in \["([^"]+)"/.exec(rules)?.[1]?.toLowerCase();
const [prog, modoProg, modos] = await Promise.all(["progress", "modoprogress", "modos"].map(all));
const asModo = modos.some((m) => String(m.email || "").toLowerCase() === playerMail);
const G9 = "Partie en direct";
list.push({ group: G9, status: prog.length ? "ok" : "ko", label: "Parcours joueuse", detail: `${prog.length} affaire(s) commencée(s), ${prog.filter((p) => p.success).length} résolue(s)` });
list.push({ group: G9, status: asModo ? "ko" : "ok", label: "Compte joueuse", detail: asModo ? "enregistré comme modo : sa partie part dans le mauvais parcours" : "reconnu comme joueuse" });
list.push({ group: G9, status: "ok", label: "Ancien parcours modo", detail: `${modos.length} compte(s), ${modoProg.length} affaire(s)` });
// Textes déjà enregistrés dans l'admin qui parlent encore des bandes
const strings = (o, path = "") => typeof o === "string" ? [[path, o]] : o && typeof o === "object" ? Object.entries(o).flatMap(([k, v]) => strings(v, path ? `${path}.${k}` : k)) : [];
const old = strings(perso).filter(([, s]) => /\bbandes?\b|magnéto|enregistrement|\baudio\b/i.test(s)).map(([k]) => k);
list.push({ group: G9, status: old.length ? "warn" : "ok", label: "Textes saisis qui mentionnent une bande", detail: old.join(", ") || "aucun" });

const n = summary(list);
const ico = { ok: "✅", warn: "🟠", ko: "❌" };
const lines = [`# Vérification du contenu`, ``, `**${n.ko} à faire · ${n.warn} à revoir · ${n.ok} prêts**`, ``];
for (const g of [...new Set(list.map((x) => x.group))]) {
  lines.push(`## ${g}`, "");
  for (const x of list.filter((y) => y.group === g)) lines.push(`- ${ico[x.status]} ${x.label}${x.detail ? ` — ${x.detail}` : ""}`);
  lines.push("");
}
const md = lines.join("\n");
console.log(md);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, md);
