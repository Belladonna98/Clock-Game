/** Timerush: Ziffernblatt unter Zeitdruck lösen. Scheitern = neues Ziffernblatt. */
import { generatePuzzle, type GeneratedPuzzle } from './generator';
import { POINTS_PER_DIGIT, ENDLESS_MULTIPLIER } from './economy';

export type TrMode = 'leicht' | 'mittel' | 'schwer';
export const TR_MODES: TrMode[] = ['leicht', 'mittel', 'schwer'];
export const TR_LEVELS = 25;

export const TR_INFO: Record<TrMode, { name: string; digits: number; seconds: number }> = {
  leicht: { name: 'Leicht', digits: 7, seconds: 30 },
  mittel: { name: 'Mittel', digits: 10, seconds: 60 },
  schwer: { name: 'Schwer', digits: 15, seconds: 150 },
};

/** Zeitvorgabe passend zur Ziffernzahl (für Endlos-Timerush). Stützpunkte: 7→30 s, 10→60 s, 15→150 s. */
export function secondsForDigits(n: number): number {
  const table: Record<number, number> = { 5: 20, 6: 25, 7: 30, 8: 40, 9: 50, 10: 60, 11: 75, 12: 90, 13: 110, 14: 130, 15: 150 };
  if (table[n]) return table[n];
  return 150 + (n - 15) * 25; // 25 Ziffern -> 400 s
}

export const TIME_PACK_SECONDS = 30;

/** Preis für +30 s: erster Kauf = Grundbelohnung des Levels, jeder weitere im selben Level doppelt so teuer. */
export function timePackPrice(n: number, alreadyBought: number, endless = false): number {
  const base = POINTS_PER_DIGIT * n * (endless ? ENDLESS_MULTIPLIER : 1);
  return base * 2 ** alreadyBought;
}

export function puzzleForTimerush(mode: TrMode, level: number, seed: string): GeneratedPuzzle {
  return generatePuzzle(TR_INFO[mode].digits, `tr-${mode}-${level}-${seed}`, {
    difficulty: 0.1 + (0.8 * level) / (TR_LEVELS - 1),
    candidates: 11,
  });
}

export function puzzleForEndlessTimerush(n: number, seed: string): GeneratedPuzzle {
  return generatePuzzle(n, `tr-endlos-${seed}`, { difficulty: 0.6, candidates: 11 });
}
