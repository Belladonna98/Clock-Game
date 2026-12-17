# Punkte und Shop-Preise (v3)

Ziel: Der Shop soll sich belohnend anfühlen. Einfache Designs gibt es schnell, die seltenen sind sehr teuer. Komplett leergekauft ist der Shop **frühestens nach 100 Endlos-Rätseln** (auch bei perfektem Spiel).

## Punkte pro Level

| | Punkte |
|---|---|
| Grundpunkte Ränge | 10 × Ziffern (Rekrut 50 … Diamant 130), Meister 260, Großmeister 520 |
| Bonus ohne Fehlversuch | +30 % |
| Bonus ohne Hinweis/Lösungsschritt/Zeitkauf | +20 % |
| Timerush-Zeitbonus | bis +50 % (Anteil der übrigen Zeit) |
| Endlos und Endlos-Timerush | 40 × Faktor je Ziffernzahl |

Endlos-Faktoren: 5 → ×1 · 6 → ×1,5 · 7 → ×2 · 8 → ×3 · 9 → ×4 · 10 → ×6 · 11 → ×8 · 12 → ×11 · 13 → ×15 · 14 → ×20 · 15 → ×30.

Ein Neustart mitten im Rätsel zählt als Fehlversuch. Gelöste Level kann man wiederholen, bekommt dafür aber keine Punkte.

Hilfen (nur bis Diamant): Hinweis 40 % der Grundpunkte, Lösungsschritt 80 %. Timerush „+30 s“: erster Kauf = Grundpunkte, jeder weitere im selben Rätsel doppelt so teuer.

## Ränge und Timerush

- 11 Ränge: Rekrut (5 Ziffern, 5 Level), Bronze, Silber, Gold, Platin, Saphir, Smaragd, Rubin, Diamant, Meister, Großmeister (15 Ziffern), je 25 Level. Zusammen 255 Level.
- Timerush: Zeitreisender (7 Ziffern, 30 s), Zeitwächter (10, 60 s), Zeitrichter (13, 100 s), je 25 Level.
- Endlos-Timerush: 7–13 Ziffern, Zeit dazwischen gleitend (7 → 30 s, 10 → 60 s, 13 → 100 s).

## Seltenheiten

| Seltenheit | Preisspanne |
|---|---|
| Gewöhnlich | 550 – 1.050 |
| Selten | 1.750 – 3.150 |
| Episch | 3.500 – 5.000 |
| Legendär | 6.350 – 8.350 |
| Mythisch | 11.900 – 13.200 |

Profilbilder: Standard kostenlos, Gewöhnlich 950, Selten 3.150, Legendär 6.350.

7 Kategorien, 72 kaufbare Artikel. **Shop gesamt: 278.250 Punkte.** Das Legenden-Set (Chronosphäre, Zeiger der Ewigkeit, Sternenuhrwerk, Hymne, Pulsschlag, Chronos, Der ewige Zeitkreis) gibt es nur für die Errungenschaft „Legende von Chronara“.

## Durchgerechnet (`npm run economy`)

| Spielertyp | Ränge + Timerush | danach Endlos mit 15 Ziffern | oder Endlos-Timerush mit 13 |
|---|---|---|---|
| Perfekt | ca. 72.000 | ca. 115 | ca. 186 |
| Gut | ca. 65.800 | ca. 134 | ca. 229 |
| Durchschnitt | ca. 60.100 | ca. 159 | ca. 279 |

Mit weniger Ziffern dauert es deutlich länger (z. B. perfekt mit 10 Ziffern: ca. 573 Rätsel). Der Test schlägt fehl, wenn der Shop vor 100 Endlos-Rätseln leer wäre.

Preise ändern: `src/game/shopCatalog.ts` und `src/game/avatars.ts`. Punkte ändern: `src/game/economy.ts`. Danach `npm run economy` ausführen.
