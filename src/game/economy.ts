/**
 * Punkte-Ökonomie.
 * Die Zahlen sind so abgestimmt, dass der Shop erst nach mehr als 100 Endlos-Rätseln komplett
 * leergekauft ist (siehe docs/OEKONOMIE.md und scripts/economy.test.ts).
 */
import { GROSSMEISTER, MEISTER, digitsForTier } from './progression';

export const POINTS_PER_DIGIT = 10;
export const BONUS_NO_FAIL = 0.3; // +30 % ohne Fehlversuch
export const BONUS_NO_HINT = 0.2; // +20 % ohne Hinweis/Lösungsschritt/Zeitkauf
export const TIME_BONUS_MAX = 0.5; // Timerush: bis +50 % je nach übriger Zeit

/** Grundpunkte eines Rang-Levels: Rekrut bis Diamant 10 je Ziffer, Meister ×2 Diamant, Großmeister ×2 Meister */
export function tierBasePoints(tier: number): number {
  const diamant = POINTS_PER_DIGIT * digitsForTier(MEISTER - 1);
  if (tier === MEISTER) return diamant * 2;
  if (tier === GROSSMEISTER) return diamant * 4;
  return POINTS_PER_DIGIT * digitsForTier(tier);
}

/** Endlosmodi: Grundwert eines 5-Ziffern-Rätsels und Faktor je Ziffernzahl */
export const ENDLESS_BASE = 40;
export const ENDLESS_FACTOR: Record<number, number> = {
  5: 1, 6: 1.5, 7: 2, 8: 3, 9: 4, 10: 6, 11: 8, 12: 11, 13: 15, 14: 20, 15: 30,
};
export const endlessBasePoints = (n: number) => Math.round(ENDLESS_BASE * (ENDLESS_FACTOR[n] ?? 1));

export interface RewardInput {
  /** Grundpunkte (siehe tierBasePoints / endlessBasePoints / Timerush) */
  base: number;
  failed: boolean;
  usedHelp: boolean;
  /** Timerush: Anteil der übrigen Zeit (0..1) */
  timeLeftRatio?: number;
}

export interface Reward {
  base: number;
  noFailBonus: number;
  noHintBonus: number;
  timeBonus: number;
  total: number;
}

export function levelReward({ base, failed, usedHelp, timeLeftRatio }: RewardInput): Reward {
  const noFailBonus = failed ? 0 : Math.round(base * BONUS_NO_FAIL);
  const noHintBonus = usedHelp ? 0 : Math.round(base * BONUS_NO_HINT);
  const timeBonus = timeLeftRatio === undefined ? 0 : Math.round(base * TIME_BONUS_MAX * Math.min(1, Math.max(0, timeLeftRatio)));
  return { base, noFailBonus, noHintBonus, timeBonus, total: base + noFailBonus + noHintBonus + timeBonus };
}

/** Preis „Hinweis“ (zeigt ein Feld, von dem aus es noch lösbar ist): 40 % der Grundpunkte */
export const hintPrice = (base: number) => Math.max(10, Math.round(base * 0.4));
/** Preis „Lösungsschritt“ (führt den nächsten richtigen Zug aus): 80 % der Grundpunkte */
export const stepPrice = (base: number) => Math.max(20, Math.round(base * 0.8));
