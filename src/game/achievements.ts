/** Errungenschaften: jede schaltet einen Titel frei, der unter dem Profilbild erscheint. */
import type { SaveData } from '../state/store';
import { TIER_COUNT, TIER_NAMES, levelsForTier } from './progression';
import { SHOP_ITEMS } from './shopCatalog';
import { TR_LEVELS, TR_MODES } from './timerush';

export interface Progress { done: boolean; cur: number; goal: number }
export interface Achievement {
  id: string;
  name: string;
  description: string;
  /** Titel, der freigeschaltet wird */
  title: string;
  check: (s: SaveData) => Progress;
}

const prog = (cur: number, goal: number): Progress => ({ done: cur >= goal, cur: Math.min(cur, goal), goal });
const flag = (ok: boolean): Progress => ({ done: ok, cur: ok ? 1 : 0, goal: 1 });

/** Anzahl gelöster Level bis einschließlich Stufe `tier` */
function solvedUpTo(s: SaveData, tier: number) {
  let cur = 0, goal = 0;
  for (let t = 0; t <= tier; t++) { cur += Math.min(s.tierSolved[t], levelsForTier(t)); goal += levelsForTier(t); }
  return prog(cur, goal);
}

const tierAch = (id: string, tier: number, title: string): Achievement => ({
  id, title,
  name: `Stufe ${TIER_NAMES[tier]}`,
  description: `Schließe alle Level bis einschließlich „${TIER_NAMES[tier]}“ ab.`,
  check: (s) => solvedUpTo(s, tier),
});

const shopItems = () => SHOP_ITEMS.filter((i) => i.price > 0);
const ownedShop = (s: SaveData) => shopItems().filter((i) => s.owned.includes(i.id));

