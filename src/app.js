import { ZUTATEN, M, ABTEILUNGEN, LIGHT, SAUCE } from "./zutaten.js";
import * as L from "./logik.js";
import { gramm } from "./zuordnung.js";
import { OELE, kurz } from "./anpassen.js";

const $ = s => document.querySelector(s), app = $("#app"), dlg = $("#d");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const chf = x => (Math.round(x * 100) / 100).toFixed(2);
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const datum = s => { const [y, m, t] = String(s).split("-"); return `${+t}.${+m}.${y}`; };

// --- Speicher: nur in diesem Browser, nichts wird verschickt
const KEY = "wochenplan-v1";
let S = { p: null, wochen: {}, extra: [], tab: "woche" };
try { const a = JSON.parse(localStorage.getItem(KEY)); if (a) S = { ...S, ...a, p: a.p ? { ...structuredClone(L.STANDARD), ...a.p } : null }; } catch { /* leer */ }
let kannSpeichern = true;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { kannSpeichern = false; } };

let D, schritt = 0, entwurf = null, tauschIdx = -1;
const such = { q: "", f: [], sort: "passend", n: 40 };
const heute = new Date(), montag = plus(heute, -((heute.getDay() + 6) % 7));
let wo = heute.getDay() === 0 || heute.getDay() >= 5 ? 1 : 0; // ab Freitag direkt die nächste Woche zeigen
const mo = () => plus(montag, wo * 7), wkey = () => iso(mo());
const W = () => S.wochen[wkey()];

function toast(t) { $("#toast").textContent = t; clearTimeout(toast.t); toast.t = setTimeout(() => $("#toast").textContent = "", 2600); }
const chip = (a, v, t, on, title) => `<button class="chip" data-a="${a}" data-v="${esc(v)}" aria-pressed="${!!on}"${title ? ` title="${esc(title)}"` : ""}>${esc(t)}</button>`;
const stepper = (k, v, was) => `<span class="step"><button data-a="minus" data-v="${k}" aria-label="${was} weniger">−</button><b>${v}</b><button data-a="plus" data-v="${k}" aria-label="${was} mehr">+</button></span>`;
const nw = n => `<div class="nw vier"><span><b>${Math.round(n.kcal)}</b> kcal</span><span><b>${Math.round(n.p)} g</b> Eiweiss</span><span><b>${Math.round(n.c)} g</b> Kohlenh.</span><span><b>${Math.round(n.f)} g</b> Fett</span></div>`;
const menge = (id, g) => {
  const st = ZUTATEN[id][M.st];
  if (id === "knoblauch") return `${Math.max(1, Math.round(g / 4))} Zehe${g >= 6 ? "n" : ""}`;
  if (st) { const n = Math.round(g / st * 2) / 2; if (n >= 0.5) return `${String(n).replace(".5", "½").replace(/^0/, "")} Stk.`; }
  return g >= 1000 ? `${(g / 1000).toFixed(1)} kg` : g < 10 ? `${Math.max(0.5, Math.round(g * 2) / 2)} g` : `${Math.round(g / 5) * 5} g`;
};
const url = p => "https://www.migros.ch/de/product/" + encodeURIComponent(p[0]);
const packung = p => p[7] ? `offen, CHF ${chf(p[2] / p[5] * (p[5] >= 1000 ? 1000 : 100))} pro ${p[5] >= 1000 ? "kg" : "100 g"}` : p[6] === "st" ? `${p[5]} Stück` : p[5] >= 1000 ? `${+(p[5] / 1000).toFixed(2)} ${p[6] === "ml" ? "l" : "kg"}` : `${p[5]} ${p[6]}`;

