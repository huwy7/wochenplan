# Hinweise für Claude
- App ohne Build-Schritt: index.html + src/*.js, Preise in daten/produkte.json. Texte auf Deutsch (Schweiz, ss statt ß).
- src/logik.js ist der Rechenkern ohne Oberfläche, src/app.js die Oberfläche. Schlüssel im localStorage: "wochenplan-v1", alte Stände müssen weiter laden.
- Persönliche Angaben bleiben im Browser. Nichts davon ins Repo, es ist öffentlich.
- Preise aktualisieren: migros.ch im eingebauten Browser öffnen, Suchen aus src/zutaten.js ausführen, Antworten mit src/normal.js umwandeln, daten/produkte.json ersetzen (Bereich als Index, sortiert nach Artikelnummer). Abruf über GitHub Actions gibt 403, das nicht umgehen.