/** Wie viele Level einer Stufe wurden perfekt gelöst (bestes Ergebnis über alle Stufen ab Bronze I) */
function bestPerfectTier(s: SaveData): Progress {
  let best = 0, goal = 10;
  for (let t = 2; t < TIER_COUNT; t++) {
    const n = s.perfect.filter((k) => k.startsWith(`${t}-`)).length;
    if (n / levelsForTier(t) > best / goal) { best = n; goal = levelsForTier(t); }
  }
  return prog(best, goal);
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'erster-tick', name: 'Der erste Tick', description: 'Löse dein erstes Level.', title: 'Zeitlehrling', check: (s) => prog(s.stats.levelsSolved, 1) },
  { id: 'tutorial', name: 'Pipps Freund', description: 'Schließe das Tutorial ab.', title: 'Pipps Freund', check: (s) => flag(s.tutorialDone) },
  tierAch('stufe-anfaenger', 1, 'Uhrwerk-Novize'),
  tierAch('stufe-bronze', 4, 'Bronzewächter'),
  tierAch('stufe-silber', 7, 'Silberklinge'),
  tierAch('stufe-gold', 10, 'Goldene Hand'),
  tierAch('stufe-platin', 13, 'Platinritter'),
  tierAch('stufe-diamant', 16, 'Diamantherz'),
  tierAch('stufe-meister', 19, 'Meister der Uhrwerke'),
  tierAch('stufe-grossmeister', 20, 'Zeitrichter'),
  { id: 'perfekt-10', name: 'Makellos', description: 'Löse 10 Level ohne Fehlversuch und ohne Hilfe.', title: 'Der Makellose', check: (s) => prog(s.stats.perfectSolved, 10) },
  { id: 'perfekt-100', name: 'Fehlerlose Seele', description: 'Löse 100 Level ohne Fehlversuch und ohne Hilfe.', title: 'Herakles', check: (s) => prog(s.stats.perfectSolved, 100) },
  { id: 'reine-stufe', name: 'Reine Stufe', description: 'Löse alle Level einer Stufe ab Bronze I perfekt.', title: 'Kristallklarer Geist', check: bestPerfectTier },
  { id: 'gm-perfekt', name: 'Heldentat', description: 'Löse ein Großmeister-Level ohne Fehlversuch und ohne Hilfe.', title: 'Siegfried', check: (s) => flag(s.stats.gmPerfect) },
  { id: 'tr-leicht', name: 'Flinker Funke', description: 'Schließe Timerush „Leicht“ ab.', title: 'Flinker Funke', check: (s) => prog(s.timerush.solved.leicht, TR_LEVELS) },
  { id: 'tr-mittel', name: 'Sturmläufer', description: 'Schließe Timerush „Mittel“ ab.', title: 'Sturmläufer', check: (s) => prog(s.timerush.solved.mittel, TR_LEVELS) },
  { id: 'tr-schwer', name: 'Herr des Augenblicks', description: 'Schließe Timerush „Schwer“ ab.', title: 'Herr des Augenblicks', check: (s) => prog(s.timerush.solved.schwer, TR_LEVELS) },
  { id: 'tr-blitz', name: 'Blitzschnell', description: 'Löse ein Timerush-Level in unter 10 Sekunden, ohne Hilfe.', title: 'Blitzklinge', check: (s) => flag(s.stats.trFastest !== null && s.stats.trFastest < 10) },
  { id: 'tr-knapp', name: 'In letzter Sekunde', description: 'Löse ein Timerush-Level ohne Hilfe mit höchstens 2 Sekunden Restzeit.', title: 'Tänzer am Abgrund', check: (s) => flag(s.stats.trClosest !== null && s.stats.trClosest <= 2) },
  { id: 'tr-unbeugsam', name: 'Unbeugsam', description: 'Schließe Timerush „Schwer“ ab, ohne dort jemals Zeit zu kaufen.', title: 'Der Unbeugsame', check: (s) => flag(s.timerush.solved.schwer >= TR_LEVELS && !s.stats.trTimeBought.schwer) },
  { id: 'endlos-1', name: 'Ins Unendliche', description: 'Löse dein erstes Endlos-Rätsel.', title: 'Grenzgänger', check: (s) => prog(s.endless.solved, 1) },
  { id: 'endlos-10', name: 'Ewiger Wanderer', description: 'Löse 10 Endlos-Rätsel.', title: 'Wanderer der Ewigkeit', check: (s) => prog(s.endless.solved, 10) },
  { id: 'endlos-100', name: 'Suche nach Unsterblichkeit', description: 'Löse 100 Endlos-Rätsel.', title: 'Gilgamesch', check: (s) => prog(s.endless.solved, 100) },
  { id: 'endlos-500', name: 'Jenseits der Zeit', description: 'Löse 500 Endlos-Rätsel.', title: 'Bezwinger der Ewigkeit', check: (s) => prog(s.endless.solved, 500) },
  { id: 'tr-endlos-10', name: 'Zeitjäger', description: 'Löse 10 Endlos-Timerush-Rätsel.', title: 'Zeitjäger', check: (s) => prog(s.timerush.endless.solved, 10) },
  { id: 'tr-endlos-100', name: 'Wettlauf gegen Chronos', description: 'Löse 100 Endlos-Timerush-Rätsel.', title: 'Erbe des Chronos', check: (s) => prog(s.timerush.endless.solved, 100) },
  { id: 'kauf-1', name: 'Erster Einkauf', description: 'Kaufe deinen ersten Artikel im Shop.', title: 'Sammler', check: (s) => prog(ownedShop(s).length, 1) },
  { id: 'kauf-15', name: 'Kunstkenner', description: 'Besitze 15 Artikel aus dem Shop.', title: 'Kunstkenner', check: (s) => prog(ownedShop(s).length, 15) },
  { id: 'kauf-legendaer', name: 'Schatzjäger', description: 'Kaufe einen legendären Artikel.', title: 'Schatzjäger', check: (s) => flag(ownedShop(s).some((i) => i.rarity === 'legendaer')) },
  { id: 'kauf-mythisch', name: 'Mythenträger', description: 'Kaufe einen mythischen Artikel.', title: 'Mythenträger', check: (s) => flag(ownedShop(s).some((i) => i.rarity === 'mythisch')) },
  { id: 'avatare-5', name: 'Maskenball', description: 'Besitze 5 Avatare.', title: 'Herr der tausend Gesichter', check: (s) => prog(SHOP_ITEMS.filter((i) => i.category === 'avatar' && s.owned.includes(i.id)).length, 5) },
  { id: 'kauf-alles', name: 'Herr der Kristalle', description: 'Kaufe alles im Shop.', title: 'Herr der Kristalle', check: (s) => prog(ownedShop(s).length, shopItems().length) },
  { id: 'punkte-10k', name: 'Goldschmied', description: 'Verdiene insgesamt 10.000 Punkte.', title: 'Goldschmied', check: (s) => prog(s.totalEarned, 10_000) },
  { id: 'punkte-100k', name: 'Goldene Berührung', description: 'Verdiene insgesamt 100.000 Punkte.', title: 'König Midas', check: (s) => prog(s.totalEarned, 100_000) },
  { id: 'unermuedlich', name: 'Unermüdlich', description: 'Scheitere 50-mal und gib trotzdem nicht auf.', title: 'Der Unermüdliche', check: (s) => prog(s.stats.fails, 50) },
  {
    id: 'vollender', name: 'Vollender', description: 'Schaffe alle Level im normalen Modus und im Timerush.', title: 'Der Vollender',
    check: (s) => {
      const stage = solvedUpTo(s, TIER_COUNT - 1);
      const tr = TR_MODES.reduce((a, m) => a + Math.min(s.timerush.solved[m], TR_LEVELS), 0);
      return prog(stage.cur + tr, stage.goal + TR_LEVELS * TR_MODES.length);
    },
  },
];

const LEGEND: Achievement = {
  id: 'legende', name: 'Legende von Chronara', description: 'Schalte alle anderen Errungenschaften frei.', title: 'Legende von Chronara',
  check: (s) => prog(ACHIEVEMENTS.filter((a) => a.id !== 'legende' && s.achievements.includes(a.id)).length, ACHIEVEMENTS.length - 1),
};
ACHIEVEMENTS.push(LEGEND);

export const achievementById = (id: string) => ACHIEVEMENTS.find((a) => a.id === id);