// --- Fragebogen
const SCHRITTE = ["Budget", "Kochtage", "Ziele", "Lust auf", "Varianten", "Öl und Fett", "Lieblinge", "Küche", "Ernährung", "Mag ich nicht"], LETZT = SCHRITTE.length - 1;
const ABNEIGUNG = ["zwiebel", "knoblauch", "champignons", "tomaten", "peperoni", "zucchetti", "aubergine", "brokkoli", "blumenkohl", "spinat", "lauch", "kabis", "kuerbis", "suesskartoffel", "ruebli", "gurke", "avocado", "edamame", "erbsen", "gruenebohnen", "mais", "koriander", "ingwer", "feta", "halloumi", "huettenkaese", "magerquark", "eier", "tofu", "kichererbsen", "rotelinsen", "kidney", "thon", "lachs", "weissfisch", "crevetten", "kokosmilch", "erdnussbutter", "currypaste", "senf", "chili"];
function frage() {
  const p = entwurf, t = [
    () => ["Wie hoch ist dein Budget?", "Gilt für den ganzen Wocheneinkauf.", `<div class="reihe" style="align-items:baseline"><b class="k" style="font-size:20px">CHF</b><output class="gross" id="bw">${p.budget}</output></div>
      <input type="range" id="budget" aria-label="Budget in Franken" min="20" max="400" step="5" value="${p.budget}">
      <div class="reihe zw" style="margin-top:20px"><h3>Personen</h3>${stepper("personen", p.personen, "Personen")}</div>
      <h3 style="margin:26px 0 12px">Welche Produkte?</h3><div class="chips">${[["guenstig", "Immer das günstigste"], ["schweiz", "Fleisch und Eier aus der Schweiz"], ["bio", "Bio, wenn vorhanden"]].map(x => chip("stil", x[0], x[1], p.stil === x[0])).join("")}</div>`],
    () => ["Wann und wie viel kochst du?", "Koche einmal und iss mehrmals.", `<div class="chips">${TAGE.map((x, i) => chip("tage", i, x, p.tage[i])).join("")}</div>
      <div class="reihe zw" style="margin-top:26px"><h3>Portionen pro Person</h3>${stepper("portionen", p.portionen, "Portionen")}</div>
      <p class="hin" style="margin-top:12px">${portText(p)}</p>
      <div class="reihe zw" style="margin-top:22px"><h3>Verschiedene Gerichte pro Kochtag</h3>${stepper("mahlzeiten", p.mahlzeiten, "Gerichte")}</div>
      <p class="k" style="margin-top:14px">Zusammen ${p.tage.filter(Boolean).length * p.mahlzeiten} Gerichte und ${p.tage.filter(Boolean).length * p.mahlzeiten * L.esser(p)} Portionen pro Woche</p>
      <h3 style="margin:28px 0 12px">Wann gehst du einkaufen?</h3><div class="chips">${TAGE.map((x, i) => chip("einkauf", i, x, p.einkauf.includes(i))).join("")}</div><p class="hin" style="margin-top:12px">${einkaufText(p)}</p>`],
    () => ["Was ist dir wichtig?", "Mehrere Ziele zusammen sind möglich.", `<div class="chips">${Object.entries(L.ZIELE).map(([k, z]) => chip("ziele", k, z[0], p.ziele.includes(k), z[2])).join("")}</div>
      ${p.ziele.length ? `<p class="hin" style="margin-top:14px">${p.ziele.map(k => `<b>${L.ZIELE[k][0]}:</b> ${L.ZIELE[k][2]}`).join("<br>")}</p>` : ""}
      <h3 style="margin:28px 0 12px">Kalorien pro Portion</h3><div class="chips">${chip("kcalan", "0", "Egal", !p.kcal)}${chip("kcalan", "1", "Ziel setzen", p.kcal)}</div>
      ${p.kcal ? `<div class="reihe" style="align-items:baseline;margin-top:14px"><output id="kw" class="gross" style="font-size:44px">${p.kcal}</output><b>kcal</b></div><input type="range" id="kcal" aria-label="Kalorien pro Portion" min="400" max="1500" step="50" value="${p.kcal}"><p class="k">Ich passe Mengen und Beilagen so an, dass jede Portion möglichst genau auf dein Ziel kommt.</p>` : ""}`],
    () => ["Worauf hast du Lust?", "Was nicht markiert ist, kommt nicht vor.", `<div class="chips">${[["gefluegel", "Poulet"], ["rind", "Rind"], ["schwein", "Schwein"], ["fisch", "Fisch"], ["meer", "Crevetten"], ["vegi", "Vegetarisch"], ["vegan", "Vegan"]].map(x => chip("arten", x[0], x[1], p.arten.includes(x[0]))).join("")}</div>
      <div class="reihe zw" style="margin-top:24px"><h3>Fisch mindestens</h3>${stepper("fischMin", p.fischMin, "Fisch")}</div><div class="reihe zw" style="margin-top:14px"><h3>Fleischlos mindestens</h3>${stepper("vegiMin", p.vegiMin, "Fleischlos")}</div><p class="k" style="margin-top:12px">Anzahl Gerichte pro Woche</p>`],
    () => ["Welche Variante magst du?", "", `<h3 style="margin:0 0 12px">Gemüse</h3><div class="chips">${[["egal", "Ist mir egal"], ["frisch", "Lieber frisch"], ["tk", "Lieber tiefgekühlt"]].map(x => chip("gemuese", x[0], x[1], p.gemuese === x[0])).join("")}</div>${p.gemuese === "frisch" ? '<p class="k" style="margin-top:10px">Erbsen, Edamame und grüne Bohnen gibt es zurzeit nur tiefgekühlt.</p>' : p.gemuese === "tk" ? '<p class="k" style="margin-top:10px">Gilt, wo es das Gemüse tiefgekühlt gibt, zum Beispiel Broccoli, Blumenkohl oder Spinat.</p>' : ""}
      <h3 style="margin:28px 0 12px">Fleisch mit Knochen?</h3><div class="chips">${chip("knochen", "egal", "Ist mir egal", p.knochen === "egal")}${chip("knochen", "ohne", "Nur ohne Knochen", p.knochen === "ohne")}</div>
      <h3 style="margin:28px 0 4px">Normal oder light?</h3><p class="k">Light hat weniger Fett. Die Nährwerte der Rezepte rechnen damit.</p>${Object.keys(LIGHT).map(id => { const an = p.light.includes(id), a = ZUTATEN[id], b = ZUTATEN[LIGHT[id][0]]; return `<div style="margin-top:14px"><p style="font-weight:650;margin-bottom:6px">${LNAME[id]}</p><div class="chips">${chip("normal", id, `Normal, ${Math.round(a[M.f])} g Fett`, !an)}${chip("light", id, `Light, ${Math.round(b[M.f])} g Fett`, an)}</div></div>`; }).join("")}<p class="k" style="margin-top:12px">Fett jeweils pro 100 g</p>`],
    () => ["Wie hältst du es mit Öl?", "Betrifft nur die Zubereitung, kein Rezept fällt deswegen weg.", `<h3 style="margin-bottom:12px">Anbraten und Backen</h3><div class="chips">${[["normal", "Mit Öl"], ["wenig", "Nur halb so viel"], ["ohne", "Ganz ohne Öl"]].map(x => chip("braten", x[0], x[1], p.oel.braten === x[0])).join("")}</div>${p.oel.braten === "ohne" ? '<p class="hin" style="margin-top:12px">Bratöl und Butter streiche ich aus Zutaten, Schritten und Kalorien. Öl bleibt nur, wo es ins Dressing gehört.</p>' : ""}
      <h3 style="margin:28px 0 12px">Am liebsten</h3><div class="chips">${chip("oellieb", "", "Egal", !p.oel.lieb)}${OELE.filter(o => o !== "butter").map(o => chip("oellieb", o, kurz(o), p.oel.lieb === o)).join("")}</div>
      <h3 style="margin:28px 0 12px">Will ich gar nicht</h3><div class="chips">${OELE.map(o => chip("oelnie", o, kurz(o), p.oel.nie.includes(o))).join("")}</div><p class="k" style="margin-top:12px">Diese ersetze ich durch dein liebstes Öl oder lasse sie weg.</p>`],
    () => ["Was sind deine Lieblinge?", "Damit plane ich gut die Hälfte der Gerichte.", `<h3 style="margin-bottom:12px">Rahmsaucen mache ich mit</h3><div class="chips">${Object.keys(SAUCE).map(k => chip("sauce", k, SNAME[k], p.sauce === k)).join("")}</div>
      <h3 style="margin:28px 0 12px">Das esse ich besonders gern</h3><div class="chips">${LIEBLING.map(id => chip("lieb", id, ZUTATEN[id][M.name].replace(/ \(.*/, ""), p.lieb.includes(id))).join("")}</div><p class="k" style="margin-top:14px">Bestimmte Produkte markierst du unter «Produkte» mit dem Stern.</p>`],
    () => ["Was steht in deiner Küche?", "Ich plane nur Rezepte, die damit gehen.", `<div class="chips">${[["herd", "Herd"], ["ofen", "Backofen"], ["airfryer", "Airfryer"], ["mikrowelle", "Mikrowelle"], ["slow", "Slow Cooker"]].map(x => chip("geraete", x[0], x[1], p.geraete.includes(x[0]))).join("")}</div>`],
    () => ["Wie ernährst du dich?", "", `<div class="chips">${[["alles", "Alles"], ["pesc", "Pescetarisch"], ["vegi", "Vegetarisch"], ["vegan", "Vegan"]].map(x => chip("ernaehrung", x[0], x[1], p.ernaehrung === x[0])).join("")}</div>
      <h3 style="margin:26px 0 12px">Ohne</h3><div class="chips">${[["schwein", "Schwein"], ["rind", "Rind"], ["gefluegel", "Geflügel"], ["fisch", "Fisch"], ["meer", "Meeresfrüchte"]].map(x => chip("ohne", x[0], x[1], p.ohne.includes(x[0]))).join("")}</div>
      <h3 style="margin:26px 0 12px">Allergien und Unverträglichkeiten</h3><div class="chips">${ALLERG.map(x => chip("allergien", x[0], x[1], p.allergien.includes(x[0]))).join("")}</div>
      <p class="hin" style="margin-top:14px"><b>Bei Allergien immer die Packung lesen.</b> Angaben können fehlen oder sich ändern, und Spuren sind nicht erfasst.</p>`],
    () => ["Was magst du gar nicht?", "Rezepte damit lasse ich weg.", `<div class="chips">${ABNEIGUNG.map(id => chip("nicht", id, ZUTATEN[id][M.name].replace(/ \(.*/, ""), p.nicht.includes(id))).join("")}</div>`],
  ][schritt]();
  const n = L.alle(p).filter(r => L.erlaubt(r, p)).length, g = L.alle(p).filter(r => L.erlaubt(r, p) && L.passt(r, p)).length;
  app.innerHTML = `<div class="kopf"><div class="fort" aria-hidden="true">${SCHRITTE.map((_, i) => `<i class="${i <= schritt ? "on" : ""}"></i>`).join("")}</div><h1>${t[0]}</h1><p class="k" style="margin-top:6px">${t[1] || "&nbsp;"}</p></div>
    <div class="pad">${t[2]}<p class="k" style="margin:26px 0 12px">${n ? `${g} von ${L.ALLE.length} Rezepten passen genau` + (g < 4 ? ". Das ist wenig, ich nehme dann die ähnlichsten dazu." : "") : "Kein Rezept passt zu dieser Kombination. Bitte lockere etwas."}</p>
    <div class="reihe">${schritt || S.p ? `<button class="btn hell" data-a="zurueck" style="flex:none">${schritt ? "Zurück" : "Abbrechen"}</button>` : ""}<button class="btn voll" data-a="weiter" ${schritt === 1 && !p.tage.some(Boolean) || (schritt === LETZT && !n) ? "disabled" : ""}>${schritt === LETZT ? "Woche planen" : "Weiter"}</button></div></div>`;
  $("nav").hidden = true;
}
const SNAME = { rahm: "Halbrahm", huettenkaese: "Hüttenkäse", magerquark: "Magerquark", joghurt: "Joghurt" };
const LIEBLING = ["huettenkaese", "magerquark", "pouletbrust", "pouletgeschn", "rindshack", "rindsgeschn", "schweinsgeschn", "lachs", "weissfisch", "thon", "crevetten", "eier", "tofu", "feta", "halloumi", "reis", "teigwaren", "linsenpasta", "kartoffeln", "suesskartoffel", "gnocchi", "couscous", "quinoa", "reisnudeln", "rotelinsen", "kichererbsen", "kidney", "brokkoli", "zucchetti", "spinat", "champignons", "peperoni", "blumenkohl", "avocado"];
const bisTag = (a, b) => a === b ? TAGE[a] : `${TAGE[a]} bis ${TAGE[b]}`;
function einkaufText(p) {
  const e = [...p.einkauf].sort((a, b) => a - b), k = p.tage.map((x, i) => x ? i : -1).filter(i => i >= 0);
  if (!e.length) return "Keine Auswahl heisst: ein grosser Einkauf für die ganze Woche.";
  const t = L.touren(p, k);
  return t.liste.map((d, i) => { const x = k.filter((_, j) => t.von[j] === i); return `<b>${TAGE[(d + 7) % 7]}${d < 0 ? " der Vorwoche" : ""}:</b> für ${bisTag(x[0], x[x.length - 1])}`; }).join("<br>");
}
const LNAME = { rindshack: "Rindshackfleisch", feta: "Feta", milch: "Milch", joghurt: "Naturjoghurt" };
const leute = n => n === 1 ? "1 Person" : n + " Personen";
const portText = p => p.portionen === 1 ? "Du isst alles am Kochtag. Mit 2 Portionen hast du gleich das Essen für den nächsten Mittag." :
  `Für ${leute(p.personen)} kommen ${L.esser(p)} Portionen in den Topf: am Kochabend essen, ${p.portionen === 2 ? "am nächsten Mittag aufwärmen" : `dann noch ${p.portionen - 1} Mal aufwärmen`}. Ich nehme nur Gerichte, die sich dafür eignen.`;
