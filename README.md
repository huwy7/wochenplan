# Mein Wochenplan

Private Web-App: Wochenplan mit Rezepten, Budget und Einkaufsliste für die Migros.

- Alle Angaben bleiben im Browser des Geräts. Kein Konto, kein Server, kein Tracking.
- `daten/produkte.json`: Preise und Produkte. GitHub aktualisiert sie dienstags und freitags (`.github/workflows/preise.yml`).
- `src/rezepte.js`: Rezepte. `src/zutaten.js`: Zutaten, Nährwerte und Suchregeln.
- Die Preisabfrage nutzt eine inoffizielle Schnittstelle. Klappt sie nicht, bleiben die letzten Preise stehen.

Keine Verbindung zur Migros.
