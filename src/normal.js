// Macht aus einer Migros-Produktantwort eine kurze Zeile:
// [Artikelnummer, Titel, Preis, Normalpreis|0, Aktion bis|"", Menge, Einheit(g|ml|st), variabel 0/1, Bio 0/1, Schweiz 0/1,
//  kcal, Eiweiss, Kohlenhydrate, Fett, Ballaststoffe (je 100, oder null), Allergene (Kürzel), Bereich]
// Kürzel der deklarierten Allergene
export const ALLERG = [["G", "gluten|weizen"], ["K", "krebs"], ["E", "\\beier\\b|\\bei\\b"], ["F", "fisch"], ["P", "erdn[uü]ss"], ["S", "soja"], ["M", "milch|lakt"], ["N", "schalenfr|hartschal|(^|[^d])n[uü]sse|mandel|haseln|baumn|cashew|pistaz"], ["L", "sellerie"], ["T", "senf"], ["Z", "sesam"], ["U", "schwefel|sulfit"], ["B", "lupine"], ["W", "weichtier"]];
export function zeile(p) {
  const o = p.offer || {}, pr = o.price || {}, promo = o.promotionPrice || null;
  const norm = pr.effectiveValue || pr.advertisedValue || 0;
  const preis = (promo && promo.effectiveValue) || norm;
  if (!preis) return null;
  const q = String(o.quantity || "").replace(/’|'/g, "").replace(",", ".").toLowerCase();
  let menge = 0, e = "g", m;
  const F = { g: 1, kg: 1000, ml: 1, cl: 10, dl: 100, l: 1000, liter: 1000 };
  if ((m = q.match(/(\d+)\s*x\s*([\d.]+)\s*(kg|g|ml|cl|dl|l)\b/))) { menge = m[1] * m[2] * F[m[3]]; e = /g/.test(m[3]) ? "g" : "ml"; }
  else if ((m = q.match(/([\d.]+)\s*(kg|g|ml|cl|dl|liter|l)\b/))) { menge = m[1] * F[m[2]]; e = /g/.test(m[2]) ? "g" : "ml"; }
  else if ((m = q.match(/(\d+)\s*(er|stk|stück|st|pièce|bund|x)/)) || (m = q.match(/^(\d+)$/))) { menge = +m[1]; e = "st"; }
  else if (/kg/.test(q)) menge = 1000;
  // «per kg» und Frischfleisch «100 g» werden abgewogen
  const lose = o.isVariableWeight || /^(per|pro)?\s*kg$/.test(q) || (/^100\s*g$/.test(q) && ((p.breadcrumb || [])[1] || {}).name !== "Charcuterie" && ((p.breadcrumb || [])[0] || {}).name === "Fleisch & Fisch");
  // Fehlt das Gewicht, lässt es sich aus dem Grundpreis ableiten.
  const up = (promo && promo.unitPrice) || pr.unitPrice;
  if ((!menge || e === "st") && up && up.value > 0 && (m = String(up.unit).toLowerCase().match(/^(\d*)\s*(kg|g|ml|l)$/))) {
    menge = Math.round(preis / up.value * (m[1] || 1) * F[m[2]]); e = /g/.test(m[2]) ? "g" : "ml";
  }
  const pi = p.productInformation || {}, mi = pi.mainInformation || {};
  const pic = (o.pictos || []).map(x => x.type + "|" + x.description).join(" ");
  const lab = (mi.labels || []).map(l => l.name).join(" ");
  const ni = pi.nutrientsInformation || {}, t = ni.nutrientsTableV2 || ni.nutrientsTable || {};
  const kopf = t.headers && t.headers[0] ? (t.headers[0].value || t.headers[0]) : "";
  const n = [null, null, null, null, null];
  if (/^100\s*(g|ml)/i.test(kopf)) for (const r of t.rows || []) {
    const v = String((r.values || [])[0] || "").replace(",", "."), l = r.label || "";
    if (/energie/i.test(l)) { const k = v.match(/([\d.]+)\s*kcal/i); if (k) n[0] = +k[1]; continue; }
    const g = v.match(/([\d.]+)\s*g/); if (!g) continue;
    const i = /^eiweiss|protein/i.test(l) ? 1 : /^kohlenhydrate/i.test(l) ? 2 : /^fett/i.test(l) ? 3 : /ballast/i.test(l) ? 4 : -1;
    if (i > 0) n[i] = +g[1];
  }
  const at = JSON.stringify(mi.allergens || "").toLowerCase();
  const allerg = ALLERG.filter(a => new RegExp(a[1]).test(at)).map(a => a[0]).join("");
  const bis = promo && o.promotionDateRange ? o.promotionDateRange.endDate || "" : "";
  const titel = String(p.title || p.name || "").replace(/\s*·\s*/g, " ").trim();
  return [p.migrosId, titel, preis, promo && norm > preis ? norm : 0, bis, menge, e, lose ? 1 : 0,
    /\bBIO\b/i.test(pic) || /\bbio\b|demeter|knospe/i.test(lab + " " + titel) ? 1 : 0, /Schweiz/.test(pic) ? 1 : 0, ...n, allerg,
    ((p.breadcrumb || [])[0] || {}).name || ""];
}