const ALLERG = [["G", "Gluten"], ["M", "Milch"], ["E", "Ei"], ["N", "Nüsse"], ["P", "Erdnüsse"], ["S", "Soja"], ["F", "Fisch"], ["K", "Krebstiere"], ["Z", "Sesam"], ["L", "Sellerie"], ["T", "Senf"], ["U", "Sulfite"]];

// --- Wochenplan
const slots = () => { const o = []; S.p.tage.forEach((an, i) => { if (an) for (let m = 0; m < S.p.mahlzeiten; m++) o.push({ i, m }); }); return o; };
function plane(neu) {
  const sl = slots(), alt = W(), fix = {};
  if (neu && alt) sl.forEach((s, i) => { const a = alt.tage.find(t => t.i === s.i && t.m === s.m); if (a && a.fix && L.rezept(a.id) && L.erlaubt(L.rezept(a.id, S.p), S.p)) fix[i] = a.id; });
  const x = L.planen(D, S.p, sl.length, { fix, tage: sl.map(s => s.i), meiden: Object.values(S.wochen).flatMap(w => w.tage.filter(t => !t.fix).map(t => t.id)) });
  S.wochen[wkey()] = { tage: sl.map((s, i) => ({ ...s, id: x.plan[i], fix: !!fix[i] })).filter(t => t.id), kaufen: alt ? alt.kaufen : {}, ab: {}, ausserhalb: x.ausserhalb };
  for (const k of Object.keys(S.wochen).sort().slice(0, -6)) delete S.wochen[k];
  save();
}
const ids = () => W().tage.map(t => t.id), tageIdx = () => W().tage.map(t => t.i);
const K = () => L.korb(D, ids(), S.p, W().kaufen, tageIdx());
const tdat = d => plus(mo(), d);
// Nächster anstehender Einkauf dieser Woche
const naechste = k => { const i = k.touren.findIndex(d => d === null || iso(tdat(d)) >= iso(heute)); return i < 0 ? k.touren.length - 1 : i; };
let tourSel = null;
const tourText = d => `${TAGE[(d + 7) % 7]} ${tdat(d).getDate()}.${tdat(d).getMonth() + 1}.`;
const extraSumme = () => S.extra.reduce((s, e) => { const p = D.produkte.find(q => q[0] === e.id); return s + (p ? p[2] * e.n : 0); }, 0);
const segment = () => `<div class="seg" role="group" aria-label="Woche">${["Diese Woche", "Nächste Woche"].map((t, i) => `<button data-a="wo" data-v="${i}" aria-pressed="${wo === i}">${t}</button>`).join("")}</div>`;
function kopfGeld(titel) {
  const k = K(), t = k.total + extraSumme(), b = S.p.budget, zu = t > b;
  return { k, html: `<div class="kopf"><div class="reihe zw wrap">${segment()}<small class="k">${mo().getDate()}.${mo().getMonth() + 1}. – ${plus(mo(), 6).getDate()}.${plus(mo(), 6).getMonth() + 1}.</small></div>
    <h1 style="margin-top:18px;font-size:20px">${titel}</h1><div class="reihe" style="align-items:baseline;margin-top:4px"><b style="font-size:20px">CHF</b><span class="gross">${chf(t)}</span></div>
    <div class="bal ${zu ? "zu" : ""}"><i style="width:${Math.min(100, t / b * 100)}%"></i></div><p style="margin-top:8px;font-weight:650">${zu ? `CHF ${chf(t - b)} über deinem Budget von ${b}` : `Budget ${b}, es bleiben CHF ${chf(b - t)}`}</p>` };
}
function woche() {
  if (!W()) { app.innerHTML = `<div class="kopf">${segment()}<h1 style="margin:22px 0 16px">Für diese Woche ist noch nichts geplant</h1><div class="reihe wrap"><button class="btn" data-a="plan">Woche planen</button><button class="btn hell" data-a="aendern" data-v="0">Vorgaben ändern</button></div></div>`; return; }
  const h = kopfGeld("Einkauf für " + W().tage.length + (W().tage.length === 1 ? " Gericht, " : " Gerichte, ") + W().tage.length * L.esser(S.p) + " Portionen"), w = W(), al = w.tage.map(t => L.werte(L.rezept(t.id, S.p), S.p)), d = {};
  for (const k of ["kcal", "p", "c", "f"]) d[k] = al.reduce((s, x) => s + x[k], 0) / (al.length || 1);
  const aussen = S.p.ziele.length || S.p.kcal ? w.tage.filter(t => !L.passt(L.rezept(t.id, S.p), S.p)).length : 0;
  const ueber = h.k.total + extraSumme() > S.p.budget;
  app.innerHTML = h.html + `<div class="reihe" style="margin-top:14px"><button class="btn" data-a="neu">Neu planen</button><button class="btn hell" data-a="tab" data-v="liste">Einkaufsliste</button></div><button class="link" style="min-height:44px;margin-top:8px;font-size:15px" data-a="reset">Zurücksetzen</button></div>
    <div class="pad" style="padding-bottom:4px"><p class="k" style="margin-bottom:4px">Durchschnitt pro Portion</p>${nw(d)}
    ${aussen ? `<p class="hin" style="margin-top:12px">${aussen === 1 ? "Ein Gericht erfüllt" : aussen + " Gerichte erfüllen"} nicht genau alle Ziele (Kalorien inbegriffen), weil zu wenige Rezepte passen.</p>` : ""}
    ${ueber ? `<p class="hin" style="margin-top:12px">Mit diesen Vorgaben liege ich über dem Budget. Am meisten bringt es, «Möglichst günstig» zu wählen oder teure Gerichte zu tauschen.</p>` : ""}</div>` +
    w.tage.map((t, i) => { const r = L.rezept(t.id, S.p), x = plus(mo(), t.i), z1 = !i || w.tage[i - 1].i !== t.i; return `<article class="tag"><div class="dat">${z1 ? `${TAGE[t.i]}<b>${x.getDate()}</b>` : ""}</div><div>
      <button data-a="rezept" data-v="${r.id}" style="display:block;width:100%"><h3 style="font-size:19px">${esc(r.name)}</h3><p class="k" style="margin:3px 0 7px">${esc(r.info)}</p>${nw(al[i])}</button>
      <p class="reihe wrap" style="margin-top:8px;gap:6px"><span class="mini">${r.min >= 120 ? Math.round(r.min / 60) + " Std." : r.min + " Min."}</span>${r.weg.length + r.neu.length ? '<span class="mini">angepasst</span>' : ""}<span class="mini">etwa CHF ${chf(L.preisPortion(D, r, S.p))} pro Portion</span>${h.k.touren.length > 1 ? `<span class="mini">Einkauf ${tourText(h.k.touren[h.k.von[i]])}</span>` : ""}</p>${S.p.portionen > 1 ? `<p style="margin-top:8px;font-size:15px;font-weight:650">${S.p.portionen === 2 ? `Reicht auch für ${TAGE[(t.i + 1) % 7]} Mittag` : `Reicht für ${S.p.portionen - 1} weitere Mahlzeiten`}</p>` : ""}
      <div class="sts"><button data-a="tausch" data-v="${i}">Tauschen</button><button data-a="fix" data-v="${i}" aria-pressed="${t.fix}">${t.fix ? "Behalten ✓" : "Behalten"}</button></div></div></article>`; }).join("") +
    `<p class="pad k">«Neu planen» ersetzt alles, was nicht auf «Behalten» steht. Der Preis pro Portion ist anteilig, oben steht der ganze Einkauf mit vollen Packungen.</p>`;
}

