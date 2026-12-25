// Rechenkern: Filter, Nährwerte, Warenkorb, Wochenplanung. Ohne Oberfläche, damit er sich testen lässt.
import { ZUTATEN, M, MIN_LOSE, FRISCHWARE } from "./zutaten.js";
import { REZEPTE as BASIS } from "./rezepte.js";
import { KLASSIKER, FITNESS } from "./rezepte2.js";
import { anpassen, verboten, flags } from "./anpassen.js";
const REZEPTE = BASIS.concat([...KLASSIKER, ...FITNESS].map(([id, name, info, min, geraete, z, schritte, extra]) => ({ id, name, info, min, geraete, z, schritte, extra })));
for (const id of ["poulet-salat-avocado", "thon-bohnen-salat", "griechischer-salat", "kartoffel-huettenkaese", "gemuese-omelette"]) REZEPTE.find(r => r.id === id).extra.push("oel-sauce");
export { verboten };
import { zuordnen, gramm } from "./zuordnung.js";

export const STANDARD = {
  budget: 120, personen: 2, portionen: 1, knochen: "egal", light: [], gemuese: "egal", sauce: "rahm", lieb: [], liebProd: [], einkauf: [], oel: { braten: "normal", lieb: "", nie: [] }, tage: [1, 1, 1, 1, 1, 0, 0], mahlzeiten: 1, ziele: [], kcal: 0,
  arten: ["gefluegel", "rind", "schwein", "fisch", "meer", "vegi", "vegan"], fischMin: 0, vegiMin: 0,
  geraete: ["herd", "ofen"], ernaehrung: "alles", ohne: [], allergien: [], nicht: [], stil: "guenstig", wahl: {},
};
export const istVorrat = id => flags(id).includes("vorrat");

// --- Rezepte einmalig anreichern
const FG = "Früchte & Gemüse";
// Am nächsten Tag nicht gut zum Aufwärmen
const FRISCH = ["poulet-salat-avocado", "poulet-peperoni-wrap", "bohnen-tacos", "gemuese-omelette", "shakshuka", "ratatouille-ei", "crevetten-zucchetti", "halloumi-gemuese", "burrito-bowl", "quinoa-bowl", "lachs-reis-bowl", "thon-bohnen-salat", "griechischer-salat", "rind-reisnudeln", "kartoffel-huettenkaese"];
function naehrwerte(z) {
  const n = { kcal: 0, p: 0, c: 0, f: 0, b: 0 };
  for (const id in z) { const q = ZUTATEN[id], g = z[id] / 100; if (!q) throw new Error("Unbekannte Zutat " + id); n.kcal += q[M.kcal] * g; n.p += q[M.p] * g; n.c += q[M.c] * g; n.f += q[M.f] * g; n.b += q[M.b] * g; }
  return n;
}
const anreichern = r => {
  const n = naehrwerte(r.z), fl = new Set(); let gemuese = 0;
  for (const id in r.z) {
    const z = ZUTATEN[id];
    flags(id).forEach(x => fl.add(x));
    if ((z[M.abt] === FG && id !== "kartoffeln") || ["spinat", "erbsen", "gruenebohnen", "wokgemuese", "edamame", "pelati"].includes(id)) gemuese += r.z[id];
  }
  const art = ["fisch", "meer", "gefluegel", "rind", "schwein"].find(a => fl.has(a)) || (fl.has("milch") || fl.has("ei") || fl.has("honig") ? "vegi" : "vegan");
  const basis = ["teigwaren", "linsenpasta", "reis", "risottoreis", "kartoffeln", "suesskartoffel", "reisnudeln", "couscous", "quinoa", "gnocchi", "tortillas", "vollkornpasta", "bulgur", "hirse", "polenta", "mienudeln", "belugalinsen", "pita"].find(b => (r.z[b] || 0) >= 40) || "ohne";
  return { ...r, n, fl, gemuese, art, basis, warm: !FRISCH.includes(r.id) && !r.extra.includes("frisch") };
};
export const ALLE = REZEPTE.map(anreichern);
// Rezept, wie es zu den Vorgaben passt; Nährwerte neu gerechnet
const sichten = new Map();
export function sicht(r, p) {
  const key = r.id + JSON.stringify([p.light, p.knochen, p.sauce, p.oel, p.ernaehrung, p.ohne, p.allergien, p.nicht]);
  if (!sichten.has(key)) { if (sichten.size > 4000) sichten.clear(); sichten.set(key, anreichern(anpassen(r, p))); }
  return sichten.get(key);
}
export const alle = p => ALLE.map(r => sicht(r, p));
export const rezept = (id, p) => { const r = ALLE.find(x => x.id === id); return r && p ? sicht(r, p) : r; };
export const esser = p => p.personen * p.portionen; // so viele Portionen kommen pro Gericht in den Topf

