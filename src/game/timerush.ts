/** Timerush: Ziffernblatt unter Zeitdruck lösen. Scheitern = neues Ziffernblatt. */
import { generatePuzzle, type GeneratedPuzzle } from './generator';
import { POINTS_PER_DIGIT } from './economy';

/** Interne Schlüssel bleiben (Spielstände), angezeigt werden die neuen Namen. */
export type TrMode = 'leicht' | 'mittel' | 'schwer';
export const TR_MODES: TrMode[] = ['leicht', 'mittel', 'schwer'];
export const TR_LEVELS = 25;

export const TR_INFO: Record<TrMode, { name: string; digits: number; seconds: number }> = {
  leicht: { name: 'Zeitreisender', digits: 7, seconds: 30 },
  mittel: { name: 'Zeitwächter', digits: 10, seconds: 60 },
  schwer: { name: 'Zeitrichter', digits: 13, seconds: 100 },
};

/** Endlos-Timerush: Ziffern per Regler 7–13 */
export const TR_ENDLESS_MIN = 7;
export const TR_ENDLESS_MAX = 13;

/** Zeitvorgabe passend zur Ziffernzahl: 7 → 30 s, 10 → 60 s, 13 → 100 s, dazwischen linear. */
export function secondsForDigits(n: number): number {
  const pts: [number, number][] = [[7, 30], [10, 60], [13, 100]];
  if (n <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const [n0, s0] = pts[i - 1];
    const [n1, s1] = pts[i];
    if (n <= n1) return Math.round(s0 + ((s1 - s0) * (n - n0)) / (n1 - n0));
  }
  return pts[pts.length - 1][1];
}

/** Grundpunkte eines Timerush-Levels (Stufen-Modi): 10 je Ziffer */
export const trBasePoints = (mode: TrMode) => POINTS_PER_DIGIT * TR_INFO[mode].digits;

export const TIME_PACK_SECONDS = 30;

/** Preis für +30 s: erster Kauf = Grundpunkte des Rätsels, jeder weitere im selben Rätsel doppelt so teuer. */
export function timePackPrice(base: number, alreadyBought: number): number {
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