// --- Einkaufsliste
function gruppen(k, tour) {
  const g = {}, abt = z => { const a = ZUTATEN[z.id][M.abt], b = z.w && z.w.k.q[16]; return b === 6 ? "Tiefkühl" : b === 2 ? "Früchte & Gemüse" : a; };
  for (const z of k.zeilen) if (tour == null || z.tour === tour) (g[abt(z)] ||= []).push(z);
  return ABTEILUNGEN.filter(a => g[a]).map(a => [a, g[a].sort((x, y) => ZUTATEN[x.id][M.name].localeCompare(ZUTATEN[y.id][M.name], "de"))]);
}
const kaufText = w => w.k.lose ? `ca. ${w.g >= 1000 ? (w.g / 1000).toFixed(1) + " kg" : Math.round(w.g / 10) * 10 + " g"} abwägen` : `${w.n} × ${packung(w.k.q)}`;
function liste() {
  if (!W()) return woche();
  const k = K(), w = W(), mehr = k.touren.length > 1, nt = naechste(k), t = tourSel != null && tourSel < k.touren.length ? tourSel : nt, ex = t === nt ? S.extra : [];
  const key = z => z.tour ? z.tour + ":" + z.id : z.id, meine = k.zeilen.filter(z => z.tour === t), off = [...meine.map(key), ...ex.map(e => "x" + e.id)].filter(id => !w.ab[id]).length;
  const fuer = w.tage.filter((_, i) => k.von[i] === t).map(x => x.i), summe = k.summen[t] + (t === nt ? extraSumme() : 0), ganz = k.total + extraSumme();
  const h = { k, html: mehr ? `<div class="kopf"><div class="reihe zw wrap">${segment()}</div><div class="reihe" style="margin-top:14px;overflow-x:auto">${k.touren.map((d, i) => `<button class="btn ${i === t ? "" : "hell"}" style="flex:none;min-height:54px;line-height:1.2" data-a="tour" data-v="${i}" aria-pressed="${i === t}">Einkauf ${tourText(d)}</button>`).join("")}</div>
    <h1 style="margin-top:18px;font-size:20px">Für die Gerichte von ${bisTag(fuer[0], fuer[fuer.length - 1])}</h1><div class="reihe" style="align-items:baseline;margin-top:4px"><b style="font-size:20px">CHF</b><span class="gross">${chf(summe)}</span></div>
    <p style="margin-top:8px;font-weight:650">Ganze Woche CHF ${chf(ganz)}, Budget ${S.p.budget}</p>` : kopfGeld("Deine Einkaufsliste").html };
  app.innerHTML = h.html + `<div class="reihe zw" style="margin-top:14px"><b>${off ? off + " offen" : "Alles im Wagen"}</b><button class="btn hell" data-a="kopieren">Liste kopieren</button></div></div>` +
    (meine.length ? "" : `<p class="pad">Für diesen Einkauf brauchst du nichts, alles ist schon im Haus.</p>`) + gruppen(h.k, t).map(([a, l]) => `<h2 class="abt">${a}</h2>` + l.map(z => { const q = z.w && z.w.k.q; return `<div class="z ${w.ab[key(z)] ? "ab" : ""}"><button class="hk" role="checkbox" aria-checked="${!!w.ab[key(z)]}" aria-label="${esc(ZUTATEN[z.id][M.name])} im Wagen" data-a="ab" data-v="${key(z)}">${w.ab[key(z)] ? "✓" : ""}</button>
      <div><h3>${esc(ZUTATEN[z.id][M.name])}</h3>${q ? `<p style="font-size:15px">${esc(q[1])}</p><p class="k">${kaufText(z.w)}, du brauchst ${menge(z.id, z.need)}</p>${q[3] ? `<span class="mini akt">Aktion bis ${datum(q[4])}</span> ` : ""}<button class="link" data-a="wahl" data-v="${z.id}">Anderes Produkt</button>` : `<p class="k">Kein passendes Produkt gefunden, du brauchst ${menge(z.id, z.need)}</p>`}</div><div class="pr">${z.w ? chf(z.w.chf) : "?"}</div></div>`; }).join("")).join("") +
    (ex.length ? `<h2 class="abt">Zusätzlich</h2>` + ex.map(e => { const p = D.produkte.find(q => q[0] === e.id), id = "x" + e.id; if (!p) return ""; return `<div class="z ${w.ab[id] ? "ab" : ""}"><button class="hk" role="checkbox" aria-checked="${!!w.ab[id]}" aria-label="${esc(p[1])} im Wagen" data-a="ab" data-v="${id}">${w.ab[id] ? "✓" : ""}</button><div><h3>${esc(p[1])}</h3><p class="k">${e.n} × ${packung(p)}</p><button class="link" data-a="extraweg" data-v="${e.id}">Entfernen</button></div><div class="pr">${chf(p[2] * e.n)}</div></div>`; }).join("") : "") +
    (!h.k.vorrat.some(z => z.tour === t) ? "" : `<h2 class="abt">Hast du das zu Hause?</h2><p class="k" style="padding:0 18px 12px">Vorräte sind nicht im Total. Tippe an, was fehlt.</p><div class="chips" style="padding:0 18px 8px">${h.k.vorrat.filter(z => z.tour === t).map(z => chip("kaufen", z.id, ZUTATEN[z.id][M.name] + (z.w ? ` ${chf(z.w.chf)}` : ""), w.kaufen[z.id])).join("")}</div>`) + `${mehr ? `<p class="pad k" style="padding-bottom:0">Haltbares vom ersten Einkauf rechne ich beim nächsten an. Frisches Fleisch und Kräuter kaufst du jedes Mal neu.</p>` : ""}
    <p class="pad k">Preise vom ${datum(D.stand)}, nationales Filialsortiment. In deiner Filiale können sie abweichen, bei offener Ware rechnet die Waage.</p>`;
}
function textliste() {
  const k = K(), nt = naechste(k), t = tourSel != null && tourSel < k.touren.length ? tourSel : nt, ex = t === nt ? S.extra : [];
  return (k.touren.length > 1 ? "Einkauf " + tourText(k.touren[t]) + "\n\n" : "") + gruppen(k, t).map(([a, l]) => a + "\n" + l.map(z => `- ${ZUTATEN[z.id][M.name]}: ${z.w ? `${z.w.k.q[1]}, ${kaufText(z.w)}, CHF ${chf(z.w.chf)}` : menge(z.id, z.need)}`).join("\n")).join("\n\n") +
    (ex.length ? "\n\nZusätzlich\n" + ex.map(e => { const p = D.produkte.find(q => q[0] === e.id); return p ? `- ${e.n} × ${p[1]}, CHF ${chf(p[2] * e.n)}` : ""; }).join("\n") : "") + `\n\nTotal CHF ${chf(k.summen[t] + (t === nt ? extraSumme() : 0))}`;
}