// Portion auf das Kalorienziel bringen. Nach oben wächst vor allem die Beilage, nach unten alles gleichmässig.
const BEILAGE = ["teigwaren", "vollkornpasta", "linsenpasta", "reis", "risottoreis", "kartoffeln", "suesskartoffel", "reisnudeln", "mienudeln", "couscous", "bulgur", "quinoa", "hirse", "polenta", "gnocchi", "tortillas", "pita", "vollkornbrot", "belugalinsen", "rotelinsen"];
const kcalVon = (id, g) => ZUTATEN[id][M.kcal] * g / 100;
const portionen = new WeakMap();
export function portion(r, p) {
  const low = p.ziele.includes("lowcarb"), key = p.kcal + "|" + low; let m = portionen.get(r); if (!m) portionen.set(r, m = {});
  if (m[key]) return m[key];
  if (!p.kcal) return m[key] = { z: r.z, n: r.n, trifft: true };
  const t = p.kcal / r.n.kcal; let a = Math.min(low ? 2.3 : 2.1, Math.max(0.55, t)), c = a;
  const kc = Object.keys(r.z).filter(id => BEILAGE.includes(id)).reduce((s, id) => s + kcalVon(id, r.z[id]), 0);
  if (t > 1 && kc > 60 && !low) { a = Math.min(1.7, 1 + (t - 1) * 0.6); c = Math.min(2.4, Math.max(1, (p.kcal - a * (r.n.kcal - kc)) / kc)); if (c === 2.4) a = Math.min(2.1, (p.kcal - c * kc) / (r.n.kcal - kc)); }
  const z = {}; for (const id in r.z) { const g = r.z[id] * (BEILAGE.includes(id) ? c : a); z[id] = g >= 20 ? Math.round(g) : Math.round(g * 10) / 10; }
  const n = naehrwerte(z);
  return m[key] = { z, n, trifft: Math.abs(n.kcal - p.kcal) <= p.kcal * 0.05 };
}
export const werte = (r, p) => portion(r, p).n;

export const ZIELE = {
  fitness: ["Fitness", (r, n) => n.p >= 35 && n.p * 4 / n.kcal >= 0.22 && n.f * 9 / n.kcal <= 0.33, "mindestens 35 g Eiweiss und höchstens ein Drittel der Kalorien aus Fett"],
  protein: ["High Protein", (r, n) => n.p >= Math.max(35, n.kcal * 0.045), "mindestens 35 g Eiweiss pro Portion"],
  lowcarb: ["Low Carb", (r, n) => n.c <= 35 || n.c * 4 / n.kcal <= 0.15, "höchstens 35 g Kohlenhydrate oder 15 % der Kalorien"],
  highcarb: ["High Carb", (r, n) => n.c >= 60 && n.c * 4 / n.kcal >= 0.42, "mindestens 60 g Kohlenhydrate pro Portion"],
  lowfat: ["Wenig Fett", (r, n) => n.f <= 17 || n.f * 9 / n.kcal <= 0.22, "höchstens 17 g Fett oder 22 % der Kalorien"],
  leicht: ["Kalorienarm", (r, n) => n.kcal <= 520, "höchstens 520 kcal pro Portion"],
  ballast: ["Ballaststoffreich", (r, n) => n.b >= 10, "mindestens 10 g Ballaststoffe pro Portion"],
  gemuese: ["Viel Gemüse", r => r.gemuese >= 300, "mindestens 300 g Gemüse pro Portion"],
  schnell: ["Schnell", r => r.min <= 25, "höchstens 25 Minuten"],
  guenstig: ["Möglichst günstig", null, "der Preis zählt am meisten"],
  vorkochen: ["Vorkochen", r => r.extra.includes("vorkochen"), "lässt sich gut aufwärmen"],
  familie: ["Familientauglich", r => r.extra.includes("familie"), "mild und beliebt"],
  soulfood: ["Soulfood", r => r.extra.includes("soulfood"), "deftig und gemütlich"],
};
export const passt = (r, p) => portion(r, p).trifft && p.ziele.every(z => !ZIELE[z][1] || ZIELE[z][1](r, werte(r, p)));

// Harte Regeln: Ernährung, Allergien, Abneigungen, Geräte, gewählte Arten
export function erlaubt(r, p) {
  if (r.gesperrt) return false;
  if (!p.arten.includes(r.art)) return false;
  if (p.portionen > 1 && !r.warm) return false;
  return r.geraete.every(g => g.split("/").some(x => p.geraete.includes(x)));
}

