import { ZUTATEN, M } from "./zutaten.js";
// Welche Produkte passen zu welcher Zutat? Liefert { zutat: [Index in produkte, ...] }
const BER = { "Früchte & Gemüse": [2, 6], "Fleisch & Fisch": [3, 6], "Milch & Eier": [1], "Vorrat": [4, 7, 5, 2, 1], "Gewürze & Öl": [4, 7], "Tiefkühl": [6, 2], "Brot": [7, 4], "Tofu & Vegi": [1, 3, 2, 4] };
const FERTIG = /\bdaily\b|bowl|chüechli|flammkuchen|ramen|granola|croccanta|fruchtcake|streichcreme|schnelle mischung|gourmet gold|m[ée]lange|katzen|\bset\b/;
const FISCH = /thunfisch|thon\b|bückling|sardine|sardelle|makrele|hering/;
export function zuordnen(produkte) {
  const out = {};
  for (const id in ZUTATEN) {
    const z = ZUTATEN[id], ja = new RegExp(z[M.ja]), nein = z[M.nein] ? new RegExp(z[M.nein]) : null, st = z[M.st];
    const t = [];
    produkte.forEach((p, i) => {
      const n = p[1].toLowerCase();
      if (!BER[z[M.abt]].includes(p[16]) || !ja.test(n) || (nein && nein.test(n)) || FERTIG.test(n) || (z[M.abt] !== "Fleisch & Fisch" && id !== "thon" && FISCH.test(n))) return;
      // Plausibilität: deklarierte Kalorien müssen zur Zutat passen (z. B. Dose statt getrocknet)
      if (p[10] != null && z[M.kcal] >= 60 && !/vorrat/.test(z[M.fl]) && (p[10] > z[M.kcal] * 1.9 || p[10] < z[M.kcal] * 0.45)) return;
      const g = gramm(p, st); if (!g) return;
      t.push([i, p[2] / g]);
    });
    t.sort((a, b) => a[1] - b[1]);
    out[id] = t.map(x => x[0]);
  }
  return out;
}
// Packungsinhalt in Gramm (ml = g, Stück über Stückgewicht)
export function gramm(p, st) { return p[6] === "st" ? (st ? p[5] * st : 0) : p[5]; }