// --- Produktsuche
const F = {
  lieb: ["Lieblinge", p => S.p.liebProd.includes(p[0])],
  protein: ["High Protein", p => p[11] >= 10 && p[11] * 4 / (p[10] || 1) >= 0.25], lowcarb: ["Low Carb", p => p[12] != null && p[12] <= 5], highcarb: ["High Carb", p => p[12] >= 45],
  fett: ["Wenig Fett", p => p[13] != null && p[13] <= 3], kcal: ["Unter 100 kcal", p => p[10] != null && p[10] <= 100], ballast: ["Ballaststoffe", p => p[14] >= 6],
  fleisch: ["Fleisch", p => p[16] === 3 && !FISCH.test(p[1])], fisch: ["Fisch", p => [3, 4, 6].includes(p[16]) && FISCH.test(p[1])], vegan: ["Vegan", p => /vegan|plant-based|v-love/i.test(p[1])],
  aktion: ["Aktion", p => p[3] > 0], bio: ["Bio", p => p[8]], schweiz: ["Schweiz", p => p[9]],
};
const KNOCHEN = /schenkel(?!.?steak)|flügel|wings|kotelett|ribs|rippli|haxe|gnagi|t-bone|ossobuco|gigot|racks?\b|(poulet|güggeli).*(ganz|bratbeutel)/i;
const FISCH = /fisch|lachs|thon|forelle|crevett|garnel|kabeljau|dorsch|pangasius|seelachs|goldbutt|kliesche|sardin|sardell|makrel|muschel|calamar|felchen|zander|egli|surimi/i;
const jeFr = p => p[11] && p[5] && p[6] !== "st" ? p[11] * p[5] / 100 / p[2] : 0, grund = p => p[5] && p[6] !== "st" ? p[2] / p[5] * 100 : 999;
function finde() {
  const w = such.q.toLowerCase().split(/\s+/).filter(Boolean);
  let l = D.produkte.filter(p => { const n = p[1].toLowerCase(); return w.every(x => n.includes(x)) && such.f.every(f => F[f][1](p)) && !(S.p.knochen === "ohne" && [3, 6].includes(p[16]) && KNOCHEN.test(p[1])) && !S.p.allergien.some(a => p[15].includes(a)); });
  const s = { passend: null, preis: (a, b) => a[2] - b[2], grund: (a, b) => grund(a) - grund(b), eiweiss: (a, b) => (b[11] || 0) - (a[11] || 0), jefr: (a, b) => jeFr(b) - jeFr(a), kcal: (a, b) => (a[10] ?? 9999) - (b[10] ?? 9999) }[such.sort];
  if (s) l.sort(s); else if (w[0]) l.sort((a, b) => b[1].toLowerCase().split(/\s/).some(x => x.startsWith(w[0])) - a[1].toLowerCase().split(/\s/).some(x => x.startsWith(w[0])));
  return l;
}
const pzeile = p => `<div class="z" style="grid-template-columns:1fr auto"><div><a class="link" style="font-size:16px;text-decoration-color:var(--line)" href="${url(p)}" target="_blank" rel="noopener">${esc(p[1])}</a><p class="k">${packung(p)}${p[6] !== "st" && p[5] && !p[7] ? `, ${chf(grund(p))} pro 100 ${p[6]}` : ""}</p>
  ${p[10] != null ? `<p class="nw" style="gap:9px"><span><b>${Math.round(p[10])}</b> kcal</span><span><b>${p[11] ?? "?"}</b> E</span><span><b>${p[12] ?? "?"}</b> KH</span><span><b>${p[13] ?? "?"}</b> F</span>${p[17] ? "<span>Richtwerte</span>" : ""}</p>` : `<p class="k">Keine Nährwerte angegeben</p>`}
  <p class="reihe wrap" style="gap:6px;margin-top:5px">${p[3] ? `<span class="mini akt">Aktion bis ${datum(p[4])}, statt ${chf(p[3])}</span>` : ""}${p[8] ? '<span class="mini">Bio</span>' : ""}${p[9] ? '<span class="mini">Schweiz</span>' : ""}${such.sort === "jefr" && jeFr(p) ? `<span class="mini">${Math.round(jeFr(p))} g Eiweiss pro Franken</span>` : ""}</p></div>
  <div style="text-align:right"><div class="pr">${chf(p[2])}</div><button class="chip" style="margin-top:8px" data-a="dazu" data-v="${p[0]}" aria-label="${esc(p[1])} auf die Liste">${(S.extra.find(e => e.id === p[0]) || {}).n ? S.extra.find(e => e.id === p[0]).n + " ✓" : "+ Liste"}</button><button class="chip" style="margin:8px 0 0 6px;font-size:20px" data-a="stern" data-v="${p[0]}" aria-pressed="${S.p.liebProd.includes(p[0])}" aria-label="${esc(p[1])} als Liebling">${S.p.liebProd.includes(p[0]) ? "★" : "☆"}</button></div></div>`;
