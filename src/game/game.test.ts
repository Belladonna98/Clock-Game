import { describe, expect, test } from 'vitest';
import { createRng } from './rng';
import { generatePuzzle } from './generator';
import { Solver } from './solver';
import { applyMove, isValidSolution, legalMoves, status, targets, type Puzzle } from './rules';
import { LEVELS_PER_TIER, TIER_COUNT, TIER_NAMES, digitsForTier, puzzleForLevel } from './progression';

describe('Regeln', () => {
  const p: Puzzle = { n: 6, values: [1, 2, 3, 1, 2, 3], seed: 't' };
  test('Zeiger zeigen v Schritte in beide Richtungen', () => {
    expect(targets(p, 0)).toEqual([1, 5]);
    expect(targets(p, 2)).toEqual([5, 5]); // v = N/2 -> beide Zeiger auf dasselbe Feld
  });
  test('verbrauchte Felder sind nicht wählbar, Sackgasse = verloren', () => {
    let s = { path: [] as number[] };
    expect(status(p, s)).toBe('start');
    s = applyMove(p, s, 0);
    expect(legalMoves(p, s).sort()).toEqual([1, 5]);
    s = applyMove(p, s, 1); // Wert 2 -> 3 oder 5
    s = applyMove(p, s, 3); // Wert 1 -> 4 oder 2
    s = applyMove(p, s, 2); // Wert 3 -> 5
    s = applyMove(p, s, 5); // Wert 3 -> 2 (verbraucht) -> verloren
    expect(status(p, s)).toBe('lost');
    expect(() => applyMove(p, s, 2)).toThrow();
  });
});

describe('Solver', () => {
  test('N = 5: jede Kombination ist lösbar (alle 2^5 Belegungen)', () => {
    for (let mask = 0; mask < 32; mask++) {
      const values = Array.from({ length: 5 }, (_, i) => ((mask >> i) & 1) + 1);
      expect(new Solver({ n: 5, values, seed: '' }).analyze().solutions).toBeGreaterThan(0);
    }
  });

  test('ab N = 6 gibt es unlösbare Rätsel', () => {
    // alle Felder Wert 3 bei N=6: von jedem Feld nur ein Ziel, Paare 0<->3 -> unlösbar
    expect(new Solver({ n: 6, values: [3, 3, 3, 3, 3, 3], seed: '' }).analyze().solutions).toBe(0);
  });

  test('Anteil lösbarer Rätsel passt zu bekannten Werten (N = 8 ca. 51 %)', () => {
    let solvable = 0, total = 0;
    const n = 8;
    const rec = (i: number, values: number[]) => {
      if (i === n) { total++; if (new Solver({ n, values, seed: '' }).analyze().solutions > 0) solvable++; return; }
      for (let v = 1; v <= 4; v++) { values[i] = v; rec(i + 1, values); }
    };
    rec(0, Array(n).fill(1));
    expect(total).toBe(65536);
    expect(solvable / total).toBeGreaterThan(0.48);
    expect(solvable / total).toBeLessThan(0.54);
  });

  test('Solver findet gültige Lösung und erkennt Sackgassen', () => {
    const p = generatePuzzle(12, 'solver-test');
    const solver = new Solver(p);
    const sol = solver.solve();
    expect(sol).not.toBeNull();
    expect(isValidSolution(p, sol!)).toBe(true);
  });
});

describe('Generator', () => {
  test('jedes erzeugte Rätsel ist lösbar (N = 5…25)', () => {
    for (let n = 5; n <= 25; n++) {
      for (let k = 0; k < 6; k++) {
        const p = generatePuzzle(n, `seed-${k}`, { difficulty: k / 5 });
        expect(isValidSolution(p, p.plannedSolution)).toBe(true);
        expect(new Solver(p).analyze().solutions).toBeGreaterThan(0);
        expect(p.values.every((v) => v >= 1 && v <= Math.floor(n / 2))).toBe(true);
      }
    }
  });

  test('gleicher Seed = exakt gleiches Rätsel', () => {
    expect(generatePuzzle(17, 'abc').values).toEqual(generatePuzzle(17, 'abc').values);
    expect(generatePuzzle(17, 'abc').values).not.toEqual(generatePuzzle(17, 'abd').values);
    expect(createRng('x').next()).toBe(createRng('x').next());
  });

  test('große Ziffernblätter nutzen auch hohe Zahlen', () => {
    const counts = Array(13).fill(0);
    for (let k = 0; k < 20; k++) generatePuzzle(25, `hi-${k}`).values.forEach((v) => counts[v]++);
    const high = counts.slice(7).reduce((a, b) => a + b, 0);
    expect(high / (25 * 20)).toBeGreaterThan(0.3);
  });

  test('höhere Schwierigkeit -> nicht mehr Lösungen', () => {
    let easier = 0, harder = 0;
    for (let k = 0; k < 20; k++) {
      easier += generatePuzzle(15, `d-${k}`, { difficulty: 0 }).analysis.solutions;
      harder += generatePuzzle(15, `d-${k}`, { difficulty: 1 }).analysis.solutions;
    }
    expect(harder).toBeLessThan(easier);
  });
});

describe('Stufen', () => {
  test('21 Stufen von 5 bis 25 Ziffern', () => {
    expect(TIER_COUNT).toBe(21);
    expect(TIER_NAMES[0]).toBe('Rekrut');
    expect(TIER_NAMES[20]).toBe('Großmeister');
    expect(digitsForTier(0)).toBe(5);
    expect(digitsForTier(20)).toBe(25);
  });
  test('Level-Rätsel sind reproduzierbar und lösbar', () => {
    for (const t of [0, 10, 20]) for (const l of [0, LEVELS_PER_TIER - 1]) {
      const a = puzzleForLevel(t, l);
      expect(a.values).toEqual(puzzleForLevel(t, l).values);
      expect(a.analysis.solutions).toBeGreaterThan(0);
    }
  });
});
