/** Spielstand: lokal im Browser gespeichert (localStorage). */
import { useSyncExternalStore } from 'react';
import { DEFAULT_EQUIPPED, SHOP_ITEMS, type Category } from '../game/shopCatalog';
import { LEVELS_PER_TIER, TIER_COUNT } from '../game/progression';

export type AnimSpeed = 'langsam' | 'normal' | 'schnell';

export interface Settings {
  music: number; // 0..1
  sfx: number; // 0..1
  brightness: number; // 0.6..1.3
  vibration: boolean;
  animSpeed: AnimSpeed;
}

export interface Attempt {
  fails: number;
  usedHelp: boolean;
}

export interface SaveData {
  version: 1;
  points: number;
  totalEarned: number;
  /** Anzahl gelöster Level je Stufe (Level werden der Reihe nach gelöst) */
  tierSolved: number[];
  /** Level, die ohne Fehler und ohne Hilfe gelöst wurden (Schlüssel "t-l") */
  perfect: string[];
  /** Laufende Versuche (Fehlversuche, Hilfe benutzt) je Rätsel-Schlüssel */
  attempts: Record<string, Attempt>;
  endless: {
    current: { n: number; seed: string } | null;
    solved: number;
    choice: number | 'zufall';
  };
  owned: string[];
  equipped: Record<Category, string>;
  settings: Settings;
  tutorialDone: boolean;
}

const KEY = 'chronara-save-v1';

export const defaultSave = (): SaveData => ({
  version: 1,
  points: 0,
  totalEarned: 0,
  tierSolved: Array(TIER_COUNT).fill(0),
  perfect: [],
  attempts: {},
  endless: { current: null, solved: 0, choice: 25 },
  owned: SHOP_ITEMS.filter((i) => i.price === 0).map((i) => i.id),
  equipped: { ...DEFAULT_EQUIPPED },
  settings: { music: 0.5, sfx: 0.7, brightness: 1, vibration: true, animSpeed: 'normal' },
  tutorialDone: false,
});

function load(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultSave();
    const d = JSON.parse(raw) as Partial<SaveData>;
    const base = defaultSave();
    return {
      ...base,
      ...d,
      tierSolved: base.tierSolved.map((_, i) => d.tierSolved?.[i] ?? 0),
      endless: { ...base.endless, ...d.endless },
      owned: Array.from(new Set([...base.owned, ...(d.owned ?? [])])),
      equipped: { ...base.equipped, ...d.equipped },
      settings: { ...base.settings, ...d.settings },
    };
  } catch {
    return defaultSave();
  }
}

let state: SaveData = typeof localStorage === 'undefined' ? defaultSave() : load();
const listeners = new Set<() => void>();

export function getSave(): SaveData {
  return state;
}

export function update(fn: (s: SaveData) => SaveData) {
  state = fn(state);
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* Speicher voll/privat */ }
  listeners.forEach((l) => l());
}

export function useSave(): SaveData {
  return useSyncExternalStore(
    (l) => { listeners.add(l); return () => listeners.delete(l); },
    () => state,
  );
}

// ---------- Aktionen ----------

export const levelKey = (tier: number, level: number) => `${tier}-${level}`;
export const endlessKey = (seed: string) => `endlos-${seed}`;

export const isTierUnlocked = (s: SaveData, tier: number) => tier === 0 || s.tierSolved[tier - 1] >= LEVELS_PER_TIER;
export const isLevelUnlocked = (s: SaveData, tier: number, level: number) => isTierUnlocked(s, tier) && level <= s.tierSolved[tier];
export const isLevelSolved = (s: SaveData, tier: number, level: number) => level < s.tierSolved[tier];
export const isEndlessUnlocked = (s: SaveData) => s.tierSolved[TIER_COUNT - 1] >= LEVELS_PER_TIER;

export function getAttempt(s: SaveData, key: string): Attempt {
  return s.attempts[key] ?? { fails: 0, usedHelp: false };
}

export function recordFail(key: string) {
  update((s) => ({ ...s, attempts: { ...s.attempts, [key]: { ...getAttempt(s, key), fails: getAttempt(s, key).fails + 1 } } }));
}

/** Bezahlt eine Hilfe. Gibt false zurück, wenn die Punkte nicht reichen. */
export function payForHelp(key: string, price: number): boolean {
  if (state.points < price) return false;
  update((s) => ({
    ...s,
    points: s.points - price,
    attempts: { ...s.attempts, [key]: { ...getAttempt(s, key), usedHelp: true } },
  }));
  return true;
}

function clearAttempt(attempts: Record<string, Attempt>, key: string) {
  const next = { ...attempts };
  delete next[key];
  return next;
}

export function completeLevel(tier: number, level: number, points: number, perfect: boolean) {
  update((s) => {
    const key = levelKey(tier, level);
    const tierSolved = [...s.tierSolved];
    tierSolved[tier] = Math.max(tierSolved[tier], level + 1);
    return {
      ...s,
      points: s.points + points,
      totalEarned: s.totalEarned + points,
      tierSolved,
      perfect: perfect && !s.perfect.includes(key) ? [...s.perfect, key] : s.perfect,
      attempts: clearAttempt(s.attempts, key),
    };
  });
}

export function completeEndless(seed: string, points: number) {
  update((s) => ({
    ...s,
    points: s.points + points,
    totalEarned: s.totalEarned + points,
    attempts: clearAttempt(s.attempts, endlessKey(seed)),
    endless: { ...s.endless, current: null, solved: s.endless.solved + 1 },
  }));
}

export function buyItem(id: string, price: number): boolean {
  if (state.points < price || state.owned.includes(id)) return false;
  update((s) => ({ ...s, points: s.points - price, owned: [...s.owned, id] }));
  return true;
}

export function equip(category: Category, id: string) {
  update((s) => ({ ...s, equipped: { ...s.equipped, [category]: id } }));
}

export function setSettings(patch: Partial<Settings>) {
  update((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
}

export function resetProgress() {
  const keep = state.settings;
  update(() => ({ ...defaultSave(), settings: keep }));
}
