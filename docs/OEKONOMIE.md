# Punkte und Shop-Preise

Ziel: Der Shop soll sich belohnend anfühlen. Einfache Designs gibt es schnell, die seltenen sind sehr teuer. Komplett leergekauft ist der Shop **frühestens nach 100 Endlos-Leveln**.

## Punkte pro Level

| | Punkte |
|---|---|
| Grundpunkte | 10 × Ziffern (Rekrut: 50, Großmeister: 250) |
| Bonus ohne Fehlversuch | +30 % |
| Bonus ohne Hinweis/Lösungsschritt/Zeitkauf | +20 % |
| Timerush-Zeitbonus | bis +50 % (Anteil der übrigen Zeit) |
| Endlos und Endlos-Timerush | Grundpunkte × 2 |

Ein Neustart mitten im Rätsel zählt als Fehlversuch. Gelöste Level kann man wiederholen, bekommt dafür aber keine Punkte.

Hilfen: Hinweis 4 × Ziffern, Lösungsschritt 8 × Ziffern. Timerush „+30 s“: erster Kauf = Grundpunkte des Levels (Leicht 70, Mittel 100, Schwer 150), jeder weitere im selben Level doppelt so teuer.

## Levels

- Stufen: Rekrut und Anfänger je 5 Level, Bronze I bis Meister III je 10, Großmeister 25. Zusammen 215 Level, höchstens 52.050 Punkte.
- Timerush: Leicht (7 Ziffern, 30 s), Mittel (10, 60 s), Schwer (15, 150 s), je 25 Level, höchstens etwa 16.000 Punkte.

## Seltenheiten

| Seltenheit | Preisspanne |
|---|---|
| Gewöhnlich | 250 – 700 |
| Selten | 1.100 – 1.800 |
| Episch | 2.250 – 3.350 |
| Legendär | 4.300 – 5.600 |
| Mythisch | 7.750 – 8.600 |

7 Kategorien (Ziffernblatt, Zeiger, Hintergrund, Avatar, Rahmen, Musik, Soundeffekte), 58 kaufbare Artikel. **Shop gesamt: 149.450 Punkte.** Dazu kommen 24 erspielbare Rahmen (eine pro Stufe und Timerush-Schwierigkeit), die nichts kosten.

## Durchgerechnet (`npm run economy`)

| Spielertyp | Stufen + Timerush | Endlos-Level bis Shop leer |
|---|---|---|
| Perfekt (nie Fehler, nie Hilfe, sehr schnell) | ca. 66.900 | ca. 111 |
| Gut | ca. 59.100 | ca. 136 |
| Durchschnitt | ca. 51.100 | ca. 169 |

Der Test schlägt fehl, wenn ein Spielertyp den Shop vor 100 Endlos-Leveln leerkaufen könnte.

Preise ändern: `src/game/shopCatalog.ts`. Punkte ändern: `src/game/economy.ts`. Danach `npm run economy` ausführen.