function treffer() {
  const l = finde();
  $("#tr").innerHTML = `<div class="reihe zw" style="padding:4px 18px 10px"><b>${l.length} Produkte</b><select id="sort" aria-label="Sortieren">${[["passend", "Beste Treffer"], ["preis", "Preis"], ["grund", "Preis pro 100 g"], ["eiweiss", "Am meisten Eiweiss"], ["jefr", "Eiweiss pro Franken"], ["kcal", "Wenigste Kalorien"]].map(x => `<option value="${x[0]}" ${such.sort === x[0] ? "selected" : ""}>${x[1]}</option>`).join("")}</select></div>` +
    l.slice(0, such.n).map(pzeile).join("") + (l.length > such.n ? `<div class="pad"><button class="btn hell voll" data-a="mehr">Mehr anzeigen</button></div>` : "") +
    `<p class="pad k">Nährwerte pro 100 g oder 100 ml: E Eiweiss, KH Kohlenhydrate, F Fett. Die Suche umfasst ${D.produkte.length} Lebensmittel, nicht das ganze Sortiment.${such.q ? ` <a class="link" target="_blank" rel="noopener" href="https://www.migros.ch/de/search?query=${encodeURIComponent(such.q)}">Auf migros.ch weitersuchen</a>` : ""}</p>`;
}
function produkte() {
  app.innerHTML = `<div class="kopf"><h1>Produkte suchen</h1><p class="k" style="margin:6px 0 14px">Preise vom ${datum(D.stand)}</p><input type="search" id="q" placeholder="z. B. Poulet, Skyr, Reis" aria-label="Produkt suchen" value="${esc(such.q)}" autocomplete="off"></div>
    <div class="chips" style="padding:16px 18px">${Object.entries(F).map(([k, f]) => chip("filter", k, f[0], such.f.includes(k))).join("")}</div><div id="tr"></div>`;
  treffer();
}

// --- Profil
function profil() {
  const p = S.p, art = { gefluegel: "Poulet", rind: "Rind", schwein: "Schwein", fisch: "Fisch", meer: "Crevetten", vegi: "Vegetarisch", vegan: "Vegan" };
  const z = [["Budget", `CHF ${p.budget} für ${p.personen} ${p.personen === 1 ? "Person" : "Personen"}, ${{ guenstig: "günstigste Produkte", bio: "Bio bevorzugt", schweiz: "Schweizer Fleisch und Eier bevorzugt" }[p.stil]}`], ["Kochtage", TAGE.filter((_, i) => p.tage[i]).join(", ") + `, ${p.portionen === 1 ? "1 Portion" : p.portionen + " Portionen"} pro Person` + (p.mahlzeiten > 1 ? `, je ${p.mahlzeiten} Gerichte` : "") + (p.einkauf.length ? ". Einkauf: " + [...p.einkauf].sort().map(i => TAGE[i]).join(", ") : "")], ["Ziele", (p.ziele.map(k => L.ZIELE[k][0]).join(", ") || "Keine") + (p.kcal ? `, ${p.kcal} kcal pro Portion` : "")], ["Lust auf", p.arten.map(a => art[a]).join(", ") + (p.fischMin ? `, mindestens ${p.fischMin}× Fisch` : "") + (p.vegiMin ? `, mindestens ${p.vegiMin}× fleischlos` : "")], ["Varianten", `Gemüse ${{ egal: "egal", frisch: "lieber frisch", tk: "lieber tiefgekühlt" }[p.gemuese]}` + (p.knochen === "ohne" ? ", Fleisch ohne Knochen" : "") + (p.light.length ? ", light: " + p.light.map(k => LNAME[k]).join(", ") : "")], ["Öl und Fett", `Anbraten ${{ normal: "mit Öl", wenig: "mit wenig Öl", ohne: "ohne Öl" }[p.oel.braten]}` + (p.oel.lieb ? `, am liebsten ${kurz(p.oel.lieb)}` : "") + (p.oel.nie.length ? `, nie ${p.oel.nie.map(kurz).join(", ")}` : "")], ["Lieblinge", `Rahmsaucen mit ${SNAME[p.sauce]}` + (p.lieb.length ? ", " + p.lieb.map(i => ZUTATEN[i][M.name]).join(", ") : "") + (p.liebProd.length ? `, ${p.liebProd.length} ${p.liebProd.length === 1 ? "Produkt" : "Produkte"} mit Stern` : "")], ["Küche", p.geraete.map(g => ({ herd: "Herd", ofen: "Backofen", airfryer: "Airfryer", mikrowelle: "Mikrowelle", slow: "Slow Cooker" }[g])).join(", ") || "Nichts"], ["Ernährung", { alles: "Alles", pesc: "Pescetarisch", vegi: "Vegetarisch", vegan: "Vegan" }[p.ernaehrung] + (p.ohne.length ? ", ohne " + p.ohne.map(o => ({ schwein: "Schwein", rind: "Rind", gefluegel: "Geflügel", fisch: "Fisch", meer: "Meeresfrüchte" }[o])).join(", ") : "") + (p.allergien.length ? ". Allergien: " + p.allergien.map(a => ALLERG.find(x => x[0] === a)[1]).join(", ") : "")], ["Mag ich nicht", p.nicht.map(i => ZUTATEN[i][M.name]).join(", ") || "Nichts"]];
  const alt = Math.floor((new Date(iso(heute)) - new Date(D.stand)) / 864e5);
  app.innerHTML = `<div class="kopf"><h1>Deine Vorgaben</h1><p class="k" style="margin-top:6px">Gespeichert nur auf diesem Gerät</p></div>` + z.map((x, i) => `<button data-a="aendern" data-v="${i}" class="z" style="width:100%;grid-template-columns:1fr auto"><span><h3>${x[0]}</h3><span class="k">${esc(x[1])}</span></span><b class="link">Ändern</b></button>`).join("") +
    `<div class="pad"><section><h2>Preise</h2><p>Stand ${datum(D.stand)}, ${D.produkte.length} Produkte aus dem Filialsortiment der Migros.${alt > 9 ? ` <b>Das ist ${alt} Tage alt, rechne mit Abweichungen.</b>` : ""}</p></section>
    <section><h2>Datenschutz</h2><p>Deine Angaben, Pläne und Listen bleiben im Speicher dieses Browsers. Die App hat kein Konto, kein Tracking und schickt nichts davon weg. Auf einem anderen Gerät beginnst du neu.${kannSpeichern ? "" : " <b>Dieser Browser erlaubt gerade kein Speichern.</b>"}</p></section>
    <section><h2>Gut zu wissen</h2><p>${L.ALLE.length} Rezepte, alle selbst formuliert. Nährwerte sind Richtwerte aus den rohen Zutaten. Die App ist privat gebaut und steht in keiner Verbindung zur Migros.</p></section><button class="btn hell voll" data-a="loeschen">Alle Angaben löschen</button></div>`;
}

