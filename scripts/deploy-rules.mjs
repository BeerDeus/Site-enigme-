// Déploie firestore.rules via l'API Firebase Rules (sans firebase-tools)
import { readFileSync } from "node:fs";
import { GoogleAuth } from "google-auth-library";

const PROJECT = "annivgrinder";
const API = `https://firebaserules.googleapis.com/v1/projects/${PROJECT}`;
const auth = new GoogleAuth({ scopes: ["https://www.googleapis.com/auth/cloud-platform"] });
const client = await auth.getClient();

const source = readFileSync(new URL("../firestore.rules", import.meta.url), "utf8");
const { data: ruleset } = await client.request({
  url: `${API}/rulesets`, method: "POST",
  data: { source: { files: [{ name: "firestore.rules", content: source }] } },
});
console.log("Ruleset créé :", ruleset.name);

const release = { name: `projects/${PROJECT}/releases/cloud.firestore`, rulesetName: ruleset.name };
try {
  await client.request({ url: `${API}/releases/cloud.firestore`, method: "PATCH", data: { release } });
  console.log("Release mise à jour.");
} catch (e) {
  if (e.response?.status !== 404) throw e;
  await client.request({ url: `${API}/releases`, method: "POST", data: release });
  console.log("Release créée.");
}

// Mot de passe modo par défaut (« modo »), créé une seule fois : ensuite il se change dans l'admin
try {
  await client.request({
    url: `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/meta?documentId=access`,
    method: "POST",
    data: { fields: { modoCode: { stringValue: "modo" } } },
  });
  console.log("Mot de passe modo initialisé.");
} catch (e) {
  if (e.response?.status === 409) console.log("Mot de passe modo déjà présent.");
  else throw e;
}
