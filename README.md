# Chronara – Das Rätsel der Kristalluhr

Ein Puzzlespiel für Handy, Tablet und PC (als installierbare Web-App/PWA, offline spielbar).
Auf einem Ziffernblatt stehen Kristalle mit Zahlen. Du wählst einen Startkristall, danach zeigen zwei Zeiger
so viele Schritte im und gegen den Uhrzeigersinn, wie die Zahl angibt. Ziel: jeden Kristall genau einmal verbrauchen.

**Online spielen:** https://belladonna98.github.io/Clock-Game/

## Inhalt

- **Ränge:** 11 Ränge von *Rekrut* (5 Ziffern, 5 Level) über Bronze, Silber, Gold, Platin, Saphir, Smaragd, Rubin und Diamant bis *Meister* und *Großmeister* (15 Ziffern), je 25 Level. Nach Rekrut sind Bronze, Silber und Gold gleichzeitig offen, Platin nach einem davon usw. Gesperrte Ränge zeigen ihre Bedingung.
- **Meister und Großmeister:** keine Hilfen. Im Großmeister fährt nach 10 Sekunden ein Uhrwerk-Propeller aus, der alle 10 Sekunden drei Zahlen verdeckt.
- **Scheitern:** Dasselbe Ziffernblatt kommt so lange wieder, bis es gelöst ist.
- **Timerush:** Zeitreisender (7 Ziffern, 30 s), Zeitwächter (10, 60 s), Zeitrichter (13, 100 s), je 25 Level. Zeit dazukaufen (+30 s), Zeitbonus für übrige Sekunden.
- **Endlosmodus** (nach Großmeister, 5–15 Ziffern) und **Endlos-Timerush** (nach Zeitrichter, 7–13 Ziffern): Ziffernzahl per Regler, auch direkt nach einem Rätsel änderbar. Mehr Ziffern = viel mehr Punkte.
- **Profil** (oben rechts): Profilbild, Rahmen und Titel. 49 **Errungenschaften**, die letzte („Legende von Chronara“) schaltet das Legenden-Set und den Titel „Herr der Zeit“ frei.
- **Hilfen** (bis Diamant): *Hinweis* und *Lösungsschritt*, kosten Punkte.
- **Shop:** Ziffernblätter, Zeiger, Hintergründe, 20 Profilbilder, Rahmen, Musik, Soundeffekte in fünf Seltenheiten. Preise: siehe [docs/OEKONOMIE.md](docs/OEKONOMIE.md).
- **Tutorial** mit Pipp, dem Flügelwicht.
- **Einstellungen:** Musik und Soundeffekte getrennt regel- und stummschaltbar, Helligkeit, Vibration, Animationstempo, Fortschritt zurücksetzen.
- Musik und Sounds werden live im Browser erzeugt (Web Audio API), es sind keine Audiodateien nötig.
- **Version 3** setzt alte Spielstände einmalig zurück (Einstellungen bleiben).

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
src/screens/   Home, Stufen, Spiel, Timerush, Endlos, Tutorial, Shop, Profil, Einstellungen
src/art/       Maskottchen, Avatare und Rahmen als SVG
```

**Löser:** Tiefensuche mit Merkliste über (besuchte Felder als Bitmaske, aktuelles Feld) und frühem Abbruch, wenn ein Feld nicht mehr erreichbar ist. 25 Ziffern in wenigen Millisekunden.
**Generator:** baut zuerst einen zufälligen Weg über alle Felder und setzt die Zahlen passend dazu, damit ist jedes Rätsel garantiert lösbar. Aus mehreren Kandidaten wird per Löser der passend schwere gewählt (weniger Lösungen und weniger Startfelder = schwerer). Gleicher Seed = gleiches Rätsel.

Alle Grafiken, Figuren, Namen und Klänge sind eigene Entwürfe. Die Spielmechanik ist vom Uhren-Rätsel aus Final Fantasy XIII-2 inspiriert; es werden keine Inhalte daraus verwendet.
