/**
 * Errungenschaften: jede schaltet einen Titel frei, der unter dem Profilbild erscheint.
 * Regel: Keine ist verpassbar. Alles lässt sich jederzeit nachholen (Level wiederholen, Endlosmodi).
 */
import type { SaveData } from '../state/store';
import { MAX_DIGITS, MIN_DIGITS, TIER_COUNT, TIER_NAMES, levelsForTier } from './progression';
import { SHOP_ITEMS, DEFAULT_EQUIPPED, type Category } from './shopCatalog';
import { TR_INFO, TR_LEVELS, TR_MODES } from './timerush';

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

const rankAch = (tier: number, title: string): Achievement => ({
  id: `rang-${TIER_NAMES[tier].toLowerCase().replace('ß', 'ss')}`,
  title,
  name: `Rang ${TIER_NAMES[tier]}`,
  description: `Schließe alle ${levelsForTier(tier)} Level des Rangs „${TIER_NAMES[tier]}“ ab.`,
  check: (s) => prog(Math.min(s.tierSolved[tier], levelsForTier(tier)), levelsForTier(tier)),
});

const shopItems = () => SHOP_ITEMS.filter((i) => i.price > 0);
const ownedShop = (s: SaveData) => shopItems().filter((i) => s.owned.includes(i.id));
const trName = (m: keyof typeof TR_INFO) => TR_INFO[m].name;

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'erster-tick', name: 'Der erste Tick', description: 'Löse dein erstes Level.', title: 'Zeitlehrling', check: (s) => prog(s.stats.levelsSolved, 1) },
  { id: 'tutorial', name: 'Pipps Freund', description: 'Schließe das Tutorial ab.', title: 'Pipps Freund', check: (s) => flag(s.tutorialDone) },
  rankAch(0, 'Uhrwerk-Novize'),
  rankAch(1, 'Bronzewächter'),
  rankAch(2, 'Silberklinge'),
  rankAch(3, 'Goldene Hand'),
  rankAch(4, 'Platinritter'),
  rankAch(5, 'Saphirseher'),
  rankAch(6, 'Smaragdhüter'),
  rankAch(7, 'Rubinherz'),
  rankAch(8, 'Diamantherz'),
  rankAch(9, 'Meister der Uhrwerke'),
  rankAch(10, 'Zeitenbezwinger'),
  { id: 'perfekt-10', name: 'Makellos', description: 'Löse 10 Rätsel ohne Fehlversuch und ohne Hilfe.', title: 'Der Makellose', check: (s) => prog(s.stats.perfectSolved, 10) },
  { id: 'perfekt-100', name: 'Fehlerlose Seele', description: 'Löse 100 Rätsel ohne Fehlversuch und ohne Hilfe.', title: 'Herakles', check: (s) => prog(s.stats.perfectSolved, 100) },
  {
    id: 'reine-stufe', name: 'Reine Stufe', title: 'Kristallklarer Geist',
    description: 'Schließe insgesamt 25 verschiedene Level perfekt ab (Ränge oder Timerush, Wiederholungen zählen).',
    check: (s) => prog(s.perfect.length, 25),
  },
  { id: 'gm-perfekt', name: 'Heldentat', description: 'Löse ein Großmeister-Level ohne Fehlversuch.', title: 'Siegfried', check: (s) => flag(s.stats.gmPerfect) },
  { id: 'tr-leicht', name: 'Flinker Funke', description: `Schließe Timerush „${trName('leicht')}“ ab.`, title: 'Zeitreisender', check: (s) => prog(s.timerush.solved.leicht, TR_LEVELS) },
  { id: 'tr-mittel', name: 'Sturmläufer', description: `Schließe Timerush „${trName('mittel')}“ ab.`, title: 'Zeitwächter', check: (s) => prog(s.timerush.solved.mittel, TR_LEVELS) },
  { id: 'tr-schwer', name: 'Herr des Augenblicks', description: `Schließe Timerush „${trName('schwer')}“ ab.`, title: 'Zeitrichter', check: (s) => prog(s.timerush.solved.schwer, TR_LEVELS) },
  { id: 'tr-blitz', name: 'Blitzschnell', description: 'Löse ein Timerush-Rätsel in unter 10 Sekunden, ohne Hilfe.', title: 'Blitzklinge', check: (s) => flag(s.stats.trFastest !== null && s.stats.trFastest < 10) },
  { id: 'tr-knapp', name: 'In letzter Sekunde', description: 'Löse ein Timerush-Rätsel ohne Hilfe mit höchstens 2 Sekunden Restzeit.', title: 'Tänzer am Abgrund', check: (s) => flag(s.stats.trClosest !== null && s.stats.trClosest <= 2) },
  {
    id: 'tr-unbeugsam', name: 'Unbeugsam', title: 'Der Unbeugsame',
    description: 'Schaffe 100 Timerush-Rätsel, ohne Zeit zu kaufen (verschiedene Level und Endlos-Timerush zählen zusammen).',
    check: (s) => prog(s.stats.trNoBuy.length + s.stats.trNoBuyEndless, 100),
  },
  { id: 'endlos-1', name: 'Ins Unendliche', description: 'Löse dein erstes Endlos-Rätsel.', title: 'Grenzgänger', check: (s) => prog(s.endless.solved, 1) },
  { id: 'endlos-10', name: 'Ewiger Wanderer', description: 'Löse 10 Endlos-Rätsel.', title: 'Wanderer der Ewigkeit', check: (s) => prog(s.endless.solved, 10) },
  { id: 'endlos-50', name: 'Jenseits der Zeit', description: 'Löse 50 Endlos-Rätsel.', title: 'Bezwinger der Ewigkeit', check: (s) => prog(s.endless.solved, 50) },
  { id: 'endlos-100', name: 'Suche nach Unsterblichkeit', description: 'Löse 100 Endlos-Rätsel.', title: 'Gilgamesch', check: (s) => prog(s.endless.solved, 100) },
  { id: 'tr-endlos-1', name: 'Wettlauf beginnt', description: 'Löse dein erstes Endlos-Timerush-Rätsel.', title: 'Sekundenjäger', check: (s) => prog(s.timerush.endless.solved, 1) },
  { id: 'tr-endlos-10', name: 'Zeitjäger', description: 'Löse 10 Endlos-Timerush-Rätsel.', title: 'Zeitjäger', check: (s) => prog(s.timerush.endless.solved, 10) },
  { id: 'tr-endlos-25', name: 'Rastlos', description: 'Löse 25 Endlos-Timerush-Rätsel.', title: 'Der Rastlose', check: (s) => prog(s.timerush.endless.solved, 25) },
  { id: 'tr-endlos-50', name: 'Wettlauf gegen Chronos', description: 'Löse 50 Endlos-Timerush-Rätsel.', title: 'Erbe des Chronos', check: (s) => prog(s.timerush.endless.solved, 50) },
  { id: 'kauf-1', name: 'Erster Einkauf', description: 'Kaufe deinen ersten Artikel im Shop.', title: 'Sammler', check: (s) => prog(ownedShop(s).length, 1) },
  { id: 'kauf-15', name: 'Kunstkenner', description: 'Besitze 15 Artikel aus dem Shop.', title: 'Kunstkenner', check: (s) => prog(ownedShop(s).length, 15) },
  { id: 'kauf-legendaer', name: 'Schatzjäger', description: 'Kaufe einen legendären Artikel.', title: 'Schatzjäger', check: (s) => flag(ownedShop(s).some((i) => i.rarity === 'legendaer')) },
  { id: 'kauf-mythisch', name: 'Mythenträger', description: 'Kaufe einen mythischen Artikel.', title: 'Mythenträger', check: (s) => flag(ownedShop(s).some((i) => i.rarity === 'mythisch')) },
  { id: 'avatare-5', name: 'Maskenball', description: 'Besitze 5 Profilbilder.', title: 'Herr der tausend Gesichter', check: (s) => prog(SHOP_ITEMS.filter((i) => i.category === 'avatar' && !i.reward && s.owned.includes(i.id)).length, 5) },
  { id: 'kauf-alles', name: 'Herr der Kristalle', description: 'Kaufe alles im Shop.', title: 'Herr der Kristalle', check: (s) => prog(ownedShop(s).length, shopItems().length) },
  { id: 'punkte-10k', name: 'Goldschmied', description: 'Verdiene insgesamt 10.000 Punkte.', title: 'Goldschmied', check: (s) => prog(s.totalEarned, 10_000) },
  { id: 'punkte-100k', name: 'Goldene Berührung', description: 'Verdiene insgesamt 100.000 Punkte.', title: 'König Midas', check: (s) => prog(s.totalEarned, 100_000) },
  { id: 'unermuedlich', name: 'Unermüdlich', description: 'Scheitere 50-mal und gib trotzdem nicht auf.', title: 'Der Unermüdliche', check: (s) => prog(s.stats.fails, 50) },
  // ----- neu in v3 -----
  { id: 'zeitschleife', name: 'Und täglich tickt die Uhr', description: 'Scheitere mindestens 3-mal am selben Rätsel und löse es dann doch.', title: 'Gefangener der Zeitschleife', check: (s) => prog(s.stats.comebacks, 1) },
  { id: 'hilfe-25', name: 'Pipp, hilf mir!', description: 'Hol dir insgesamt 25-mal Hilfe (Hinweis, Lösungsschritt oder Zeit).', title: 'Pipps Stammkunde', check: (s) => prog(s.stats.helpsUsed, 25) },
  {
    id: 'ziffernsammler', name: 'Ziffernsammler', description: `Löse je eine Uhr mit jeder Ziffernzahl von ${MIN_DIGITS} bis ${MAX_DIGITS}.`, title: 'Herr aller Zahlen',
    check: (s) => prog(s.stats.digitsSolved.filter((d) => d >= MIN_DIGITS && d <= MAX_DIGITS).length, MAX_DIGITS - MIN_DIGITS + 1),
  },
  { id: 'serie-10', name: 'Kein Blick zurück', description: 'Löse 10 Rätsel hintereinander perfekt.', title: 'Der Unaufhaltsame', check: (s) => prog(s.stats.bestPerfectStreak, 10) },
  { id: 'propeller', name: 'Zahnradflüsterer', description: 'Löse ein Großmeister-Level, während sich der Propeller mindestens 5-mal dreht.', title: 'Herr der Zahnräder', check: (s) => flag(s.stats.propellerSolve) },
  { id: 'drachenhort', name: 'Drachenhort', description: 'Habe 25.000 Punkte gleichzeitig auf dem Konto.', title: 'Hüter des Horts', check: (s) => prog(s.stats.maxPoints, 25_000) },
  {
    id: 'zeitloser-stil', name: 'Zeitloser Stil', description: 'Trage in allen sieben Kategorien gleichzeitig etwas anderes als die Grundausstattung.', title: 'Modezar der Zeit',
    check: (s) => prog((Object.keys(DEFAULT_EQUIPPED) as Category[]).filter((c) => s.equipped[c] !== DEFAULT_EQUIPPED[c]).length, 7),
  },
  {
    id: 'vollender', name: 'Vollender', description: 'Schaffe alle Level der Ränge und des Timerush.', title: 'Der Vollender',
    check: (s) => {
      let cur = 0, goal = 0;
      for (let t = 0; t < TIER_COUNT; t++) { cur += Math.min(s.tierSolved[t], levelsForTier(t)); goal += levelsForTier(t); }
      const tr = TR_MODES.reduce((a, m) => a + Math.min(s.timerush.solved[m], TR_LEVELS), 0);
      return prog(cur + tr, goal + TR_LEVELS * TR_MODES.length);
    },
  },
];

/** Höchste Errungenschaft: schaltet das komplette Chronosphären-Set frei (siehe shopCatalog, reward: 'legende'). */
export const LEGEND_TITLE = 'Herr der Zeit';
const LEGEND: Achievement = {
  id: 'legende', name: 'Legende von Chronara', description: 'Schalte alle anderen Errungenschaften frei. Belohnung: das komplette Chronosphären-Set.', title: LEGEND_TITLE,
  check: (s) => prog(ACHIEVEMENTS.filter((a) => a.id !== 'legende' && s.achievements.includes(a.id)).length, ACHIEVEMENTS.length - 1),
};
ACHIEVEMENTS.push(LEGEND);

export const achievementById = (id: string) => ACHIEVEMENTS.find((a) => a.id === id);
