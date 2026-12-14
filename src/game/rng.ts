/** Deterministischer Zufall: gleicher Seed -> exakt gleiche Zahlenfolge. */

/** Wandelt einen beliebigen Text-Seed in eine 32-Bit-Zahl um (FNV-1a + Mischung). */
export function hashSeed(seed: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  return h >>> 0;
}

export interface Rng {
  /** Zahl in [0, 1) */
  next(): number;
  /** Ganzzahl in [min, max] (beide inklusive) */
  int(min: number, max: number): number;
  pick<T>(items: readonly T[]): T;
}

/** mulberry32 – klein, schnell, gut genug für Spiele. */
export function createRng(seed: string | number): Rng {
  let a = typeof seed === 'number' ? seed >>> 0 : hashSeed(seed);
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int: (min, max) => min + Math.floor(next() * (max - min + 1)),
    pick: (items) => items[Math.floor(next() * items.length)],
  };
}

/** Erzeugt einen neuen, zufälligen Seed-Text (für den Endlosmodus). */
export function randomSeed(): string {
  const buf = new Uint32Array(2);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(buf);
  else { buf[0] = Math.random() * 2 ** 32; buf[1] = Math.random() * 2 ** 32; }
  return buf[0].toString(36) + buf[1].toString(36);
}
