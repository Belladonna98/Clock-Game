# Chronara – Das Rätsel der Kristalluhr

Ein Puzzlespiel für Handy, Tablet und PC (als installierbare Web-App/PWA, offline spielbar).
Auf einem Ziffernblatt stehen Kristalle mit Zahlen. Du wählst einen Startkristall, danach zeigen zwei Zeiger
so viele Schritte im und gegen den Uhrzeigersinn, wie die Zahl angibt. Ziel: jeden Kristall genau einmal verbrauchen.

**Online spielen:** https://belladonna98.github.io/Clock-Game/ (sobald GitHub Pages aktiv ist, siehe unten)

## Inhalt

- **Stufenmodus:** 21 Stufen von *Rekrut* (5 Ziffern) bis *Großmeister* (25 Ziffern), je 25 Level, die innerhalb der Stufe schwerer werden.
- **Scheitern:** Dasselbe Ziffernblatt kommt so lange wieder, bis es gelöst ist.
- **Endlosmodus:** nach allen Großmeister-Leveln, 5–25 Ziffern oder Zufall, doppelte Punkte.
- **Hilfen:** *Hinweis* (markiert einen Kristall, von dem aus es noch lösbar ist) und *Lösungsschritt* (macht den nächsten richtigen Zug). Kosten Punkte.
- **Shop:** Ziffernblätter, Zeiger, Hintergründe, Musik, Soundeffekte in den Seltenheiten Gewöhnlich, Selten, Episch, Legendär. Preise: siehe [docs/OEKONOMIE.md](docs/OEKONOMIE.md).
- **Tutorial** mit Pipp, dem Flügelwicht. Weitere eigene Figuren: Brisko (Laufvogel) und Lyra (Zeitwächterin).
- **Einstellungen:** Musik, Sounds, Helligkeit, Vibration, Animationstempo, Fortschritt zurücksetzen.
- Musik und Sounds werden live im Browser erzeugt (Web Audio API), es sind keine Audiodateien nötig.

## Starten auf dem eigenen PC

Voraussetzung: [Node.js](https://nodejs.org) (Version 20 oder neuer, „LTS“ installieren).

```bash
npm install      # einmalig: Bausteine herunterladen
npm run dev      # Spiel starten, dann die angezeigte Adresse (http://localhost:5173) im Browser öffnen
```

Weitere Befehle:

```bash
npm test         # alle Tests (Generator, Löser, Regeln, Punkte-Rechnung)
npm run build    # fertige Version in den Ordner dist/ bauen
npm run preview  # die gebaute Version lokal ansehen
npm run economy  # Shop-Preise gegen die Punkte durchrechnen
```

## Veröffentlichen (GitHub Pages)

Der Workflow `.github/workflows/pages.yml` baut und veröffentlicht das Spiel bei jedem Push auf `main` automatisch.
Einmalig nötig: im Repository unter **Settings → Pages → Build and deployment → Source** den Eintrag **GitHub Actions** wählen.
Danach ist das Spiel unter `https://<benutzername>.github.io/Clock-Game/` erreichbar.

**Als App installieren:** Seite am Handy öffnen. Android/Chrome: Menü → „App installieren“. iPhone/Safari: Teilen → „Zum Home-Bildschirm“. Am PC (Chrome/Edge): Installieren-Symbol in der Adressleiste.

Andere Webhoster gehen auch: einfach den Inhalt von `dist/` hochladen (relative Pfade, läuft auch in Unterordnern).

## Native App (optional, Capacitor)

```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npm run build
npx cap add android
npx cap sync
npx cap open android   # öffnet Android Studio, dort bauen/auf das Handy spielen
```

Für iOS entsprechend `@capacitor/ios` und `npx cap add ios` (benötigt einen Mac mit Xcode). Konfiguration: `capacitor.config.json`.

## Eigene Musik einfügen

1. Audiodateien (`.mp3`, `.ogg`, `.wav`) in den Ordner `public/audio/` legen.
2. `public/audio/audio-manifest.json` anpassen (Vorlage: `audio-manifest.example.json`):

```json
{
  "standard": { "name": "Mein Titellied", "file": "titellied.mp3" },
  "shop": [
    { "id": "drachenflug", "name": "Drachenflug", "file": "drachenflug.mp3", "price": 6000, "rarity": "episch" }
  ]
}
```

- `standard`: ersetzt die Standardmusik. Leeres `file` = prozedurale Musik.
- `shop`: zusätzliche Titel im Shop unter „Musik“. `rarity` ist `gewoehnlich`, `selten`, `episch` oder `legendaer`.
- Fehlt eine Datei oder lässt sie sich nicht abspielen, läuft automatisch die prozedurale Musik.

## Aufbau des Codes

```
src/game/      Spiellogik ohne Oberfläche: Regeln, Löser, Generator, Stufen, Punkte, Shop-Katalog (+ Tests)
src/state/     Spielstand (lokal im Browser gespeichert)
src/audio/     Prozedurale Musik/Sounds und Audio-Manifest
src/ui/        Ziffernblatt, Themes, gemeinsame Bausteine
src/screens/   Home, Stufen, Spiel, Endlos, Tutorial, Shop, Einstellungen
src/art/       Maskottchen als SVG
```

**Löser:** Tiefensuche mit Merkliste über (besuchte Felder als Bitmaske, aktuelles Feld) und frühem Abbruch, wenn ein Feld nicht mehr erreichbar ist. 25 Ziffern in wenigen Millisekunden.
**Generator:** baut zuerst einen zufälligen Weg über alle Felder und setzt die Zahlen passend dazu, damit ist jedes Rätsel garantiert lösbar. Aus mehreren Kandidaten wird per Löser der passend schwere gewählt (weniger Lösungen und weniger Startfelder = schwerer). Gleicher Seed = gleiches Rätsel.

Alle Grafiken, Figuren, Namen und Klänge sind eigene Entwürfe. Die Spielmechanik ist vom Uhren-Rätsel aus Final Fantasy XIII-2 inspiriert; es werden keine Inhalte daraus verwendet.