// --- Produkte
export function laden(daten, heute) {
  const produkte = daten.produkte.map(z => {
    const p = [...z];
    if (p[4] && p[4] < heute && p[3]) { p[2] = p[3]; p[3] = 0; p[4] = ""; } // abgelaufene Aktion: Normalpreis
    return p;
  });
  const zu = zuordnen(produkte);
  // Frischware ohne deklarierte Nährwerte bekommt den Richtwert der Zutat (Feld 17 = 1)
  for (const id in zu) for (const i of zu[id]) { const p = produkte[i]; if (p[10] == null) { const z = ZUTATEN[id]; p[10] = z[M.kcal]; p[11] = z[M.p]; p[12] = z[M.c]; p[13] = z[M.f]; p[14] = z[M.b]; p[17] = 1; } }
  return { stand: daten.stand, bereiche: daten.bereiche, produkte, zu, cache: new Map() };
}
export function kandidaten(D, id, p) {
  const key = id + "|" + p.stil + "|" + p.allergien.join("") + "|" + (p.wahl[id] || "") + "|" + p.ernaehrung + "|" + p.gemuese;
  if (D.cache.has(key)) return D.cache.get(key);
  const z = ZUTATEN[id];
  let l = D.zu[id].map(i => D.produkte[i]).filter(q => !p.allergien.some(a => q[15].includes(a)));
  if (p.ernaehrung === "vegan") l = l.filter(q => !/[MEFK]/.test(q[15]));
  const alle = l;
  if (p.wahl[id] && l.some(q => q[0] === p.wahl[id])) l = l.filter(q => q[0] === p.wahl[id]);
  else {
    const tier = /gefluegel|rind|schwein|ei\b/.test(z[M.fl]);
    const vor = p.stil === "bio" ? l.filter(q => q[8]) : p.stil === "schweiz" && tier ? l.filter(q => q[9]) : l;
    if (vor.length) l = vor;
    if (p.gemuese !== "egal" && (z[M.abt] === FG || z[M.abt] === "Tiefkühl")) { const b = l.filter(q => q[16] === (p.gemuese === "frisch" ? 2 : 6)); if (b.length) l = b; }
  }
  const lose = z[M.fl].includes("lose");
  const um = q => {
    const g = gramm(q, z[M.st]), w = q[7] || (lose && q[6] === "g" && q[5] === 1000 && q[16] === 2);
    return { q, g, preis: q[2], lose: !!w, min: w ? (MIN_LOSE[id] || (z[M.abt] === "Fleisch & Fisch" ? 150 : 100)) : 0 };
  };
  const out = { l: l.map(um), alle: alle.map(um) };
  D.cache.set(key, out); return out;
}
export function kosten(k, need) {
  if (k.lose) { const g = Math.max(need, k.min); return { chf: Math.round(k.preis * g / k.g * 20) / 20, n: 1, g }; }
  const n = Math.max(1, Math.ceil(need * 0.97 / k.g)); return { chf: n * k.preis, n, g: n * k.g };
}
export function waehle(D, id, need, p) {
  let best = null;
  for (const k of kandidaten(D, id, p).l) { const c = kosten(k, need); if (!best || c.chf < best.chf - 0.001 || (Math.abs(c.chf - best.chf) < 0.001 && c.g > best.g)) best = { ...c, k }; }
  return best;
}
export function verfuegbar(D, r, p) { return Object.keys(r.z).every(id => (istVorrat(id) && !D.zu[id].length) || kandidaten(D, id, p).l.length > 0); }

