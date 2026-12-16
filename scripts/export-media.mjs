// Exporte les photos (pièces du dossier 0803 + puzzles) dans un dossier local, pour les chiffrer ensuite.
// Usage : node scripts/export-media.mjs <dossier> [pieces|photos|all] [n°,n°…]
import { mkdirSync, writeFileSync } from "node:fs";
import { GoogleAuth } from "google-auth-library";

const [out = "media-out", what = "all", only = ""] = process.argv.slice(2);
const want = only.split(",").map((s) => s.trim()).filter(Boolean);
const DOCS = "https://firestore.googleapis.com/v1/projects/annivgrinder/databases/(default)/documents";
const client = await new GoogleAuth({ scopes: ["https://www.googleapis.com/auth/datastore"] }).getClient();
async function get(path) {
  try { const { data } = await client.request({ url: `${DOCS}/${path}` }); return data.fields || {}; }
  catch (e) { if (e.response?.status === 404) return null; throw e; }
}
const save = (name, dataUrl) => {
  const m = /^data:([^;]+);base64,(.*)$/s.exec(dataUrl || "");
  if (!m) return false;
  const ext = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[m[1]] || "bin";
  writeFileSync(`${out}/${name}.${ext}`, Buffer.from(m[2], "base64"));
  return true;
};
mkdirSync(out, { recursive: true });
let n = 0;
if (what !== "photos") {
  for (let slot = 0; slot <= 10; slot++) {
    if (want.length && !want.includes(String(slot))) continue;
    const meta = await get(`content/piece_${slot}`);
    if (!meta) continue;
    const chunks = Number(meta.chunks?.integerValue || 0);
    const parts = await Promise.all(Array.from({ length: chunks }, (_, i) => get(`content/piece_${slot}_${i}`).then((f) => f?.data?.stringValue || "")));
    if (save(`piece-${String(slot).padStart(2, "0")}`, parts.join(""))) n++;
  }
}
if (what !== "pieces") {
  for (let i = 0; i < 3; i++) {
    const f = await get(`content/photo${i}`);
    if (f && save(`puzzle-${i + 1}`, f.data?.stringValue)) n++;
  }
}
// Contenu texte (énigmes, quiz, légendes…) et index des médias, pour relecture
const raw = async (path) => { try { const { data } = await client.request({ url: `${DOCS}/${path}` }); return data; } catch { return null; } };
writeFileSync(`${out}/perso.json`, JSON.stringify(await raw("content/perso")));
writeFileSync(`${out}/media.json`, JSON.stringify(await raw("content/media")));
console.log(`${n} image(s) exportée(s)`);