// --- Fenster
function oeffnen(titel, sub, html) { dlg.innerHTML = `<div class="dk"><div><h2>${titel}</h2><p class="k" style="color:#4a4215">${sub}</p></div><button class="x" data-a="zu" aria-label="Schliessen">✕</button></div><div class="pad">${html}</div>`; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; }
function rezeptDlg(id) {
  const r = L.rezept(id, S.p), q = L.portion(r, S.p), n = q.n, f = L.esser(S.p), l = a => a.map(x => esc(kurz(x))).join(", ");
  const hin = [r.weg.length ? `<b>Weggelassen:</b> ${l(r.weg)}. Im Text durchgestrichen.` : "", r.neu.length ? `<b>Ersetzt:</b> ${r.neu.map(x => `${esc(kurz(x[0]))} durch ${esc(kurz(x[1]))}`).join(", ")}.` : ""].filter(Boolean).join("<br>");
  oeffnen(esc(r.name), `${r.min >= 120 ? Math.round(r.min / 60) + " Stunden" : r.min + " Minuten"}, für ${leute(S.p.personen)}${S.p.portionen > 1 ? `, ${L.esser(S.p)} Portionen` : ""}`, `<section><p class="k" style="margin-bottom:4px">Pro Portion</p>${nw(n)}<p class="k">${Math.round(n.b)} g Ballaststoffe</p>${hin ? `<p class="hin" style="margin-top:12px">${hin}</p>` : ""}</section><section><h2>Zutaten</h2><dl class="zut">${Object.keys(q.z).map(z => `<dt>${menge(z, q.z[z] * f)}</dt><dd>${esc(ZUTATEN[z][M.name])}</dd>`).join("")}<dt></dt><dd class="k">Salz und Pfeffer nach Geschmack</dd></dl></section><section><h2>Zubereitung</h2><ol>${r.schritte.map(s => `<li>${esc(s).replace(/~([^~]+)~/g, "<s>$1</s>")}</li>`).join("")}</ol>${r.tipps.map(x => `<p class="hin" style="margin-top:12px">${esc(x)}</p>`).join("")}</section>${S.p.portionen > 1 ? `<section><h2>Für später</h2><p>Restliche Portionen gleich abfüllen, innert 2 Stunden in den Kühlschrank stellen und beim Essen gut durchwärmen, bis es dampft.${S.p.portionen > 2 ? " Was du nicht in 2 Tagen isst, besser einfrieren." : ""}</p></section>` : ""}`);
}
function tauschDlg(i) {
  tauschIdx = i; tauschL = L.alternativen(D, S.p, ids(), i, tageIdx());
  oeffnen("Gericht tauschen", "Statt " + esc(L.rezept(W().tage[i].id, S.p).name), tauschL.length ? `<input type="search" id="tq" placeholder="${tauschL.length} Gerichte durchsuchen" aria-label="Gerichte durchsuchen" autocomplete="off"><div id="tl"></div>` : `<p>Keine weiteren Gerichte passen zu deinen Vorgaben.</p>`);
  if (tauschL.length) tauschListe("");
}
let tauschL = [];
function tauschListe(q) {
  const w = q.toLowerCase().split(/\s+/).filter(Boolean), l = tauschL.filter(a => { const t = (a.r.name + " " + Object.keys(a.r.z).map(kurz).join(" ")).toLowerCase(); return w.every(x => t.includes(x)); });
  $("#tl").innerHTML = l.length ? l.map(a => { const n = L.werte(a.r, S.p); return `<button data-a="nimm" data-v="${a.r.id}" class="z" style="width:100%;padding-inline:0;grid-template-columns:1fr auto"><span><h3>${esc(a.r.name)}</h3><span class="k">${Math.round(n.kcal)} kcal, ${Math.round(n.p)} g Eiweiss, ${Math.round(n.c)} g KH, ${a.r.min} Min.${a.passt ? "" : "<br>Erfüllt nicht alle Ziele"}</span></span><span class="pr" style="color:${a.diff > 0.005 ? "var(--red)" : "var(--ok)"}">${a.diff > 0 ? "+" : "−"}${chf(Math.abs(a.diff))}</span></button>`; }).join("") : `<p style="padding:16px 0">Nichts gefunden.</p>`;
}
function wahlDlg(id) {
  const need = Math.max(...K().zeilen.filter(z => z.id === id).map(z => z.need)), l = L.kandidaten(D, id, S.p).alle.map(k => ({ k, c: L.kosten(k, need) })).sort((a, b) => a.c.chf - b.c.chf).slice(0, 25), jetzt = L.waehle(D, id, need, S.p);
  oeffnen(esc(ZUTATEN[id][M.name]), "Du brauchst " + menge(id, need), (S.p.wahl[id] ? `<button class="btn hell voll" data-a="wahlauto" data-v="${id}" style="margin-bottom:10px">Wieder automatisch wählen</button>` : "") + l.map(({ k, c }) => `<button data-a="wahlnimm" data-v="${id}|${k.q[0]}" class="z" style="width:100%;padding-inline:0;grid-template-columns:1fr auto"><span><h3>${esc(k.q[1])}${jetzt && jetzt.k.q[0] === k.q[0] ? " ✓" : ""}</h3><span class="k">${kaufText({ ...c, k })}${k.q[13] != null ? `, ${Math.round(k.q[13])} g Fett pro 100 g` : ""}${k.q[8] ? ", Bio" : ""}${k.q[9] ? ", Schweiz" : ""}${k.q[3] ? ", Aktion" : ""}</span></span><span class="pr">${chf(c.chf)}</span></button>`).join(""));
}

