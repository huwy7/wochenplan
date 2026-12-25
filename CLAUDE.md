# Hinweise für Claude
- App ohne Build-Schritt: index.html + src/*.js, Preise in daten/produkte.json. Texte auf Deutsch (Schweiz, ss statt ß).
- src/logik.js ist der Rechenkern ohne Oberfläche, src/app.js die Oberfläche. Schlüssel im localStorage: "wochenplan-v1", alte Stände müssen weiter laden.
- Persönliche Angaben bleiben im Browser. Nichts davon ins Repo, es ist öffentlich.
- Blockiert Migros den Abruf, nicht umgehen: die letzten Preise bleiben stehen.
