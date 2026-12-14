/**
 * Regeln des Uhren-Rätsels.
 * N Positionen im Kreis, jede mit Wert 1..floor(N/2). Vom aktuellen Feld mit Wert v
 * zeigen zwei Zeiger auf die Felder v Schritte im und gegen den Uhrzeigersinn.
 * Man darf nur unverbrauchte Felder wählen. Sieg: alle N Felder besucht.
 */

export interface Puzzle {
  n: number;
  values: number[];
  seed: string;
}

export interface PlayState {
  /** Besuchte Felder in Reihenfolge. Leer = noch kein Startfeld gewählt. */
  path: number[];
}

export type Status = 'start' | 'playing' | 'won' | 'lost';

export const maxValue = (n: number) => Math.floor(n / 2);

export const mod = (a: number, n: number) => ((a % n) + n) % n;

/** Ziel-Felder von `pos` aus: [im Uhrzeigersinn, gegen den Uhrzeigersinn]. Bei v = N/2 identisch. */
export function targets(p: Puzzle, pos: number): [number, number] {
  const v = p.values[pos];
  return [mod(pos + v, p.n), mod(pos - v, p.n)];
}

/** Eindeutige Zielfelder (ohne Duplikat). */
export function uniqueTargets(p: Puzzle, pos: number): number[] {
  const [a, b] = targets(p, pos);
  return a === b ? [a] : [a, b];
}

export function current(s: PlayState): number | null {
  return s.path.length ? s.path[s.path.length - 1] : null;
}

export function visitedSet(s: PlayState): Set<number> {
  return new Set(s.path);
}

/** Welche Felder kann der Spieler jetzt antippen? */
export function legalMoves(p: Puzzle, s: PlayState): number[] {
  if (s.path.length === 0) return Array.from({ length: p.n }, (_, i) => i);
  if (s.path.length === p.n) return [];
  const used = visitedSet(s);
  return uniqueTargets(p, current(s)!).filter((t) => !used.has(t));
}

export function status(p: Puzzle, s: PlayState): Status {
  if (s.path.length === 0) return 'start';
  if (s.path.length === p.n) return 'won';
  return legalMoves(p, s).length ? 'playing' : 'lost';
}

export function applyMove(p: Puzzle, s: PlayState, pos: number): PlayState {
  if (!legalMoves(p, s).includes(pos)) throw new Error(`Ungültiger Zug: ${pos}`);
  return { path: [...s.path, pos] };
}

/** Kreisabstand von a nach b als Wert, der von a aus b erreicht (immer 1..floor(N/2)). */
export function circularDistance(a: number, b: number, n: number): number {
  const d = mod(b - a, n);
  return Math.min(d, n - d);
}

/** Prüft, ob ein kompletter Pfad eine gültige Lösung ist. */
export function isValidSolution(p: Puzzle, path: number[]): boolean {
  if (path.length !== p.n || new Set(path).size !== p.n) return false;
  for (let i = 0; i + 1 < path.length; i++) {
    if (!uniqueTargets(p, path[i]).includes(path[i + 1])) return false;
  }
  return true;
}
