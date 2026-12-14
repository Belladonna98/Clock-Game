/**
 * Punkte-Ökonomie.
 * Die Zahlen sind so abgestimmt, dass der Shop selbst bei perfektem Spiel erst nach einigen
 * Endlos-Leveln komplett leergekauft ist (siehe docs/OEKONOMIE.md und scripts/economy.test.ts).
 */

export const POINTS_PER_DIGIT = 10;
export const ENDLESS_MULTIPLIER = 2;
export const BONUS_NO_FAIL = 0.3; // +30 % ohne Fehlversuch
export const BONUS_NO_HINT = 0.2; // +20 % ohne Hinweis/Lösungsschritt

export interface RewardInput {
  n: number;
  failed: boolean;
  usedHelp: boolean;
  endless?: boolean;
}

export interface Reward {
  base: number;
  noFailBonus: number;
  noHintBonus: number;
  total: number;
}

export function levelReward({ n, failed, usedHelp, endless }: RewardInput): Reward {
  const base = POINTS_PER_DIGIT * n * (endless ? ENDLESS_MULTIPLIER : 1);
  const noFailBonus = failed ? 0 : Math.round(base * BONUS_NO_FAIL);
  const noHintBonus = usedHelp ? 0 : Math.round(base * BONUS_NO_HINT);
  return { base, noFailBonus, noHintBonus, total: base + noFailBonus + noHintBonus };
}

/** Preis „Hinweis“ (zeigt ein Feld, von dem aus es noch lösbar ist) */
export const hintPrice = (n: number) => 4 * n;
/** Preis „Lösungsschritt“ (führt den nächsten richtigen Zug aus) */
export const stepPrice = (n: number) => 8 * n;
