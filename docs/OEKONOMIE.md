# Punkte und Shop-Preise

Ziel: Der Shop soll sich belohnend anfühlen. Einfache Designs sind schnell erreichbar, die seltenen sehr teuer. Komplett leergekauft ist der Shop erst, wenn man schon einige Level im Endlosmodus geschafft hat.

## Punkte pro Level

| | Punkte |
|---|---|
| Grundpunkte | 10 × Ziffern (Stufe 1: 50, Großmeister: 250) |
| Bonus ohne Fehlversuch | +30 % |
| Bonus ohne Hinweis/Lösungsschritt | +20 % |
| Endlosmodus | Grundpunkte × 2 (bei 25 Ziffern: 500, perfekt 750) |

Ein Neustart mitten im Rätsel zählt als Fehlversuch. Bereits gelöste Level kann man wiederholen, bekommt dafür aber keine Punkte (sonst könnte man leichte Level „farmen“).

Hilfen kosten: Hinweis 4 × Ziffern, Lösungsschritt 8 × Ziffern.

## Seltenheiten und Preise

| Seltenheit | Preisspanne | Beispiel |
|---|---|---|
| Gewöhnlich | 400 – 1.400 | Mondsilber (600) |
| Selten | 2.500 – 4.000 | Smaragdrunen (3.500) |
| Episch | 5.500 – 8.500 | Sternenuhr (7.500) |
| Legendär | 11.000 – 18.000 | Zeitstrom (18.000) |

5 Kategorien (Ziffernblatt, Zeiger, Hintergrund, Musik, Soundeffekte) mit je 5 kaufbaren Artikeln. **Shop gesamt: 134.500 Punkte.**

## Durchgerechnet (`npm run economy`)

Alle 21 Stufen × 25 Level = 525 Level bringen höchstens 118.125 Punkte.

| Spielertyp | Punkte nach allen Stufen | Endlos-Level bis Shop leer |
|---|---|---|
| Perfekt (nie Fehler, nie Hilfe) | 118.125 | ca. 22 |
| Gut | ca. 106.000 | ca. 43 |
| Durchschnitt | ca. 92.000 | ca. 73 |

Das erste gewöhnliche Design ist nach etwa 10 Leveln drin, das erste legendäre ungefähr in der Mitte der Stufen.

Eigene Musiktitel aus `audio-manifest.json` kommen mit ihrem eigenen Preis dazu.

Preise ändern: `src/game/shopCatalog.ts`. Punkte ändern: `src/game/economy.ts`. Danach `npm run economy` ausführen.
