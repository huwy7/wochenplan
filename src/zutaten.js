// Zutaten: id: [Name, Suchwort bei Migros, muss passen, darf nicht passen, Abteilung,
//   kcal, Eiweiss, Kohlenhydrate, Fett, Ballaststoffe (je 100 g roh/trocken), Gramm pro Stück (0 = nach Gewicht), Merkmale]
// Merkmale: gefluegel rind schwein fisch meer milch ei honig | gluten nuss erdnuss soja sesam sellerie senf sulfit krebs weich | vorrat
// Mehrere Suchwörter sind mit | getrennt. "lose" = nach Gewicht verkauft.
const FG = "Früchte & Gemüse", FL = "Fleisch & Fisch", MI = "Milch & Eier", VO = "Vorrat", TK = "Tiefkühl", BR = "Brot", GW = "Gewürze & Öl", VE = "Tofu & Vegi";
export const ZUTATEN = {
  // Fleisch
  pouletbrust: ["Pouletbrust", "pouletschnitzel", "poulet ?-?(schnitzel|brust|minifilet)", "paniert|gewürzt|curry|mariniert|teig|gekocht|hauchdünn|delice|max |xxl|m-budget pouletbrust|optigal pouletbrust$|gefüllt|spiess|nature|geräuchert|tranchen|knusper|cordon|don pollo pouletbrust|medaillon|flakes|geschnetzelt|gschnitten", FL, 106, 23, 0, 1.5, 0, 0, "gefluegel"],
  pouletgeschn: ["Poulet-Geschnetzeltes", "poulet geschnetzeltes", "poulet(brust)? ?-?geschnetzeltes", "mariniert|curry|paniert|gewürzt|plant|vegan", FL, 106, 23, 0, 1.5, 0, 0, "gefluegel"],
  pouletschenkel: ["Pouletschenkel (mit Knochen)", "pouletschenkel", "poulet ?-?(ober|unter)?schenkel", "mariniert|gewürzt|grill|steak|gebraten", FL, 122, 12.6, 0, 7.8, 0, 0, "gefluegel"],
  rindshack: ["Rindshackfleisch", "rindshackfleisch", "rinds?-? ?(hackfleisch|gehacktes)", "burger|bällchen|kalb|schwein|gemischt|plant|sauce|light|steak", FL, 200, 20, 0, 13, 0, 0, "rind"],
  rindsgeschn: ["Rindsgeschnetzeltes", "rindsgeschnetzeltes", "rinds?-? ?geschnetzeltes", "mariniert|sauce", FL, 125, 22, 0, 4, 0, 0, "rind"],
  rindsragout: ["Rindsragout", "rindsvoressen|ragout rind", "rinds?-? ?(ragout|voressen)|rindfleischragout", "sauce|mariniert", FL, 135, 21, 0, 5.5, 0, 0, "rind"],
  schweinsgeschn: ["Schweinsgeschnetzeltes", "schweinsgeschnetzeltes", "schweins?-? ?geschnetzeltes", "mariniert|sauce|gyros", FL, 120, 22, 0, 3.5, 0, 0, "schwein"],
  schweinsplaetz: ["Schweinsplätzli", "schweinsplätzli", "schweins?-? ?(plätzli|schnitzel|nierstück|steak)", "paniert|mariniert|gewürzt|cordon|gefüllt|hals", FL, 125, 22, 0, 4, 0, 0, "schwein"],
  schinken: ["Vorderschinken", "vorderschinken", "schinken", "käse|gipfeli|toast|roh|sandwich|poulet|pizza|teig|speck|snack", FL, 110, 19, 1, 3.5, 0, 0, "schwein"],
  // Fisch
  lachs: ["Lachsfilet", "lachsfilet", "lachs", "rauch|geräuchert|gravad|tatar|paniert|katze|dose|poke|sushi|burger|teig|mariniert|hund|gourmet|sheba|whiskas|quiche|sauce|gewürzt|pasta|terrine|mousse|kaviar|bordelaise|forelle|spiess|backfisch|crispy|seelachs|alaska seelac", FL, 200, 20, 0, 13.5, 0, 0, "fisch"],
  weissfisch: ["Weissfischfilet (z. B. Dorsch, Pangasius)", "dorschfilet|fischfilet|kabeljau|pangasius", "(seelachs|dorsch|kabeljau|pangasius|goldbutt|kliesche) ?-?(rücken)?-? ?(filet)", "paniert|stäbchen|knusper|bordelaise|gourmet|burger|backteig|surimi|sauce|katze|provençale|gewürzt|chips|mandel|fish", FL, 80, 18, 0, 0.8, 0, 0, "fisch"],
  thon: ["Thon in der Dose (Salzwasser)", "thon|thon salzwasser", "(thon|thunfisch).*(wasser|salzlake)", "öl|oel|oliven|salat|katze|pizza|creme|steak|sauce|sandwich|tomat|mais|curry|mayo", VO, 110, 25, 0, 1, 0, 0, "fisch"],
  crevetten: ["Crevetten", "crevetten", "crevetten|garnelen", "chips|cocktail|salat|paniert|spiess|sauce|plant|curry|dim|gyoza|knoblauch|mariniert|ganz|ring", FL, 80, 18, 0.5, 0.8, 0, 0, "meer krebs"],
  // Varianten: ersetzen die normale Zutat, wenn im Fragebogen gewählt
  pouletsteak: ["Pouletschenkelsteak (ohne Knochen)", "pouletschenkelsteak|poulet schenkel steak", "poulet ?-?schenkel ?-?steak", "mariniert|gewürzt|grill", FL, 172, 18, 0.5, 11, 0, 0, "gefluegel"],
  rindshacklight: ["Rindshackfleisch light", "rindshackfleisch light|rindshackfleisch", "rinds?-? ?hackfleisch.*light", "burger|plant", FL, 156, 20, 0.3, 8.4, 0, 0, "rind"],
  fetalight: ["Schafkäse light (wie Feta)", "schafkäse léger|schafkäse|feta light", "(feta|schafkäse).*(light|l[ée]ger)|(light|l[ée]ger).*(feta|schafkäse)", "salat|bowl", MI, 164, 18, 0.8, 9.9, 0, 0, "milch"],
  milchdrink: ["Milch Drink (fettarm)", "milch drink", "milch ?-?drink|drinkmilch", "schoko|choco|protein|kaffee|vanille|erdbeer|banan|ziege|schaf|hafer|soja|mandel|reis|kokos", MI, 47, 3.4, 4.9, 1.5, 0, 0, "milch"],
  joghurtlight: ["Naturjoghurt 0 % Fett", "joghurt 0% fett|joghurt nature", "jog(h)?urt.*nature.*0 ?%", "frucht|vanille", MI, 55, 8.8, 4.9, 0, 0, 0, "milch"],
  // Tofu & Vegi
  tofu: ["Tofu nature", "tofu nature", "tofu", "seiden|gewürzt|mariniert|curry|basilikum|würfel|geräuchert|rauch|bällchen|burger|gemüse|asia|silken|sweet|smoked|brat|teriyaki|tomate|hack|räucher|sesam|rosso|couscous|tempura|panko|cubes", VE, 130, 14, 2, 8, 1, 0, "soja"],
  hummus: ["Hummus", "hummus nature", "hummus", "chips|kit|teller|randen|curry|peperoni|sandwich|snack|bowl|couscous|wrap|basilikum|pesto", VE, 270, 7.5, 11, 21, 5, 0, "sesam"],
  // Milch & Eier
  eier: ["Eier", "eier freiland", "eier", "nudeln|gekocht|picknick|schoko|likör|teigwaren|spätzli|pastete|färb|schwamm|kocher|farbe|kinder|überrasch|steak|salat|becher|zucker", MI, 145, 12.5, 0.7, 10, 0, 55, "ei"],
  feta: ["Feta", "feta", "feta", "salat|würfel in öl|quiche|gefüllt|light|pizza|börek|oliven|teig|creme|aufstrich|bowl|pita|l[ée]ger", MI, 265, 16, 1, 22, 0, 0, "milch"],
  mozzarella: ["Mozzarella", "mozzarella", "mozzarella", "pizza|sticks|tomate|mini|perlen|kirsch|ravioli|panini|sandwich|light|snack|salat|paniert|gerieben|perline|croccante", MI, 245, 18, 1.5, 18.5, 0, 0, "milch"],
  reibkaese: ["Reibkäse", "reibkäse", "reibkäse|gerieben", "pizza|raclette|vegan|fondue|zitrone|kokos|mandel|schokolade|meerrettich|mozzarella|kuchen|tex", MI, 385, 28, 0.5, 30, 0, 0, "milch"],
  halloumi: ["Grillkäse/Halloumi", "halloumi", "halloumi|grillkäse", "burger|gewürzt|kräuter|spiess|chili|scharf|maxx", MI, 320, 21, 2, 26, 0, 0, "milch"],
  huettenkaese: ["Hüttenkäse", "hüttenkäse nature", "hüttenkäse|cottage", "schnittlauch|kräuter|frucht|erdbeer|ananas|peperoni|tomate|kuchen|teig", MI, 98, 12, 3.5, 4, 0, 0, "milch"],
  magerquark: ["Magerquark", "magerquark", "magerquark", "frucht|vanille|erdbeer|kräuter", MI, 66, 11.5, 4, 0.2, 0, 0, "milch"],
  joghurt: ["Naturjoghurt", "joghurt nature", "jog(h)?urt.*nature|nature.*jog(h)?urt|jog(h)?urt.*natur", "soja|hafer|mandel|kokos|drink|vegan|frucht|bircher|schaf|ziege|vanille|crunchy|müesli|honig|0 ?%", MI, 65, 4, 5, 3.5, 0, 0, "milch"],
  halbrahm: ["Halbrahm", "halbrahm", "halbrahm|saucenrahm", "saurer|sauer|schlag|soja|vegan|bouillon|pfeffer|kräuter|dessert|spray|glace|quark", MI, 240, 2.6, 3.8, 24, 0, 0, "milch"],
  milch: ["Vollmilch", "milch|vollmilch", "(voll|drink)?milch|milchdrink", "schokolade|kokos|mandel|hafer|soja|butter|pulver|kondens|reis|shake|brot|schnitte|protein|kaffee|choco|banan|baby|körper|dusch|reiniger|riegel|kinder|säure|ziege|schaf|weichspüler|anfangs|folge|vanille|erdbeer|frappé|dessert|drink", MI, 65, 3.3, 4.8, 3.5, 0, 0, "milch"],
  butter: ["Butter", "butter", "butter", "erdnuss|gipfel|zopf|brezel|bretzel|guetzli|kräuter|cookies|milch|mandel|biscuit|nuss|body|croissant|sablé|shea|petit|sirup|popcorn|peanut|waffel|kakao|körper", MI, 740, 0.7, 0.7, 82, 0, 0, "milch vorrat"],
  // Gemüse und Früchte
  zwiebel: ["Zwiebeln", "zwiebeln", "zwiebel", "frühling|bund|röst|ringe|chips|rot|sauce|suppe|brot|silber|lauch|gehackt|gebraten|essig|blumen|knolle|pulver|gemüsezwiebel", FG, 40, 1.2, 8, 0.2, 1.8, 100, ""],
  rotezwiebel: ["Rote Zwiebeln", "rote zwiebeln", "rote? .*zwiebel|zwiebel.*rot", "chips|confit|sauce|röst", FG, 40, 1.2, 8, 0.2, 1.8, 100, ""],
  knoblauch: ["Knoblauch", "knoblauch", "knoblauch", "brot|sauce|baguette|pulver|butter|granulat|paste|öl|presse|bärlauch|crouton|oliven|dip|chips|crevetten|poulet|kapsel|mayonnaise|aioli|käse|gewürz|gehackt|schwarz", FG, 140, 6, 28, 0.5, 2, 4, ""],
  fruehlingszwiebel: ["Bundzwiebeln", "bundzwiebel", "bund ?-?zwiebel|frühlingszwiebel", "", FG, 30, 1.8, 5, 0.3, 2.2, 150, ""],
  ruebli: ["Rüebli", "rüebli", "rüebli|karotten", "torte|saft|kuchen|salat|baby|purée|brot|cake|marzipan|snack|drink|dose|gerüstet|julienne|pferd|suppe|erbsen|mix|geraffelt", FG, 38, 0.8, 7, 0.3, 2.8, 100, ""],
  peperoni: ["Peperoni", "peperoni", "peperoni", "pizza|chips|sauce|mini|snack|gefüllt|eingelegt|grill|dip|antipasti|oliven|scharf|essig|püree|paste|creme", FG, 30, 1, 5.5, 0.3, 1.9, 170, "lose"],
  zucchetti: ["Zucchetti", "zucchetti", "zucchetti", "sauce|chips|grill|spaghetti|gefüllt|antipasti|suppe|samen", FG, 20, 1.6, 2.2, 0.3, 1.1, 230, "lose"],
  brokkoli: ["Broccoli", "broccoli|broccoli röschen", "bro(cc|kk)oli", "suppe|gratin|sprossen|mix|gericht|rösti|burger|baby|poulet|nuggets|bimi|pfanne|smoothie|purée|blumenkohl|gedämpft", FG, 34, 3.3, 3, 0.4, 2.8, 0, ""],
  blumenkohl: ["Blumenkohl", "blumenkohl", "blumenkohl", "suppe|wings|reis|gratin|mix|burger|nuggets|pizza|purée|paniert|curry|bro(cc|kk)oli", FG, 27, 2.4, 3, 0.3, 2.4, 0, "lose"],
  spinat: ["Blattspinat", "blattspinat tiefgekühlt|spinat", "spinat", "rahm|ravioli|pizza|strudel|quiche|tortell|cannelloni|spätzli|börek|knödel|gnocchi|teig|lasagne|knusper|ricotta|purée|plätzli|smoothie|gewürzt|chüechli|italienne", TK, 25, 2.8, 1, 0.5, 2.4, 0, ""],
  tomaten: ["Tomaten", "tomaten rispen", "tomate", "sauce|püree|gehackt|geschält|pelati|dose|suppe|ketchup|saft|chips|mozzarella|getrocknet|pesto|pizza|dattel|kirsch|cherry|salat|konzentrat|passata|brot|crackers|bruschetta|samen|gefüllt|dünger|hummus|erde|ravioli|focaccia", FG, 20, 0.9, 3, 0.2, 1.2, 110, "lose"],
  cherrytomaten: ["Cherrytomaten", "cherrytomaten", "cherry|dattel|kirschtomaten", "sauce|dose|getrocknet|coca|likör|jogurt|joghurt|glace|pelati|gefüllt|salat|cola|mozzarella", FG, 22, 1, 3.6, 0.2, 1.2, 0, ""],
  gurke: ["Gurke", "salatgurke", "gurke", "essig|gewürz|cornichon|salat mit|dill|sauer|maske|senf|snack|gin|burger|tzatziki|creme|gel", FG, 14, 0.7, 2.2, 0.1, 0.6, 400, ""],
  lauch: ["Lauch", "lauch", "lauch", "schnitt|bär|knob|suppe|quiche|wähe|gratin|rahm|salat", FG, 28, 2, 3.3, 0.3, 2.3, 0, "lose"],
  champignons: ["Champignons", "champignons", "champignon", "dose|sauce|rahm|suppe|pizza|getrocknet|paniert|gefüllt|ravioli|essig|eingelegt|käse|perl|geschnitten", FG, 22, 2.7, 0.6, 0.3, 2, 0, ""],
  suesskartoffel: ["Süsskartoffeln", "süsskartoffeln", "süsskartoffel", "chips|frites|pommes|suppe|purée|gnocchi|burger|wedges|salat|tiefkühl", FG, 86, 1.6, 18, 0.1, 3, 0, "lose"],
  kartoffeln: ["Kartoffeln", "kartoffeln festkochend", "kartoffel", "chips|stock|gratin|salat|rösti|suppe|frites|süss|stärke|mehl|wedges|kroketten|baked|gnocchi|gebraten|brot|raclette-ofen|pfanne|snack|gnusper|schäler|geschält|kugeln|dünger|erde|puffer|tortilla|raclette|extra ", FG, 76, 2, 15.6, 0.1, 2.1, 0, ""],
  kuerbis: ["Kürbis", "kürbis", "kürbis|butternut|knirps", "suppe|kern|öl|ravioli|chips|samen|deko|gewürz|brot|purée|curry|gnocchi|laterne|geschnitten|julienne|ofengemüse|feta", FG, 32, 1.1, 5.5, 0.2, 1.8, 0, "lose"],
  aubergine: ["Aubergine", "aubergine", "aubergine", "antipasti|sauce|dip|gefüllt|moussaka|parmigiana|grill|samen|chips|creme|lasagne", FG, 22, 1, 3, 0.2, 2.8, 300, "lose"],
  salat: ["Blattsalat", "kopfsalat", "salat", "sauce|dressing|thon|poulet|teigwaren|kartoffel|gurke|nüssli|ei|besteck|schale|schleuder|fleisch|wurst|käse|bowl|caesar|krabb|crevett|crouton|topping|kerne|gemischt mit|frucht|cole|rande|sellerie|karotten|rüebli|mais|linsen|bohnen|quinoa|couscous|wienerli|tomaten|kräuter|zange|russisch|kohl|samen|würz", FG, 15, 1.3, 1.5, 0.2, 1.5, 0, ""],
  kabis: ["Weisskabis", "weisskabis", "weiss ?-?kabis|weisskohl|kabis", "salat|sauer|rot|suppe|fermentiert|julienne|geraffelt", FG, 27, 1.3, 4.2, 0.2, 2.8, 0, "lose"],
  edamame: ["Edamame", "edamame", "edamame", "snack|salat|geröstet|bowl|chips|nudeln|pasta|hummus|mischung|sushi", TK, 120, 11, 6, 5, 5, 0, "soja"],
  erbsen: ["Erbsen", "erbsen tiefgekühlt", "erbsen", "kicher|suppe|rüebli|karotten|wasabi|protein|dose|spalt|gelb|snack|drink|chips|purée|pasta|mais|geschält", TK, 80, 5.5, 10, 0.5, 5, 0, ""],
  gruenebohnen: ["Grüne Bohnen", "bohnen fein tiefgekühlt", "bohnen", "kaffee|kidney|rote|weisse|schwarz|baked|speck|dose|soja|chili|gedörrt|dörr|borlotti|kakao|mix|jelly|salat|snack|stange|vanille|espresso|crema|lungo|mungo|sauce|suppe|pfanne", TK, 30, 1.9, 4, 0.2, 3.2, 0, ""],
  wokgemuese: ["Wok-Gemüse", "asia gemüse|wok gemüse", "asia ?mischung|asia mix|asia gemüse|(wok|asia|chinois|thai).*(gemüse|mix)|gemüse.*(wok|asia|chinois|thai)", "sauce|nudeln|poulet|öl|pfanne aus|reis|suppe|bouillon|beschichtet|snack|chips|curry|gyoza|bällchen|gewürzt", TK, 35, 2, 5, 0.3, 2.6, 0, ""],
  ingwer: ["Ingwer", "ingwer", "ingwer", "tee|shot|sirup|pulver|gemahlen|drink|kandiert|limo|bier|ale|bonbon|sushi|eingelegt|zitrone|kurkuma|saft|guetzli|paste|wasser|biscuit|schokolade|gewürz", FG, 65, 1.5, 12, 0.7, 2, 0, "lose"],
  limette: ["Limette", "limetten", "limette", "saft|sirup|drink|sauce|glace|chips|tee|wasser|duft|dusch|limo|bier|mayo|jog", FG, 40, 0.5, 2, 0.1, 1, 65, ""],
  zitrone: ["Zitrone", "zitronen", "zitrone", "saft|sirup|drink|sauce|glace|tee|wasser|duft|dusch|limo|bier|cake|mayo|jog|gras|melisse|reiniger|bonbon|guetzli|pfeffer|torte|quark|wc|abwasch|tarte|thymian|riegel|presse|säure|schnitte|risotto|biscuit|panna|sorbet|öl|deo|creme|pangasius|panade", FG, 35, 0.7, 3, 0.4, 1, 100, ""],
  avocado: ["Avocado", "avocado", "avocado", "öl|dip|guacamole|creme|hass öl|shampoo|sushi|maske|mayo|sandwich|spülung|haar", FG, 160, 2, 2, 15, 6.5, 150, ""],
  petersilie: ["Petersilie", "petersilie", "petersilie|peterli", "getrocknet|wurzel|butter|samen|topf|sauce|tiefgekühlt|orogel|geschnitten", FG, 40, 3, 3, 0.6, 4, 0, ""],
  koriander: ["Koriander (frisch)", "koriander", "koriander", "gemahlen|samen|ganz|gewürz|naan|sauce|körner|topf", FG, 25, 2.1, 1, 0.5, 2.8, 0, ""],
  basilikum: ["Basilikum", "basilikum", "basilikum", "getrocknet|sauce|pesto|tofu|öl|samen|tomate|bruschetta|gnocchi|chips|gerebelt|thai|creme|sirup|gin|limo", FG, 25, 3, 1.5, 0.6, 2, 0, ""],
  apfel: ["Apfel", "äpfel gala", "äpfel|apfel", "saft|mus|schorle|wähe|strudel|essig|chips|ring|kuchen|granat|tasche|most|tee|kompott|püree|purée|kinder|wein|küchlein|jalousie|torte|schnitze|ananas|jog", FG, 54, 0.3, 11.5, 0.2, 2.2, 160, "lose"],
  // Vorrat
  reis: ["Langkornreis/Basmati", "basmati reis", "reis", "milch|waffel|drink|risotto|nudel|essig|papier|express|minuten|cooked|gekocht|salat|puffer|preis|sushi|cracker|chips|mehl|dessert|wild|mikrowelle|pfanne|kräcker|gebraten|sirup|bowl|curry|kissen|gewürz|fusilli|quinoa|chicken|penne", VO, 350, 8, 77, 0.8, 1.4, 0, ""],
  risottoreis: ["Risottoreis", "risotto reis", "risotto|carnaroli|arborio", "pilz|safran|tomate|spargel|minuten|fertig|mix|steinpilz|trüffel|milanese|gemüse|zitrone|express|funghi", VO, 350, 7, 78, 0.8, 1.2, 0, ""],
  teigwaren: ["Teigwaren (z. B. Penne)", "penne", "penne|fusilli|spaghetti|rigatoni|hörnli", "vollkorn|glutenfrei|sauce|frisch|linsen|kichererbsen|salat|bolognese|carbonara|gefüllt|gratin|pesto|fertig|minuten|napoli|all'arrabbiata|cinque|ghackets|protein|erbsen|dinkel|mais|low|dinkel|quinoa|reis", VO, 355, 12.5, 71, 1.7, 3, 0, "gluten"],
  vollkornpasta: ["Vollkorn-Teigwaren", "vollkorn teigwaren", "vollkorn.*(penne|fusilli|spaghetti|teigwaren|rigatoni|hörnli)|(penne|fusilli|spaghetti|teigwaren|rigatoni|hörnli).*(vollkorn|integrale)", "sauce|salat|glutenfrei|fertig", VO, 345, 13.5, 63, 2.5, 8, 0, "gluten"],
  linsenpasta: ["Linsen-Teigwaren", "linsen teigwaren|rote linsen teigwaren", "(sedanini|spaghetti).*linsen|linsen.*(penne|fusilli|spaghetti|teigwaren|pasta)|(penne|fusilli|spaghetti|teigwaren|pasta).*linsen", "sauce|salat|fertig", VO, 335, 26, 48, 1.8, 7, 0, ""],
  reisnudeln: ["Reisnudeln", "reisnudeln", "reis ?-?nudel|rice noodle|vermicelle.*reis", "suppe|sauce|cup|pad thai kit|poulet|fertig|snack|sauce", VO, 355, 7, 80, 0.6, 1.2, 0, ""],
  couscous: ["Couscous", "couscous", "couscous", "salat|gewürz|gemüse|poulet|orientalisch|perl|fertig|minuten mit|tajine", VO, 355, 12, 71, 1.6, 5, 0, "gluten"],
  quinoa: ["Quinoa", "quinoa", "quinoa", "salat|chips|cracker|brot|riegel|gepufft|minuten|gekocht|drink|burger|linsen|bulgur|waffel|müesli|bowl|penne|fusilli", VO, 365, 14, 61, 6, 7, 0, ""],
  haferflocken: ["Haferflocken", "haferflocken", "haferflocken", "riegel|schokolade|drink|crunchy|porridge|cookies|guetzli", VO, 370, 13, 59, 7, 10, 0, "gluten"],
  gnocchi: ["Gnocchi", "gnocchi", "gnocchi", "gefüllt|sauce|spinat|süsskartoffel|kürbis|ricotta|pfanne|pesto|gratin|tomate|glutenfrei|käse|grill|basilikum|dinkel|burrata|medaglioni", VO, 165, 4, 35, 0.5, 2, 0, "gluten"],
  rotelinsen: ["Rote Linsen", "rote linsen", "linsen", "suppe|salat|penne|fusilli|spaghetti|teigwaren|pasta|dose|chips|kontakt|gekocht|grün|braun|beluga|curry|dal|burger|bolognese|eintopf|schwarz|waffel|berg|kocht|puy|sedanini|dahl|mischung", VO, 345, 25, 52, 1.8, 11, 0, ""],
  kichererbsen: ["Kichererbsen (Dose)", "kichererbsen", "kichererbsen", "chips|snack|mehl|geröstet|getrocknet|hummus|falafel|penne|fusilli|pasta|salat|curry|suppe|burger|spaghetti|teigwaren|püree|puffs|topf|mischung", VO, 120, 7, 16, 2.2, 6, 0, ""],
  kidney: ["Kidneybohnen (Dose)", "kidneybohnen", "kidney|indianerbohnen", "chili con|sauce|getrocknet|salat|mix", VO, 105, 7.5, 14, 0.6, 6.5, 0, ""],
  schwarzebohnen: ["Schwarze Bohnen (Dose)", "schwarze bohnen", "schwarze bohnen|black beans", "getrocknet|sauce|chips|kaffee|pasta|burger", VO, 105, 7.5, 14, 0.6, 6.5, 0, ""],
  mais: ["Mais (Dose)", "mais", "maiskörner", "chips|popcorn|waffel|griess|stärke|kolben|poulet|brot|tortilla|öl|mehl|babymais|baby|snack|thon|mix|salat|cracker|flips|corn ?flakes|polenta|nüsse|kübel|beutel|sirup|penne|spaghetti|fusilli|biologisch abbaubar|gekocht", VO, 85, 2.8, 15, 1.4, 2.4, 0, ""],
  pelati: ["Gehackte Tomaten (Dose)", "pelati gehackt", "pelati|gehackte tomaten|tomaten.*gehackt|polpa", "sauce|basilikum|pizza|knoblauch|chili|zwiebel|kräuter", VO, 24, 1.3, 3.8, 0.2, 1.2, 0, ""],
  tomatenpueree: ["Tomatenpüree", "tomatenpüree", "tomaten ?-?(püree|purée|konzentrat|mark)", "sauce", VO, 95, 4.5, 15, 0.5, 4, 0, "vorrat"],
  kokosmilch: ["Kokosmilch", "kokosmilch", "kokos ?-?(milch|nussmilch)|coconut milk", "drink|jog|pulver|glace|light|schokolade|curry|reis|suppe|dessert|body|dusch", VO, 180, 1.7, 2.5, 18, 0.5, 0, ""],
  tortillas: ["Weizentortillas/Wraps", "wraps tortilla", "tortilla|wrap", "chips|poulet|falafel|kit|dip|caesar|snack|lachs|sauce|nacho|dinner|folie|española|kartoffel|gefüllt|mais|corn|hummus|ei|low carb|vegi|protein|gewürz", BR, 305, 8, 50, 7.5, 3, 62, "gluten"],
  vollkornbrot: ["Vollkornbrot", "vollkornbrot", "vollkorn.*brot|brot.*vollkorn", "knäcke|crisp|sandwich|mix|mehl|burger|glutenfrei|gipfel|backmischung|zwieback", BR, 235, 9, 41, 2.5, 7.5, 0, "gluten"],
  erdnussbutter: ["Erdnussbutter", "erdnussbutter", "erdnuss ?-?(butter|mus)|peanut ?butter", "riegel|schokolade|cup|pralin|cookies|crunchy müesli|pretzel|glace|snack|protein|jelly|biscuit|pulver|clif", VO, 610, 25, 14, 50, 7, 0, "erdnuss"],
  cashew: ["Cashewnüsse", "cashewnüsse", "cashew", "gesalzen|geröstet|curry|mix|drink|mus|schokolade|riegel|chili|käse|snack|honig|tee|paprika|creme|butter|bruch|kakao|trüffel|fried|tafel", VO, 580, 18, 27, 45, 4, 0, "nuss"],
  baumnuesse: ["Baumnüsse", "baumnüsse", "(baumnuss|walnuss) ?-?kerne", "brot|öl|glace|torte|käse|salami|biscuit|pesto|schokolade|schale|honig|ganz|knacker|joghurt|kuchen|sauce", VO, 690, 15, 10, 65, 6.5, 0, "nuss"],
  sesam: ["Sesam", "sesamsamen", "sesam", "öl|brot|riegel|paste|cracker|stange|knäcke|ring|sauce|bagel|sticks|tahin|mus|burger|gomasio|strasse|poulet|twister|bl[ée]vita|ramen|brezel|oil|flûtes|flutes", VO, 600, 20, 10, 52, 11, 0, "sesam vorrat"],
  bouillon: ["Gemüsebouillon", "gemüsebouillon", "gemüse ?-?bouillon", "hefefrei|fond|suppe|paste|salzfrei", GW, 220, 9, 25, 9, 2, 0, "sellerie vorrat"],
  sojasauce: ["Sojasauce", "sojasauce", "soja ?-?sauce|soy sauce|shoyu|tamari", "süss|sushi|cracker|nudeln|marinade|teriyaki|geschnetzelt", GW, 65, 8, 7, 0, 0, 0, "soja gluten vorrat"],
  currypaste: ["Currypaste", "currypaste", "curry ?-?paste", "sauce|poulet|suppe", GW, 120, 2.5, 12, 6, 5, 0, "krebs vorrat"],
  curry: ["Currypulver", "curry pulver|curry", "curry", "sauce|paste|poulet|nudel|reis|wurst|chips|suppe|linsen|gericht|tofu|mayo|dip|cashew|couscous|nüsse|thon|kichererbsen|gemüse|ketchup|crevetten|creme|sandwich|snack|salat|wrap|geschnetzelt|marinade|hummus|madame|topf|brust|limetten|cook sauce", GW, 325, 14, 40, 14, 30, 0, "senf vorrat"],
  paprika: ["Paprikapulver", "paprika edelsüss", "paprika", "chips|nüsse|snack|sauce|poulet|wurst|frischkäse|cracker|sticks|zweifel|speck|mandel|cashew|flips|dip|salami|käse|mix|snacketti|kezz|schnitzel", GW, 290, 14, 35, 13, 21, 0, "vorrat"],
  kreuzkuemmel: ["Kreuzkümmel", "kreuzkümmel", "kreuzkümmel|cumin", "käse|sauce|gouda", GW, 375, 18, 34, 22, 11, 0, "vorrat"],
  italkraeuter: ["Italienische Kräuter", "italienische kräuter", "(italien|provenc|provence|kräuter der|oregano|pizza ?gewürz)", "sauce|wein|salami|teig|butter|käse|dressing|tiefgekühlt|chips|öl|pasta|brot|cracker|salat|crouton|topf|tomate|poulet|bonbon|seife|marinade", GW, 270, 9, 40, 7, 40, 0, "vorrat"],
  chili: ["Chiliflocken", "chili|chili getrocknet", "chili|peperoncini.*getrocknet", "sauce|con|chips|nüsse|öl|schokolade|thon|bohnen|crevetten|käse|sin|frisch|paste|mayo|cashew|nudel|snack|peperoncini|cracker|mango|ketchup|samen|konfi|topf|salsa|dip", GW, 280, 12, 30, 14, 27, 0, "vorrat"],
  senf: ["Senf", "senf", "senf", "sauce|gurken|dressing|honig|körner|mayo|marinade|feigen|wurst|pulver|chips", GW, 100, 6, 5, 6, 3, 0, "senf vorrat"],
  honig: ["Honig", "blütenhonig", "honig", "senf|melone|bonbon|nüsse|kuchen|jog|sauce|müesli|riegel|dusch|shampoo|mandel|lebkuchen|marinade|tee|milch|poulet|pops|crunchy|maske|nougat|dressing|biscuit", GW, 325, 0.4, 81, 0, 0, 0, "honig vorrat"],
  olivenoel: ["Olivenöl", "olivenöl", "oliven ?-?öl", "thon|sardinen|seife|chips|tomaten|spray|sardellen|margarine|creme|trüffel|basilikum|zitrone|knoblauch|makrelen|artischocken|cracker|feta|grissini|pesto|alexis", GW, 820, 0, 0, 91, 0, 0, "vorrat"],
  rapsoel: ["Rapsöl", "rapsöl", "raps ?-?öl", "margarine|chips|mayo|spray", GW, 820, 0, 0, 91, 0, 0, "vorrat"],
  essig: ["Balsamico/Essig", "balsamico essig", "essig|balsam", "gurken|chips|reiniger|zwiebel|creme|crema|dressing|putz|sauce|essenz|lippen|haar|spülung|nagel|rande|cipolle|champignon|spray|glassa|basilikum|perlen|monini", GW, 80, 0.3, 15, 0, 0, 0, "sulfit vorrat"],
};
// Offen verkaufte Ware ("lose"): kleinste sinnvolle Menge in Gramm
export const MIN_LOSE = { kabis: 700, kuerbis: 700, blumenkohl: 600, ingwer: 40, aubergine: 300, zucchetti: 200, lauch: 150, suesskartoffel: 200, tomaten: 110, apfel: 160, peperoni: 170 };
// Normale Zutat -> [Variante, Mengenfaktor]. Ohne Knochen braucht es weniger Gewicht.
export const LIGHT = { rindshack: ["rindshacklight", 1], feta: ["fetalight", 1], milch: ["milchdrink", 1], joghurt: ["joghurtlight", 1] };
export const SAUCE = { rahm: null, huettenkaese: ["huettenkaese", 2], magerquark: ["magerquark", 1.5], joghurt: ["joghurt", 1.5] };
// Verdirbt rasch: Reste davon werden nicht auf den nächsten Einkauf angerechnet
export const FRISCHWARE = ["salat", "champignons", "petersilie", "koriander", "basilikum", "hummus", "avocado", "fruehlingszwiebel"];
export const OHNE_KNOCHEN = { pouletschenkel: ["pouletsteak", 0.7] };
export const M = { name: 0, q: 1, ja: 2, nein: 3, abt: 4, kcal: 5, p: 6, c: 7, f: 8, b: 9, st: 10, fl: 11 };
export const ABTEILUNGEN = [FG, FL, VE, MI, BR, VO, GW, TK];
// Zusätzliche Suchwörter nur für die Produktsuche (nicht für Rezepte)
export const EXTRA_SUCHE = ["high protein", "protein joghurt", "protein riegel", "protein drink", "skyr", "quark", "käse", "frischkäse", "rauchlachs", "forelle", "aufschnitt poulet", "trockenfleisch", "wienerli", "cervelat", "kalbfleisch", "lammfleisch", "trute", "vegi burger", "falafel", "seitan", "plant based", "bananen", "orangen", "beeren", "trauben", "birnen", "rande", "fenchel", "nüsslisalat", "rosenkohl", "rucola", "brot", "ruchbrot", "knäckebrot", "müesli", "hafer drink", "mandeln", "tomatensauce", "pesto", "konfitüre", "polenta", "bulgur", "rösti", "pizza", "lasagne", "fischstäbchen", "gemüse tiefgekühlt", "beeren tiefgekühlt", "suppe", "mineralwasser", "kaffee", "reiswaffeln", "schokolade dunkel", "sauce", "gewürz", "mehl", "zucker", "wok mix", "eier", "milch", "tofu", "poulet", "lachs", "rindfleisch", "schweinefleisch", "wraps", "linsen", "protein pasta", "farmer's best", "gemüsemischung", "blumenkohl tiefgekühlt", "kürbis tiefgekühlt", "kefen", "cottage cheese", "saucenhalbrahm", "eisbergsalat"];
