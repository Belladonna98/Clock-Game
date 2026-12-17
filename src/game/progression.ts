/** Ränge, Level, Freischaltung, Seeds und Schwierigkeitskurve. */
import { generatePuzzle, type GeneratedPuzzle } from './generator';

/** 11 Ränge, jeder mit genau einer Stufe. Ziffern: Rekrut 5 … Großmeister 15. */
export const TIER_NAMES = [
  'Rekrut', 'Bronze', 'Silber', 'Gold', 'Platin', 'Saphir', 'Smaragd', 'Rubin', 'Diamant', 'Meister', 'Großmeister',
] as const;

export const TIER_COUNT = TIER_NAMES.length;
export const MEISTER = 9;
export const GROSSMEISTER = 10;

export type TierFamily = 'rekrut' | 'bronze' | 'silber' | 'gold' | 'platin' | 'saphir' | 'smaragd' | 'rubin' | 'diamant' | 'meister' | 'grossmeister';
const FAMILIES: TierFamily[] = ['rekrut', 'bronze', 'silber', 'gold', 'platin', 'saphir', 'smaragd', 'rubin', 'diamant', 'meister', 'grossmeister'];

/** Rang-Familie für Farben/Abzeichen */
export const tierFamily = (tier: number): TierFamily => FAMILIES[tier];

/** Level je Rang: Rekrut 5, alle anderen 25 */
export const levelsForTier = (tier: number): number => (tier === 0 ? 5 : 25);

export const MIN_DIGITS = 5;
export const MAX_DIGITS = 15;

/** Rang 0 = 5 Ziffern, Rang 10 = 15 Ziffern */
export const digitsForTier = (tier: number) => MIN_DIGITS + tier;

/** In Meister und Großmeister gibt es keine Hilfen (Hinweis, Lösungsschritt). */
export const helpAllowed = (tier: number) => tier < MEISTER;

/** Nur Großmeister: Propeller-Hindernis */
export const hasPropeller = (tier: number) => tier === GROSSMEISTER;

/**
 * Freischaltung: „alle“ = jeder genannte Rang komplett, „einer“ = mindestens einer komplett.
 * Gleichzeitig freigeschaltete Ränge können in beliebiger Reihenfolge gespielt werden.
 */
export interface Requirement { kind: 'alle' | 'einer'; tiers: number[] }
export const TIER_REQUIREMENTS: (Requirement | null)[] = [
  null,
  { kind: 'alle', tiers: [0] },
  { kind: 'alle', tiers: [0] },
  { kind: 'alle', tiers: [0] },
  { kind: 'einer', tiers: [1, 2, 3] },
  { kind: 'alle', tiers: [1, 2, 3, 4] },
  { kind: 'alle', tiers: [1, 2, 3, 4] },
  { kind: 'alle', tiers: [1, 2, 3, 4] },
  { kind: 'einer', tiers: [5, 6, 7] },
  { kind: 'alle', tiers: [5, 6, 7, 8] },
  { kind: 'alle', tiers: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] },
];

const joinNames = (tiers: number[], word: string) => {
  const names = tiers.map((t) => TIER_NAMES[t]);
  return names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} ${word} ${names[names.length - 1]}`;
};

/** Text für gesperrte Ränge, z. B. „Schließe Bronze, Silber oder Gold komplett ab“ */
export function requirementText(tier: number): string {
  const req = TIER_REQUIREMENTS[tier];
  if (!req) return '';
  if (tier === GROSSMEISTER) return 'Schließe alle anderen Ränge komplett ab';
  return `Schließe ${joinNames(req.tiers, req.kind === 'alle' ? 'und' : 'oder')} komplett ab`;
}

/** Fester Seed je Level: dasselbe Level ist immer dasselbe Rätsel (auch nach Scheitern). */
export const levelSeed = (tier: number, level: number) => `rang-${tier + 1}-level-${level + 1}`;

/** Schwierigkeit innerhalb eines Rangs: Level 1 eher leicht, Level 25 nahe am schwersten Kandidaten. */
export function levelDifficulty(tier: number, level: number): number {
  const t = level / Math.max(1, levelsForTier(tier) - 1);
  const start = tier === 0 ? 0.0 : 0.15;
  const end = tier === 0 ? 0.75 : 0.95;
  return start + (end - start) * t;
}

export function puzzleForLevel(tier: number, level: number): GeneratedPuzzle {
  return generatePuzzle(digitsForTier(tier), levelSeed(tier, level), {
    difficulty: levelDifficulty(tier, level),
    candidates: 13,
  });
}

export const totalStageLevels = () => Array.from({ length: TIER_COUNT }, (_, t) => levelsForTier(t)).reduce((a, b) => a + b, 0);

/** Endlosmodus: Ziffern per Regler 5–15 */
export const ENDLESS_MIN = 5;
export const ENDLESS_MAX = 15;

/** Endlosmodus: mittlere bis hohe Schwierigkeit, Seed wird gespeichert. */
export function puzzleForEndless(n: number, seed: string): GeneratedPuzzle {
  return generatePuzzle(n, `endlos-${seed}`, { difficulty: 0.7, candidates: 13 });
}
