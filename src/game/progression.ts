/** Stufen, Level, Seeds und Schwierigkeitskurve. */
import { generatePuzzle, type GeneratedPuzzle } from './generator';

/** Level je Stufe: Rekrut und Anfänger 5, Bronze I bis Meister III je 10, Großmeister 25 */
export function levelsForTier(tier: number): number {
  if (tier <= 1) return 5;
  if (tier >= TIER_COUNT - 1) return 25;
  return 10;
}
export const MIN_DIGITS = 5;
export const MAX_DIGITS = 25;

export const TIER_NAMES = [
  'Rekrut', 'Anfänger',
  'Bronze I', 'Bronze II', 'Bronze III',
  'Silber I', 'Silber II', 'Silber III',
  'Gold I', 'Gold II', 'Gold III',
  'Platin I', 'Platin II', 'Platin III',
  'Diamant I', 'Diamant II', 'Diamant III',
  'Meister I', 'Meister II', 'Meister III',
  'Großmeister',
] as const;

export const TIER_COUNT = TIER_NAMES.length; // 21 Stufen: 5 bis 25 Ziffern

/** Rang-Familie für Farben/Abzeichen */
export function tierFamily(tier: number): 'rekrut' | 'bronze' | 'silber' | 'gold' | 'platin' | 'diamant' | 'meister' | 'grossmeister' {
  const name = TIER_NAMES[tier];
  if (tier <= 1) return 'rekrut';
  if (name.startsWith('Bronze')) return 'bronze';
  if (name.startsWith('Silber')) return 'silber';
  if (name.startsWith('Gold')) return 'gold';
  if (name.startsWith('Platin')) return 'platin';
  if (name.startsWith('Diamant')) return 'diamant';
  if (name.startsWith('Meister')) return 'meister';
  return 'grossmeister';
}

/** Stufe 0 = 5 Ziffern, Stufe 20 = 25 Ziffern */
export const digitsForTier = (tier: number) => MIN_DIGITS + tier;

/** Fester Seed je Level: dasselbe Level ist immer dasselbe Rätsel (auch nach Scheitern). */
export const levelSeed = (tier: number, level: number) => `stufe-${tier + 1}-level-${level + 1}`;

/**
 * Schwierigkeit innerhalb einer Stufe: Level 1 eher leicht, Level 25 nahe am schwersten Kandidaten.
 * Die ersten beiden Stufen sind etwas gnädiger.
 */
export function levelDifficulty(tier: number, level: number): number {
  const t = level / Math.max(1, levelsForTier(tier) - 1);
  const start = tier <= 1 ? 0.0 : 0.15;
  const end = tier <= 1 ? 0.75 : 0.95;
  return start + (end - start) * t;
}

export function puzzleForLevel(tier: number, level: number): GeneratedPuzzle {
  return generatePuzzle(digitsForTier(tier), levelSeed(tier, level), {
    difficulty: levelDifficulty(tier, level),
    candidates: 13,
  });
}

export const totalStageLevels = () => Array.from({ length: TIER_COUNT }, (_, t) => levelsForTier(t)).reduce((a, b) => a + b, 0);

/** Endlosmodus: mittlere bis hohe Schwierigkeit, Seed wird gespeichert. */
export function puzzleForEndless(n: number, seed: string): GeneratedPuzzle {
  return generatePuzzle(n, `endlos-${seed}`, { difficulty: 0.7, candidates: 13 });
}
