/**
 * Rätsel-Generator mit garantierter Lösbarkeit.
 * Idee: Wir legen zuerst einen zufälligen Pfad über alle Felder fest und setzen jeden Wert
 * auf den Kreisabstand zum nächsten Feld im Pfad. Dann ist dieser Pfad automatisch eine Lösung.
 * Aus mehreren Kandidaten wählen wir per Solver den, der zur gewünschten Schwierigkeit passt.
 */
import { createRng, type Rng } from './rng';
import { type Puzzle, circularDistance, maxValue } from './rules';
import { Solver, type Analysis } from './solver';

export interface GeneratedPuzzle extends Puzzle {
  /** Die beim Erzeugen gebaute Lösung (nur intern/Tests). */
  plannedSolution: number[];
  analysis: Analysis;
}

/**
 * Baut einen zufälligen Hamiltonpfad. Statt einfach irgendein freies Feld zu nehmen, wird
 * zuerst ein Abstand (= späterer Wert) gewählt. So verteilen sich die Zahlen über die ganze
 * Spanne 1..floor(N/2), große Ziffernblätter bekommen bewusst auch hohe Zahlen.
 */
function buildPath(n: number, rng: Rng): { path: number[]; values: number[] } {
  const maxV = maxValue(n);
  const values = Array(n).fill(1);
  const used = new Array<boolean>(n).fill(false);
  let cur = rng.int(0, n - 1);
  const path = [cur];
  used[cur] = true;
  while (path.length < n) {
    // freie Felder nach Abstand gruppieren
    const byDist = new Map<number, number[]>();
    for (let u = 0; u < n; u++) {
      if (used[u]) continue;
      const d = circularDistance(cur, u, n);
      if (!byDist.has(d)) byDist.set(d, []);
      byDist.get(d)!.push(u);
    }
    // Gewichtung: auf großen Blättern hohe Werte leicht bevorzugen, damit nicht nur 1–3 vorkommt
    const dists = [...byDist.keys()];
    const weights = dists.map((d) => 1 + (n >= 10 ? (0.8 * (d - 1)) / Math.max(1, maxV - 1) : 0));
    let r = rng.next() * weights.reduce((a, b) => a + b, 0);
    let chosen = dists[dists.length - 1];
    for (let i = 0; i < dists.length; i++) {
      r -= weights[i];
      if (r < 0) { chosen = dists[i]; break; }
    }
    const next = rng.pick(byDist.get(chosen)!);
    values[cur] = chosen;
    used[next] = true;
    path.push(next);
    cur = next;
  }
  values[cur] = rng.int(1, maxV); // letzter Wert ist frei
  return { path, values };
}

/** Härte-Wert: weniger Lösungen und weniger Startfelder = schwerer. */
export function hardness(a: Analysis, n: number): number {
  return -Math.log2(Math.max(1, a.solutions)) - (2 * a.startPositions.length) / n;
}

export interface GenerateOptions {
  /** 0 = leichtester Kandidat, 1 = schwerster Kandidat */
  difficulty?: number;
  /** Wie viele Kandidaten verglichen werden */
  candidates?: number;
}

/**
 * Erzeugt ein Rätsel aus Feldanzahl + Seed. Gleiche Eingaben -> exakt gleiches Rätsel.
 */
export function generatePuzzle(n: number, seed: string, opts: GenerateOptions = {}): GeneratedPuzzle {
  if (n < 3 || n > 30) throw new Error('N muss zwischen 3 und 30 liegen');
  const difficulty = Math.min(1, Math.max(0, opts.difficulty ?? 0.5));
  const count = opts.candidates ?? 9;
  const rng = createRng(`${seed}|n${n}`);
  const list: GeneratedPuzzle[] = [];
  for (let i = 0; i < count; i++) {
    const { path, values } = buildPath(n, rng);
    const puzzle: Puzzle = { n, values, seed };
    const analysis = new Solver(puzzle).analyze();
    if (analysis.solutions === 0) throw new Error('Generator-Fehler: unlösbares Rätsel'); // darf nie passieren
    list.push({ ...puzzle, plannedSolution: path, analysis });
  }
  // nach Härte sortieren (leicht -> schwer), dann per Schwierigkeit auswählen
  list.sort((a, b) => hardness(a.analysis, n) - hardness(b.analysis, n));
  return list[Math.round(difficulty * (list.length - 1))];
}