// --- Einkaufstage: jedes Gericht gehört zum letzten Einkaufstag davor
// tage = Wochentag (0 = Montag) je Gericht. Ergebnis: Tage der Einkäufe (negativ = Vorwoche) und Zuteilung
export function touren(p, tage) {
  const e = [...p.einkauf].sort((a, b) => a - b);
  if (!e.length) return { liste: [null], von: tage.map(() => 0) };
  const auf = tage.map(t => { const v = e.filter(x => x <= t); return v.length ? v[v.length - 1] : e[e.length - 1] - 7; });
  const liste = [...new Set(auf)].sort((a, b) => a - b);
  return { liste, von: auf.map(x => liste.indexOf(x)) };
}
// --- Warenkorb für einen Plan (Liste von Rezept-IDs)
export function bedarf(plan, p) {
  const b = {};
  for (const id of plan) { if (!id) continue; const q = portion(rezept(id, p), p).z, f = esser(p); for (const z in q) b[z] = (b[z] || 0) + q[z] * f; }
  return b;
}
const haltbar = (id, k) => k.q[16] === 6 || (ZUTATEN[id][M.abt] !== "Fleisch & Fisch" && !FRISCHWARE.includes(id));
export function korb(D, plan, p, kaufen = {}, tage = null) {
  const t = tage ? touren(p, tage) : { liste: [null], von: plan.map(() => 0) }, zeilen = [], vorrat = new Map(), rest = {}, summen = [];
  t.liste.forEach((_, i) => {
    const b = bedarf(plan.filter((_, j) => t.von[j] === i), p); let s = 0;
    for (const id in b) {
      const v = istVorrat(id);
      if (v) { // Vorräte reichen für die ganze Woche, darum nur einmal
        if (vorrat.has(id)) { vorrat.get(id).need += b[id]; continue; }
        vorrat.set(id, { id, need: b[id], tour: i, vorrat: true }); continue;
      }
      const offen = b[id] - (rest[id] || 0);
      if (offen <= b[id] * 0.03) { rest[id] -= b[id]; continue; }
      const w = waehle(D, id, offen, p); zeilen.push({ id, need: offen, w, tour: i, vorrat: false });
      if (w) { s += w.chf; rest[id] = haltbar(id, w.k) ? Math.max(0, w.g - offen) : 0; }
    }
    summen.push(s);
  });
  for (const z of vorrat.values()) { z.w = waehle(D, z.id, z.need, p); if (kaufen[z.id]) { zeilen.push(z); summen[z.tour] += z.w ? z.w.chf : 0; } }
  const rund = x => Math.round(x * 100) / 100;
  return { zeilen, vorrat: [...vorrat.values()], total: rund(summen.reduce((a, b) => a + b, 0)), summen: summen.map(rund), touren: t.liste, von: t.von };
}
function summe(D, plan, p, memo) {
  const rest = {}; let t = 0;
  for (let i = 0; i < memo.t.liste.length; i++) {
    const b = {};
    plan.forEach((r, j) => { if (memo.t.von[j] !== i) return; const q = memo.f.get(r.id); for (const z in q) if (!memo.v[z]) b[z] = (b[z] || 0) + q[z] * memo.e; });
    for (const id in b) {
      const offen = b[id] - (rest[id] || 0); if (offen <= b[id] * 0.03) { rest[id] -= b[id]; continue; }
      const need = Math.round(offen), key = id + need; let w = memo.k.get(key);
      if (w === undefined) { const x = waehle(D, id, need, p); w = x ? [x.chf, haltbar(id, x.k) ? Math.max(0, x.g - need) : 0] : [99, 0]; memo.k.set(key, w); }
      t += w[0]; rest[id] = w[1];
    }
  }
  return t;
}

