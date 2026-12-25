# Mein Wochenplan

Private Web-App: Wochenplan mit Rezepten, Budget und Einkaufsliste für die Migros.

- Alle Angaben bleiben im Browser des Geräts. Kein Konto, kein Server, kein Tracking.
- `daten/produkte.json`: Preise und Produkte. Migros lässt den automatischen Abruf durch GitHub nicht zu (403), darum werden sie von Hand aktualisiert.
- `src/rezepte.js`: Rezepte. `src/zutaten.js`: Zutaten, Nährwerte und Suchregeln.

Keine Verbindung zur Migros.
