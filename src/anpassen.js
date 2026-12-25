// Passt ein Rezept an die Vorgaben an, statt es zu streichen:
// 1. Varianten (light, ohne Knochen, Saucenbasis)  2. Öl und Fett  3. Unpassendes ersetzen oder weglassen
import { ZUTATEN, M, LIGHT, OHNE_KNOCHEN, SAUCE } from "./zutaten.js";

export const OELE = ["olivenoel", "rapsoel", "sonnenblumenoel", "kokosoel", "butter"];
export const ALLERGEN = { gluten: "G", krebs: "K", ei: "E", fisch: "F", erdnuss: "P", soja: "S", milch: "M", nuss: "N", sellerie: "L", senf: "T", sesam: "Z", sulfit: "U" };
export const flags = id => ZUTATEN[id][M.fl].split(" ").filter(Boolean);
export const kurz = id => ZUTATEN[id][M.name].replace(/ \(.*/, "");

// Gibt dem Gericht Aroma oder Garnitur, trägt es aber nicht: darf fehlen
const WEGLASSBAR = new Set(["zwiebel", "rotezwiebel", "fruehlingszwiebel", "knoblauch", "ingwer", "petersilie", "koriander", "basilikum", "schnittlauch", "dill", "chili", "sesam", "cashew", "mandeln", "baumnuesse", "kuerbiskerne", "reibkaese", "mais", "oliven", "kapern", "getrtomaten", "rucola", "salat", "gurke", "avocado", "limette", "zitrone", "honig", "senf", "apfel", "bouillon", "kreuzkuemmel", "paprika", "italkraeuter", "essig", "halbrahm", "butter", "schinken", "tomatenpueree", "erbsen", "ruebli", "joghurt", "feta", "eier"]);
// Ähnliche Zutat, die denselben Platz einnehmen kann (in dieser Reihenfolge)
const ERSATZ = {
  champignons: ["zucchetti", "peperoni"], aubergine: ["zucchetti", "peperoni"], zucchetti: ["brokkoli", "peperoni"], peperoni: ["zucchetti", "ruebli"], brokkoli: ["gruenebohnen", "blumenkohl"], blumenkohl: ["brokkoli"], spinat: ["brokkoli", "gruenebohnen"],
  gruenebohnen: ["brokkoli", "erbsen"], erbsen: ["gruenebohnen", "mais"], ruebli: ["zucchetti"], lauch: ["zucchetti"], kabis: ["chinakohl"], chinakohl: ["kabis", "ruebli"], pakchoi: ["chinakohl", "brokkoli"], kefen: ["gruenebohnen", "brokkoli"], fenchel: ["zucchetti", "lauch"], rosenkohl: ["brokkoli"], randen: ["ruebli"], kohlrabi: ["ruebli", "brokkoli"],
  tomaten: ["peperoni"], cherrytomaten: ["peperoni"], koriander: ["petersilie"], limette: ["zitrone"], zitrone: ["limette"], kidney: ["schwarzebohnen", "weissebohnen"], schwarzebohnen: ["kidney"], weissebohnen: ["kidney"], kichererbsen: ["weissebohnen"], edamame: ["erbsen"],
  teigwaren: ["linsenpasta"], vollkornpasta: ["linsenpasta"], couscous: ["quinoa", "hirse"], bulgur: ["quinoa", "hirse"], mienudeln: ["reisnudeln"], quinoa: ["hirse", "reis"], hirse: ["quinoa", "reis"], suesskartoffel: ["kartoffeln"],
  huettenkaese: ["magerquark"], magerquark: ["skyr", "huettenkaese"], skyr: ["magerquark"], frischkaese: ["huettenkaese"], ricotta: ["huettenkaese"], cashew: ["kuerbiskerne"], mandeln: ["kuerbiskerne"], halbrahm: ["kokosmilch"], milch: ["kokosmilch"], truten: ["pouletbrust"], raeuchertofu: ["tofu"], erdnussbutter: [], halloumi: ["feta"],
};
// So heisst die Zutat in den Zubereitungsschritten
const WORT = { ruebli: "Rüebli", tomaten: "Tomate", cherrytomaten: "Tomate", pelati: "Tomate", rotezwiebel: "Zwiebel", fruehlingszwiebel: "(?:Bundzwiebel|Zwiebelring)", reibkaese: "Käse", gruenebohnen: "Bohne", kidney: "Bohne", schwarzebohnen: "Bohne", weissebohnen: "Bohne", spinat: "Spinat", salat: "Salat", teigwaren: "(?:Teigwaren|Pasta|Penne|Spaghetti|Nudel)", vollkornpasta: "(?:Vollkornpasta|Pasta)", mienudeln: "Nudel", italkraeuter: "Kräuter", chili: "Chili", getrtomaten: "getrocknete Tomate", edamame: "Edamame", huettenkaese: "Hüttenkäse", magerquark: "Quark", skyr: "Skyr", joghurt: "Joghurt", halbrahm: "Rahm", apfel: "Apfel", eier: "(?:Ei|Eier|Spiegeleier)\\b", frischkaese: "Frischkäse", wokgemuese: "Gemüse", truten: "Trutenschnitzel", kuerbis: "Kürbis", currypaste: "Currypaste", curry: "Currypulver", kabis: "Kabis", essig: "Essig" };
const wort = id => WORT[id] || kurz(id).split(/[ /]/)[0].replace(/(en|n)$/, "");
const regex = id => new RegExp("(?<![\\wäöü])" + wort(id) + "[\\wäöüéè]*(?:-[A-ZÄÖÜ][\\wäöü]*)?", "g");

export function verboten(p) {
  const v = new Set(p.ohne);
  if (p.ernaehrung !== "alles") ["gefluegel", "rind", "schwein"].forEach(x => v.add(x));
  if (p.ernaehrung === "vegi" || p.ernaehrung === "vegan") ["fisch", "meer"].forEach(x => v.add(x));
  if (p.ernaehrung === "vegan") ["milch", "ei", "honig"].forEach(x => v.add(x));
  return v;
}
// Was nicht mehr im Topf ist, soll auch nicht im Text stehen
function ohneOel(s) {
  return s.replace(/ im heissen Öl/g, " in der heissen beschichteten Pfanne").replace(/ im restlichen Öl/gi, m => m[1] === "I" ? " In der beschichteten Pfanne" : " in der beschichteten Pfanne").replace(/^Im restlichen Öl/, "In der beschichteten Pfanne")
    .replace(/^Im Öl/, "In der beschichteten Pfanne").replace(/ im Öl/g, " in der beschichteten Pfanne").replace(/in der beschichteten Pfanne sehr heiss/, "in der sehr heissen beschichteten Pfanne").replace(/ mit der Hälfte des Öls und /, " mit ").replace(/ mit Öl bepinseln und/g, "").replace(/(mit|Mit) Öl(?:, | und )/g, "$1 ").replace(/, Öl und /g, " und ").replace(/ und Öl(?= |\.|,)/g, "").replace(/ mit Öl(?= mischen)/g, "").replace(/, Öl,/g, ",").replace(/Öl, /g, "").replace(/Öl und /g, "");
}
const ohneButter = s => s.replace(/ in der Butter/g, " in der beschichteten Pfanne").replace("Butter, Käse", "Käse").replace("Butter und Käse", "Käse").replace("Milch und Butter", "Milch");

export function anpassen(r, p) {
  const z = {}, t = {}; let schritte = [...r.schritte], name = r.name, info = r.info; const weg = [], neu = [], tipps = [];
  for (const k of p.light) t[k] = LIGHT[k]; if (p.knochen === "ohne") Object.assign(t, OHNE_KNOCHEN); if (SAUCE[p.sauce]) t.halbrahm = SAUCE[p.sauce];
  for (const id in r.z) { const [ziel, f] = t[id] || [id, 1]; z[ziel] = (z[ziel] || 0) + r.z[id] * f; }
  if (r.z.halbrahm && t.halbrahm) {
    const n = kurz(t.halbrahm[0]), um = s => s.replace("Senfrahmsauce", "Senfsauce").replace("-Rahm-", "-").replace("Rahmpasta", "Pasta").replace(/\bRahm\b/g, n).replace(/ und kurz (einkochen|köcheln)/, "");
    name = um(name); info = um(info); schritte = schritte.map(um); tipps.push(`${n} vorher glatt pürieren und erst am Schluss bei kleiner Hitze einrühren. Nicht mehr kochen, sonst flockt die Sauce.`);
  }
  // Öl und Fett
  const nie = p.oel.nie, dressing = r.extra.includes("oel-sauce"), lieb = p.oel.lieb;
  for (const o of OELE) {
    if (!z[o]) continue;
    const g = z[o], sauce = dressing && o !== "butter"; let ziel = o;
    if (!sauce && p.oel.braten === "ohne") ziel = null;
    else if (nie.includes(o)) ziel = lieb && !nie.includes(lieb) ? lieb : ["olivenoel", "rapsoel", "sonnenblumenoel", "kokosoel"].find(x => !nie.includes(x)) || null;
    else if (lieb && o !== "butter" && o !== lieb && !(sauce && ["kokosoel", "butter"].includes(lieb))) ziel = lieb;
    if (sauce && ziel && ["kokosoel", "butter"].includes(ziel)) ziel = nie.includes(o) ? null : o;
    delete z[o];
    if (ziel) z[ziel] = (z[ziel] || 0) + (!sauce && p.oel.braten === "wenig" ? g / 2 : g);
    else { schritte = schritte.map(o === "butter" ? ohneButter : ohneOel); if (!sauce && !tipps.some(x => x[0] === "O")) tipps.push(r.geraete.join().includes("ofen") && !schritte.join().includes("Pfanne") ? "Ohne Öl: Backpapier verwenden." : "Ohne Öl: beschichtete Pfanne gut vorheizen und bei Bedarf einen Schluck Wasser zugeben."); }
  }
  // Unpassendes ersetzen oder weglassen
  const v = verboten(p), schlecht = id => flags(id).some(f => v.has(f) || p.allergien.includes(ALLERGEN[f])) || p.nicht.includes(id) || p.nicht.some(n => LIGHT[n] && LIGHT[n][0] === id);
  let gesperrt = false; const titel = name.toLowerCase();
  for (const id of Object.keys(z)) {
    if (!schlecht(id) || OELE.includes(id)) { if (OELE.includes(id) && schlecht(id)) delete z[id]; continue; }
    const imTitel = new RegExp(wort(id).replace(/\\b/g, ""), "i").test(titel), e = (ERSATZ[id] || []).find(x => !schlecht(x));
    if (imTitel) { gesperrt = true; break; }
    if (e) {
      const f = id === "halbrahm" ? 1.3 : 1; if (!z[e]) z[e] = z[id] * f; else z[e] += z[id] * f * 0.8;
      if (z[e] && (id === "cashew" || id === "mandeln")) z[e] = Math.min(z[e], 15);
      schritte = schritte.map(s => s.replace(regex(id), kurz(e))); info = info.replace(regex(id), kurz(e)); neu.push([id, e]); delete z[id];
    } else if (WEGLASSBAR.has(id)) { schritte = schritte.map(s => s.replace(regex(id), "~$&~")); if (regex(id).test(info)) info = "An deine Vorgaben angepasst"; weg.push(id); delete z[id]; }
    else { gesperrt = true; break; }
  }
  if (weg.length + neu.length > 4) gesperrt = true;
  for (const id in z) z[id] = Math.round(z[id] * 10) / 10;
  return { ...r, name, info, z, schritte, weg, neu, tipps, gesperrt };
}
