/**
 * Löser für das Uhren-Rätsel.
 * Gesucht sind gerichtete Hamiltonpfade (jedes Feld hat höchstens 2 ausgehende Kanten).
 * Technik: Tiefensuche mit Memoisierung über (Bitmaske der besuchten Felder, aktuelles Feld)
 * und frühem Abbruch, wenn ein unbesuchtes Feld nicht mehr erreichbar ist.
 */
import { type Puzzle, uniqueTargets } from './rules';

/** Ab dieser Anzahl hören wir auf, Lösungen exakt zu zählen (reicht für die Schwierigkeit). */
export const SOLUTION_CAP = 1_000_000;

export interface Analysis {
  /** Anzahl aller Lösungen (über alle Startfelder, gekappt bei SOLUTION_CAP). */
  solutions: number;
  /** Lösungen je Startfeld. */
  perStart: number[];
  /** Startfelder, von denen aus mindestens eine Lösung existiert. */
  startPositions: number[];
}

export class Solver {
  readonly n: number;
  readonly full: number;
  private readonly out: number[][];
  /** Bitmaske der Felder, die auf Feld i zeigen. */
  private readonly inMask: number[];
  private readonly memo = new Map<number, number>();

  constructor(readonly puzzle: Puzzle) {
    const n = puzzle.n;
    if (n > 30) throw new Error('Maximal 30 Felder unterstützt');
    this.n = n;
    this.full = n === 32 ? 0xffffffff : (1 << n) - 1;
    this.out = Array.from({ length: n }, (_, i) => uniqueTargets(puzzle, i));
    this.inMask = Array(n).fill(0);
    this.out.forEach((ts, i) => ts.forEach((t) => (this.inMask[t] |= 1 << i)));
  }

  static maskOf(path: number[]): number {
    let m = 0;
    for (const p of path) m |= 1 << p;
    return m;
  }

  /**
   * Schneller Unmöglichkeits-Test: Jedes unbesuchte Feld braucht einen möglichen Vorgänger
   * (unbesuchtes Feld oder das aktuelle). Und höchstens ein unbesuchtes Feld darf eine
   * Sackgasse sein (das wäre dann zwingend das letzte Feld).
   */
  private hopeless(mask: number, pos: number): boolean {
    const free = this.full & ~mask;
    const allowedPred = free | (1 << pos);
    let deadEnds = 0;
    for (let i = 0; i < this.n; i++) {
      if (!(free & (1 << i))) continue;
      if ((this.inMask[i] & allowedPred & ~(1 << i)) === 0) return true;
      let hasOut = false;
      for (const t of this.out[i]) if (free & (1 << t) && t !== i) { hasOut = true; break; }
      if (!hasOut && ++deadEnds > 1) return true;
    }
    return false;
  }

  /** Anzahl der Möglichkeiten, das Rätsel ab (mask, pos) zu beenden. */
  countFrom(mask: number, pos: number): number {
    if (mask === this.full) return 1;
    const key = mask * 32 + pos;
    const hit = this.memo.get(key);
    if (hit !== undefined) return hit;
    let total = 0;
    if (!this.hopeless(mask, pos)) {
      for (const t of this.out[pos]) {
        if (mask & (1 << t)) continue;
        total += this.countFrom(mask | (1 << t), t);
        if (total >= SOLUTION_CAP) { total = SOLUTION_CAP; break; }
      }
    }
    this.memo.set(key, total);
    return total;
  }

  /** Lösungen ab einem Spielzustand (Pfad). Leerer Pfad = Summe über alle Startfelder. */
  countForPath(path: number[]): number {
    if (path.length === 0) return this.analyze().solutions;
    return this.countFrom(Solver.maskOf(path), path[path.length - 1]);
  }

  isSolvable(path: number[]): boolean {
    return this.countForPath(path) > 0;
  }

  private cachedAnalysis?: Analysis;

  analyze(): Analysis {
    if (this.cachedAnalysis) return this.cachedAnalysis;
    const perStart: number[] = [];
    let solutions = 0;
    for (let s = 0; s < this.n; s++) {
      const c = this.countFrom(1 << s, s);
      perStart.push(c);
      solutions = Math.min(SOLUTION_CAP, solutions + c);
    }
    const startPositions = perStart.flatMap((c, i) => (c > 0 ? [i] : []));
    this.cachedAnalysis = { solutions, perStart, startPositions };
    return this.cachedAnalysis;
  }

  /**
   * Bester nächster Zug ab dem Zustand: das Feld mit den meisten verbleibenden Lösungen.
   * Leerer Pfad -> bestes Startfeld. null, wenn der Zustand unlösbar ist.
   */
  bestMove(path: number[]): number | null {
    if (path.length === 0) {
      const { perStart } = this.analyze();
      let best = -1;
      perStart.forEach((c, i) => { if (c > 0 && (best < 0 || c > perStart[best])) best = i; });
      return best < 0 ? null : best;
    }
    if (path.length === this.n) return null;
    const mask = Solver.maskOf(path);
    const pos = path[path.length - 1];
    let best: number | null = null;
    let bestCount = 0;
    for (const t of this.out[pos]) {
      if (mask & (1 << t)) continue;
      const c = this.countFrom(mask | (1 << t), t);
      if (c > bestCount) { bestCount = c; best = t; }
    }
    return best;
  }

  /** Alle Züge (bzw. Startfelder), von denen aus noch eine Lösung möglich ist. */
  goodMoves(path: number[]): number[] {
    if (path.length === 0) return this.analyze().startPositions;
    const mask = Solver.maskOf(path);
    const pos = path[path.length - 1];
    return this.out[pos].filter((t) => !(mask & (1 << t)) && this.countFrom(mask | (1 << t), t) > 0);
  }

  /** Eine vollständige Lösung ab dem gegebenen Pfad (oder null). */
  solve(path: number[] = []): number[] | null {
    const result = [...path];
    while (result.length < this.n) {
      const m = this.bestMove(result);
      if (m === null) return null;
      result.push(m);
    }
    return result;
  }
}

/** Bequemlichkeits-Funktion. */
export function analyzePuzzle(p: Puzzle): Analysis {
  return new Solver(p).analyze();
}