// --- Steuerung
const TABS = { woche: ["Woche", woche], liste: ["Einkauf", liste], produkte: ["Produkte", produkte], profil: ["Profil", profil] };
function zeig(oben) {
  if (entwurf) frage(); else {
    TABS[S.tab][1](); $("nav").hidden = false;
    $("nav div").innerHTML = Object.entries(TABS).map(([k, t]) => `<button data-a="tab" data-v="${k}" ${S.tab === k ? 'aria-current="page"' : ""}>${t[0]}</button>`).join("");
  }
  if (oben) scrollTo(0, 0);
}
const um = (a, v) => { const i = a.indexOf(v); i < 0 ? a.push(v) : a.splice(i, 1); };
const GR = { personen: [1, 10], portionen: [1, 4], mahlzeiten: [1, 2], fischMin: [0, 5], vegiMin: [0, 7] };
let loeschT = 0, vonVorne = false;
const A = {
  tab: v => { S.tab = v; save(); zeig(1); }, wo: v => { wo = +v; tourSel = null; if (!W() && S.tab === "liste") S.tab = "woche"; zeig(1); }, plan: () => { plane(); zeig(1); },
  reset: () => oeffnen("Zurücksetzen", "Was möchtest du neu starten?", `<button class="btn voll" data-a="resetwoche">Nur diese Woche leeren</button><p class="k" style="margin:8px 0 24px">Löscht Gerichte, «Behalten», Häkchen und zusätzliche Produkte. Deine Vorgaben bleiben.</p>
    <button class="btn hell voll" data-a="resetalles">Fragebogen von vorne</button><p class="k" style="margin-top:8px">Alle Vorgaben und Lieblinge starten leer. Bis du fertig bist, kannst du abbrechen und behältst alles.</p>`),
  resetwoche: () => { delete S.wochen[wkey()]; S.extra = []; tourSel = null; S.tab = "woche"; save(); dlg.close(); zeig(1); toast("Woche geleert"); },
  resetalles: () => { dlg.close(); entwurf = structuredClone(L.STANDARD); schritt = 0; vonVorne = true; zeig(1); },
  neu: () => { plane(true); zeig(1); toast("Neuer Plan erstellt"); }, rezept: rezeptDlg, tausch: v => tauschDlg(+v), zu: () => dlg.close(),
  nimm: v => { W().tage[tauschIdx] = { ...W().tage[tauschIdx], id: v, fix: true }; save(); dlg.close(); zeig(); toast("Getauscht"); },
  fix: v => { const t = W().tage[v]; t.fix = !t.fix; save(); zeig(); }, ab: v => { const w = W(); w.ab[v] ? delete w.ab[v] : w.ab[v] = 1; save(); zeig(); },
  kaufen: v => { const w = W(); w.kaufen[v] ? delete w.kaufen[v] : w.kaufen[v] = 1; save(); zeig(); }, wahl: wahlDlg,
  wahlnimm: v => { const [i, a] = v.split("|"); S.p.wahl[i] = a; save(); dlg.close(); zeig(); }, wahlauto: v => { delete S.p.wahl[v]; save(); dlg.close(); zeig(); },
  kopieren: async () => { try { await navigator.clipboard.writeText(textliste()); toast("Liste kopiert"); } catch { oeffnen("Liste", "Zum Markieren und Kopieren", `<pre style="white-space:pre-wrap;font:inherit;user-select:all">${esc(textliste())}</pre>`); } },
  dazu: v => { const e = S.extra.find(x => x.id === v); e ? e.n++ : S.extra.push({ id: v, n: 1 }); save(); treffer(); toast("Auf der Einkaufsliste"); }, extraweg: v => { S.extra = S.extra.filter(e => e.id !== v); save(); zeig(); },
  filter: v => { if (v === "lowcarb") such.f = such.f.filter(x => x !== "highcarb"); if (v === "highcarb") such.f = such.f.filter(x => x !== "lowcarb"); um(such.f, v); such.n = 40; produkte(); }, mehr: () => { such.n += 40; treffer(); },
  aendern: v => { vonVorne = false; entwurf = structuredClone(S.p); schritt = +v; zeig(1); },
  loeschen: () => { if (Date.now() - loeschT > 4000) { loeschT = Date.now(); toast("Nochmals tippen, um alles zu löschen"); return; } try { localStorage.removeItem(KEY); } catch { /* egal */ } S = { p: null, wochen: {}, extra: [], tab: "woche" }; entwurf = structuredClone(L.STANDARD); schritt = 0; zeig(1); },
  zurueck: () => { if (schritt) schritt--; else if (S.p) entwurf = null; zeig(1); },
  weiter: () => { if (schritt < LETZT) { schritt++; zeig(1); return; } S.p = entwurf; entwurf = null; S.tab = "woche"; if (vonVorne) { delete S.wochen[wkey()]; S.extra = []; vonVorne = false; } plane(true); zeig(1); },
  minus: v => { entwurf[v] = Math.max(GR[v][0], entwurf[v] - 1); zeig(); }, plus: v => { entwurf[v] = Math.min(GR[v][1], entwurf[v] + 1); zeig(); },
  kcalan: v => { entwurf.kcal = +v ? entwurf.kcal || 700 : 0; if (entwurf.kcal > 520) entwurf.ziele = entwurf.ziele.filter(x => x !== "leicht"); zeig(); }, braten: v => { entwurf.oel.braten = v; zeig(); },
  oellieb: v => { entwurf.oel.lieb = v; entwurf.oel.nie = entwurf.oel.nie.filter(x => x !== v); zeig(); }, oelnie: v => { um(entwurf.oel.nie, v); if (entwurf.oel.lieb === v) entwurf.oel.lieb = ""; zeig(); },
  tour: v => { tourSel = +v; zeig(1); }, gemuese: v => { entwurf.gemuese = v; zeig(); }, sauce: v => { entwurf.sauce = v; zeig(); }, einkauf: v => { um(entwurf.einkauf, +v); zeig(); },
  stern: v => {
    const p = S.p, i = D.produkte.findIndex(q => q[0] === v), z = Object.keys(D.zu).filter(id => D.zu[id].includes(i)), an = !p.liebProd.includes(v); um(p.liebProd, v);
    for (const id of z) { if (an) { p.wahl[id] = v; if (!p.lieb.includes(id)) p.lieb.push(id); const n = Object.keys(LIGHT).find(k => LIGHT[k][0] === id); if (n && !p.light.includes(n)) p.light.push(n); } else { if (p.wahl[id] === v) delete p.wahl[id]; p.lieb = p.lieb.filter(x => x !== id); } }
    save(); treffer(); toast(!an ? "Kein Liebling mehr" : z.length ? "Liebling, ab dem nächsten Plan dabei" : "Gemerkt. In den Rezepten kommt es nicht vor.");
  },
  knochen: v => { entwurf.knochen = v; zeig(); }, light: v => { if (!entwurf.light.includes(v)) entwurf.light.push(v); zeig(); }, normal: v => { entwurf.light = entwurf.light.filter(x => x !== v); zeig(); },
  stil: v => { entwurf.stil = v; zeig(); }, ernaehrung: v => { entwurf.ernaehrung = v; if (v === "vegan") entwurf.arten.includes("vegan") || entwurf.arten.push("vegan"); if (v === "vegi" && !entwurf.arten.includes("vegi")) entwurf.arten.push("vegi"); zeig(); },
  tage: v => { entwurf.tage[v] = entwurf.tage[v] ? 0 : 1; zeig(); },
  ziele: v => { const g = { lowcarb: "highcarb", highcarb: "lowcarb" }[v]; if (g) entwurf.ziele = entwurf.ziele.filter(x => x !== g); um(entwurf.ziele, v); if (v === "leicht" && entwurf.kcal > 520) entwurf.kcal = 0; zeig(); },
};
for (const k of ["lieb", "arten", "geraete", "ohne", "allergien", "nicht"]) A[k] = v => { um(entwurf[k], v); zeig(); };
document.addEventListener("click", e => {
  if (e.target === dlg) return dlg.close();
  const b = e.target.closest("[data-a]"); if (!b || b.disabled) return;
  const a = b.dataset.a, v = b.dataset.v; A[a](v);
  if (!dlg.open && !b.isConnected) { const n = [...document.querySelectorAll(`[data-a="${a}"]`)].find(x => x.dataset.v === v); if (n) n.focus({ preventScroll: true }); }
});
document.addEventListener("input", e => {
  const t = e.target;
  if (t.id === "budget") { entwurf.budget = +t.value; $("#bw").textContent = t.value; }
  if (t.id === "kcal") { entwurf.kcal = +t.value; $("#kw").textContent = t.value; }
  if (t.id === "tq") tauschListe(t.value);
  if (t.id === "q") { such.q = t.value; such.n = 40; treffer(); }
});
document.addEventListener("change", e => { if (e.target.id === "sort") { such.sort = e.target.value; treffer(); } if (e.target.id === "kcal") { if (entwurf.kcal > 520) entwurf.ziele = entwurf.ziele.filter(x => x !== "leicht"); zeig(); } });

if (/github\.io$/.test(location.hostname) && "serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {}); // auch ohne Empfang im Laden
try {
  const r = await fetch("daten/produkte.json", { cache: "no-cache" }); if (!r.ok) throw new Error(r.status);
  D = L.laden(await r.json(), iso(heute));
  for (const k in S.wochen) S.wochen[k].tage = S.wochen[k].tage.filter(t => L.rezept(t.id));
  if (!S.p) entwurf = structuredClone(L.STANDARD);
  zeig();
} catch (e) { $("#laedt").textContent = "Die Preise konnten nicht geladen werden. Lade die Seite bitte neu."; console.error(e); }