// --- Planung: zufällige Startpläne, dann schrittweise verbessern
export function planen(D, p, slots, o = {}) {
  const x = suche(D, p, slots, o);
  if (!x.plan.length || x.total <= p.budget) return x;
  const y = suche(D, { ...p, ziele: [...new Set([...p.ziele, "guenstig"])] }, slots, { ...o, runden: 20000 }); // Budget verfehlt: gründlicher und sparsamer suchen
  return y.total < x.total ? y : x;
}
function suche(D, p, slots, { fix = {}, zufall = Math.random, meiden = [], runden = 5000, tage = Array(slots).fill(0) } = {}) {
  const ok = alle(p).filter(r => erlaubt(r, p) && verfuegbar(D, r, p));
  if (!ok.length) return { plan: [], total: 0, pool: 0, grund: "leer" };
  const treffer = ok.filter(r => passt(r, p));
  let pool = treffer;
  if (pool.length < Math.min(slots, 4)) { // zu wenig exakte Treffer: beste Näherungen dazunehmen
    const gut = r => p.ziele.filter(z => !ZIELE[z][1] || ZIELE[z][1](r, werte(r, p))).length - (p.kcal ? Math.min(3, Math.abs(werte(r, p).kcal - p.kcal) / p.kcal * 12) : 0);
    pool = [...ok].sort((a, b) => gut(b) - gut(a)).slice(0, Math.max(slots + 1, 6, treffer.length));
  }
  const memo = { e: esser(p), t: touren(p, tage), k: new Map(), f: new Map(ok.concat(Object.values(fix).map(id => rezept(id, p))).filter(Boolean).map(r => [r.id, portion(r, p).z])), v: Object.fromEntries(Object.keys(ZUTATEN).map(z => [z, istVorrat(z)])) };
  const sparen = p.ziele.includes("guenstig");
  const fischOk = ok.some(r => r.art === "fisch" || r.art === "meer"), vegOk = ok.some(r => r.art === "vegi" || r.art === "vegan");
  const poolX = fischOk && p.fischMin ? [...new Set(pool.concat(ok.filter(r => r.art === "fisch" || r.art === "meer")))] : pool;
  const poolY = vegOk && p.vegiMin ? [...new Set(poolX.concat(ok.filter(r => r.art === "vegi" || r.art === "vegan")))] : poolX;
  const inPool = new Set(pool.map(r => r.id)), treff = new Set(treffer.map(r => r.id));
  const laune = new Map(ALLE.map(r => [r.id, zufall() * (sparen ? 2 : 9)])); // Abwechslung von Plan zu Plan
  const lieb = new Map(ok.concat(Object.values(fix).map(id => rezept(id, p))).filter(Boolean).map(r => [r.id, p.lieb.some(z => z in r.z) ? 1 : 0])), liebZiel = Math.ceil(slots * 0.6); // Lieblinge in gut der Hälfte der Gerichte
  const wert = plan => {
    const t = summe(D, plan, p, memo); let s = t * (sparen ? 1.2 : 0.05);
    if (t > p.budget) s += 200 + (t - p.budget) * 15;
    const zahl = {}; let fisch = 0, veg = 0, lz = 0;
    plan.forEach((r, i) => {
      zahl[r.id] = (zahl[r.id] || 0) + 1;
      s += laune.get(r.id); lz += lieb.get(r.id);
      if (!treff.has(r.id)) s += 14; if (!inPool.has(r.id)) s += 6;
      if (meiden.includes(r.id)) s += 5;
      if (r.art === "fisch" || r.art === "meer") fisch++; if (r.art === "vegi" || r.art === "vegan") veg++;
      const v = plan[i - 1]; if (v) { if (v.art === r.art) s += 2.5; if (v.basis === r.basis && r.basis !== "ohne") s += 2.5; }
    });
    for (const k in zahl) s += (zahl[k] - 1) ** 2 * 25;
    return s - Math.min(lz, liebZiel) * 14 + Math.max(0, p.fischMin - fisch) * 40 + Math.max(0, p.vegiMin - veg) * 40;
  };
  const zieh = () => poolY[Math.floor(zufall() * poolY.length)];
  let best = null, bw = Infinity;
  for (let start = 0; start < 5; start++) {
    let plan = Array.from({ length: slots }, (_, i) => fix[i] ? rezept(fix[i], p) : zieh()), w = wert(plan);
    const N = runden / 5;
    for (let i = 0; i < N; i++) {
      const t = 12 * (1 - i / N) ** 2 + 0.05, neu = [...plan], a = Math.floor(zufall() * slots);
      if (fix[a]) continue;
      if (zufall() < 0.2) { const c = Math.floor(zufall() * slots); if (fix[c]) continue; [neu[a], neu[c]] = [neu[c], neu[a]]; } else neu[a] = zieh();
      const nw = wert(neu);
      if (nw < w || zufall() < Math.exp((w - nw) / t)) { plan = neu; w = nw; }
      if (w < bw) { bw = w; best = [...plan]; }
    }
    if (w < bw || !best) { bw = w; best = [...plan]; }
  }
  const ids = best.map(r => r.id);
  return { plan: ids, total: korb(D, ids, p, {}, tage).total, pool: treffer.length, ausserhalb: best.filter(r => !treff.has(r.id)).length };
}
// Alternativen für einen einzelnen Tag, mit Preisunterschied
export function alternativen(D, p, plan, i, tage) {
  const jetzt = korb(D, plan, p, {}, tage).total;
  return alle(p).filter(r => erlaubt(r, p) && verfuegbar(D, r, p) && !plan.includes(r.id)).map(r => {
    const neu = [...plan]; neu[i] = r.id; const total = korb(D, neu, p, {}, tage).total;
    return { r, diff: total - jetzt, total, passt: passt(r, p) };
  }).sort((a, b) => b.passt - a.passt || p.lieb.some(z => z in b.r.z) - p.lieb.some(z => z in a.r.z) || a.diff - b.diff);
}
// Anteiliger Preis pro Portion (ohne Reste)
export function preisPortion(D, r, p) {
  const q = portion(r, p).z; let t = 0;
  for (const id in q) { const need = q[id], w = waehle(D, id, need * Math.max(2, esser(p)), p); if (w) t += w.k.preis * need / w.k.g; }
  return t;
}
