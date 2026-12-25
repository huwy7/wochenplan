// Holt Produkte und Preise aus dem öffentlichen Filialsortiment der Migros (als Gast, ohne Konto)
// und schreibt daten/produkte.json. Läuft automatisch über GitHub, siehe .github/workflows/preise.yml
import fs from "node:fs";
import https from "node:https";
import axios from "axios";
import { ZUTATEN, M, EXTRA_SUCHE } from "../src/zutaten.js";
import { zeile } from "../src/normal.js";
import { zuordnen } from "../src/zuordnung.js";

const BASIS = process.env.BASIS || "https://www.migros.ch", PAUSE = +(process.env.PAUSE ?? 350), MIN = +(process.env.MIN ?? 1200);
const ZIEL = process.env.ZIEL || new URL("../daten/produkte.json", import.meta.url).pathname;
const BEREICHE = ["Getränke, Kaffee & Tee", "Milchprodukte, Eier & frische Fertiggerichte", "Früchte & Gemüse", "Fleisch & Fisch", "Pasta, Würzmittel & Konserven", "Snacks & Süssigkeiten", "Tiefkühlprodukte", "Brot, Backwaren & Frühstück"];
const http = axios.create({ baseURL: BASIS, timeout: 20000, httpsAgent: new https.Agent({ minVersion: "TLSv1.3" }) });
const warte = ms => new Promise(r => setTimeout(r, ms));
async function mitRuhe(f) { for (let i = 0; ; i++) { try { const r = await f(); await warte(PAUSE); return r; } catch (e) { const s = e.response?.status; if (s === 401 || s === 403 || s === 429 || i >= 2) throw new Error(`Migros antwortet mit ${s || e.message}. Abbruch, die bisherigen Preise bleiben.`); await warte(2000 * (i + 1)); } } }

const gast = await mitRuhe(() => http.get("/authentication/public/v1/api/guest", { params: { authorizationNotRequired: true }, headers: { accept: "application/json, text/plain, */*" } }));
const token = gast.headers.leshopch; if (!token) throw new Error("Kein Gastzugang erhalten");
const headers = { accept: "application/json, text/plain, */*", "content-type": "application/json", leshopch: token };

const suchen = [...new Set([...Object.values(ZUTATEN).flatMap(z => z[M.q].split("|")), ...EXTRA_SUCHE])], ids = new Set();
for (const query of suchen) {
  const r = await mitRuhe(() => http.post("/onesearch-oc-seaapi/public/v5/search", { regionId: "national", language: "de", productIds: [], query, sortFields: [], sortOrder: "asc", algorithm: "DEFAULT" }, { headers }));
  (r.data.productIds || []).slice(0, 30).forEach(i => ids.add(i));
}
const alle = [...ids], produkte = [];
for (let i = 0; i < alle.length; i += 30) {
  const r = await mitRuhe(() => http.get("/product-display/public/v2/product-detail", { params: { warehouseId: 1, storeType: "OFFLINE", region: "national", uids: alle.slice(i, i + 30).join(",") }, headers }));
  for (const p of Object.values(r.data || {})) { const z = p && zeile(p); if (z && BEREICHE.includes(z[16])) { z[16] = BEREICHE.indexOf(z[16]); produkte.push(z); } }
}
// Sicherung: nie gute Daten mit schlechten überschreiben
if (produkte.length < MIN) throw new Error(`Nur ${produkte.length} Produkte erhalten. Abbruch, die bisherigen Preise bleiben.`);
const zu = zuordnen(produkte), fehlt = Object.keys(zu).filter(id => !zu[id].length);
if (MIN && fehlt.length > 12) throw new Error("Zu viele Zutaten ohne Produkt: " + fehlt.join(", "));
produkte.sort((a, b) => a[0] < b[0] ? -1 : 1);
const stand = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Zurich" }).format(new Date());
fs.writeFileSync(ZIEL, `{"stand":${JSON.stringify(stand)},"bereiche":${JSON.stringify(BEREICHE)},"produkte":[\n${produkte.map(p => JSON.stringify(p)).join(",\n")}\n]}\n`);
console.log(`${produkte.length} Produkte, Stand ${stand}. Ohne Treffer: ${fehlt.join(", ") || "keine"}`);
