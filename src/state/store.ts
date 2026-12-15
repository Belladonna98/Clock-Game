/** Spielstand: lokal im Browser gespeichert (localStorage). */
import { useSyncExternalStore } from 'react';
import { DEFAULT_EQUIPPED, SHOP_ITEMS, type Category } from '../game/shopCatalog';
import { TIER_COUNT, levelsForTier } from '../game/progression';
import { TR_LEVELS, TR_MODES, type TrMode } from '../game/timerush';
import { ACHIEVEMENTS } from '../game/achievements';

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

export interface Stats {
  levelsSolved: number;
  perfectSolved: number;
  fails: number;
  /** schnellste Timerush-Lösung in Sekunden */
  trFastest: number | null;
  /** knappste Timerush-Lösung (Restzeit in Sekunden) */
  trClosest: number | null;
  /** wurde in diesem Timerush-Modus jemals Zeit gekauft? */
  trTimeBought: Record<TrMode, boolean>;
  /** Großmeister-Level ohne Fehler und Hilfe gelöst */
  gmPerfect: boolean;
}

export interface SaveData {
  version: 2;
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
  timerush: {
    solved: Record<TrMode, number>;
    /** aktuelles Ziffernblatt je Modus (bleibt bis gelöst oder gescheitert) */
    seeds: Partial<Record<TrMode, string>>;
    endless: { current: { n: number; seed: string } | null; solved: number };
  };
  owned: string[];
  equipped: Record<Category, string>;
  title: string;
  achievements: string[];
  stats: Stats;
  settings: Settings;
  tutorialDone: boolean;
}

const KEY = 'chronara-save-v1';

export const DEFAULT_TITLE = 'Neuling';

export const defaultSave = (): SaveData => ({
  version: 2,
  points: 0,
  totalEarned: 0,
  tierSolved: Array(TIER_COUNT).fill(0),
  perfect: [],
  attempts: {},
  endless: { current: null, solved: 0, choice: 25 },
  timerush: { solved: { leicht: 0, mittel: 0, schwer: 0 }, seeds: {}, endless: { current: null, solved: 0 } },
  owned: SHOP_ITEMS.filter((i) => i.price === 0).map((i) => i.id),
  equipped: { ...DEFAULT_EQUIPPED },
  title: DEFAULT_TITLE,
  achievements: [],
  stats: {
    levelsSolved: 0, perfectSolved: 0, fails: 0, trFastest: null, trClosest: null,
    trTimeBought: { leicht: false, mittel: false, schwer: false }, gmPerfect: false,
  },
  settings: { music: 0.5, sfx: 0.7, brightness: 1, vibration: true, animSpeed: 'normal' },
  tutorialDone: false,
});

/** Lädt den Spielstand und übernimmt ältere Versionen (z. B. 25 Level je Stufe -> neue Levelanzahl). */
export function migrate(d: Partial<SaveData> & Record<string, unknown>): SaveData {
  const base = defaultSave();
  const tierSolved = base.tierSolved.map((_, i) => Math.min(levelsForTier(i), Number(d.tierSolved?.[i] ?? 0)));
  const perfect = (d.perfect ?? []).filter((k) => {
    const [t, l] = k.split('-').map(Number);
    return l < levelsForTier(t);
  });
  const solvedCount = tierSolved.reduce((a, b) => a + b, 0) + (d.endless?.solved ?? 0);
  return {
    ...base,
    ...d,
    version: 2,
    tierSolved,
    perfect,
    endless: { ...base.endless, ...d.endless },
    timerush: {
      ...base.timerush,
      ...d.timerush,
      solved: { ...base.timerush.solved, ...d.timerush?.solved },
      endless: { ...base.timerush.endless, ...d.timerush?.endless },
    },
    owned: Array.from(new Set([...base.owned, ...(d.owned ?? [])])),
    equipped: { ...base.equipped, ...d.equipped },
    title: d.title ?? DEFAULT_TITLE,
    achievements: d.achievements ?? [],
    stats: {
      ...base.stats,
      levelsSolved: solvedCount,
      perfectSolved: perfect.length,
      ...d.stats,
      trTimeBought: { ...base.stats.trTimeBought, ...d.stats?.trTimeBought },
    },
    settings: { ...base.settings, ...d.settings },
  };
}

function load(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultSave();
    return migrate(JSON.parse(raw));
  } catch {
    return defaultSave();
  }
}

let state: SaveData = typeof localStorage === 'undefined' ? defaultSave() : load();
const listeners = new Set<() => void>();

// ---------- Errungenschaften-Meldungen ----------
const achievementListeners = new Set<(id: string) => void>();
export function onAchievement(fn: (id: string) => void) {
  achievementListeners.add(fn);
  return () => { achievementListeners.delete(fn); };
}

/** Prüft nach jeder Änderung, ob neue Errungenschaften erreicht wurden. */
function checkAchievements(s: SaveData, notify = true): SaveData {
  const fresh: string[] = [];
  let cur = s;
  // mehrfach prüfen, da „alle Errungenschaften“ von den anderen abhängt
  for (let pass = 0; pass < 2; pass++) {
    for (const a of ACHIEVEMENTS) {
      if (cur.achievements.includes(a.id)) continue;
      if (a.check(cur).done) {
        cur = { ...cur, achievements: [...cur.achievements, a.id] };
        fresh.push(a.id);
      }
    }
  }
  if (fresh.length && notify) {
    // viele auf einmal (z. B. nach einem Update) -> eine Sammelmeldung
    const ids = fresh.length > 2 ? [`mehrere:${fresh.length}`] : fresh;
    setTimeout(() => ids.forEach((id) => achievementListeners.forEach((l) => l(id))), 0);
  }
  return cur;
}

// Beim Laden bereits erfüllte Errungenschaften still nachtragen (z. B. nach einem Update)
state = checkAchievements(state, false);

export function getSave(): SaveData {
  return state;
}

export function update(fn: (s: SaveData) => SaveData) {
  state = checkAchievements(fn(state));
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* Speicher voll/privat */ }
  listeners.forEach((l) => l());
}

export function useSave(): SaveData {
  return useSyncExternalStore(
    (l) => { listeners.add(l); return () => listeners.delete(l); },
    () => state,
  );
}

// ---------- Abfragen ----------

export const levelKey = (tier: number, level: number) => `${tier}-${level}`;
export const endlessKey = (seed: string) => `endlos-${seed}`;
export const trKey = (mode: TrMode, level: number) => `tr-${mode}-${level}`;
export const trEndlessKey = (seed: string) => `tr-endlos-${seed}`;

export const isTierComplete = (s: SaveData, tier: number) => s.tierSolved[tier] >= levelsForTier(tier);
export const isTierUnlocked = (s: SaveData, tier: number) => tier === 0 || isTierComplete(s, tier - 1);
export const isLevelUnlocked = (s: SaveData, tier: number, level: number) => isTierUnlocked(s, tier) && level <= s.tierSolved[tier];
export const isLevelSolved = (s: SaveData, tier: number, level: number) => level < s.tierSolved[tier];
export const isEndlessUnlocked = (s: SaveData) => isTierComplete(s, TIER_COUNT - 1);

export const isTrComplete = (s: SaveData, mode: TrMode) => s.timerush.solved[mode] >= TR_LEVELS;
export const isTrUnlocked = (s: SaveData, mode: TrMode) => {
  const i = TR_MODES.indexOf(mode);
  return i === 0 || isTrComplete(s, TR_MODES[i - 1]);
};
export const isTrEndlessUnlocked = (s: SaveData) => isTrComplete(s, 'schwer');

export function getAttempt(s: SaveData, key: string): Attempt {
  return s.attempts[key] ?? { fails: 0, usedHelp: false };
}

// ---------- Aktionen ----------

export function recordFail(key: string) {
  update((s) => ({
    ...s,
    attempts: { ...s.attempts, [key]: { ...getAttempt(s, key), fails: getAttempt(s, key).fails + 1 } },
    stats: { ...s.stats, fails: s.stats.fails + 1 },
  }));
}

/** Bezahlt eine Hilfe (Hinweis, Lösungsschritt, Zeit). Gibt false zurück, wenn die Punkte nicht reichen. */
export function payForHelp(key: string, price: number, trMode?: TrMode): boolean {
  if (state.points < price) return false;
  update((s) => ({
    ...s,
    points: s.points - price,
    attempts: { ...s.attempts, [key]: { ...getAttempt(s, key), usedHelp: true } },
    stats: trMode ? { ...s.stats, trTimeBought: { ...s.stats.trTimeBought, [trMode]: true } } : s.stats,
  }));
  return true;
}

function clearAttempt(attempts: Record<string, Attempt>, key: string) {
  const next = { ...attempts };
  delete next[key];
  return next;
}

/** gemeinsame Buchung für jeden Sieg */
function credit(s: SaveData, key: string, points: number, perfect: boolean): SaveData {
  return {
    ...s,
    points: s.points + points,
    totalEarned: s.totalEarned + points,
    attempts: clearAttempt(s.attempts, key),
    stats: { ...s.stats, levelsSolved: s.stats.levelsSolved + 1, perfectSolved: s.stats.perfectSolved + (perfect ? 1 : 0) },
  };
}

export function completeLevel(tier: number, level: number, points: number, perfect: boolean) {
  update((s) => {
    const key = levelKey(tier, level);
    const tierSolved = [...s.tierSolved];
    tierSolved[tier] = Math.max(tierSolved[tier], level + 1);
    const next = credit(s, key, points, perfect);
    return {
      ...next,
      tierSolved,
      perfect: perfect && !s.perfect.includes(key) ? [...s.perfect, key] : s.perfect,
      stats: { ...next.stats, gmPerfect: next.stats.gmPerfect || (perfect && tier === TIER_COUNT - 1) },
    };
  });
}

export function completeEndless(seed: string, points: number, perfect: boolean) {
  update((s) => {
    const next = credit(s, endlessKey(seed), points, perfect);
    return { ...next, endless: { ...s.endless, current: null, solved: s.endless.solved + 1 } };
  });
}

function trStats(s: SaveData, secondsUsed: number, secondsLeft: number, perfect: boolean): Stats {
  // Bestzeiten zählen nur ohne Hilfe (sonst könnte man sie mit Lösungsschritten erkaufen)
  if (!perfect) return s.stats;
  return {
    ...s.stats,
    trFastest: s.stats.trFastest === null ? secondsUsed : Math.min(s.stats.trFastest, secondsUsed),
    trClosest: s.stats.trClosest === null ? secondsLeft : Math.min(s.stats.trClosest, secondsLeft),
  };
}

export function completeTimerush(mode: TrMode, level: number, points: number, perfect: boolean, secondsUsed: number, secondsLeft: number) {
  update((s) => {
    const next = credit(s, trKey(mode, level), points, perfect);
    const seeds = { ...s.timerush.seeds };
    delete seeds[mode];
    return {
      ...next,
      stats: trStats(next, secondsUsed, secondsLeft, perfect),
      timerush: { ...s.timerush, seeds, solved: { ...s.timerush.solved, [mode]: Math.max(s.timerush.solved[mode], level + 1) } },
    };
  });
}

export function completeTimerushEndless(seed: string, points: number, perfect: boolean, secondsUsed: number, secondsLeft: number) {
  update((s) => {
    const next = credit(s, trEndlessKey(seed), points, perfect);
    return {
      ...next,
      stats: trStats(next, secondsUsed, secondsLeft, perfect),
      timerush: { ...s.timerush, endless: { current: null, solved: s.timerush.endless.solved + 1 } },
    };
  });
}

export function setTrSeed(mode: TrMode, seed: string) {
  update((s) => ({ ...s, timerush: { ...s.timerush, seeds: { ...s.timerush.seeds, [mode]: seed } } }));
}

export function setTrEndless(current: { n: number; seed: string } | null) {
  update((s) => ({ ...s, timerush: { ...s.timerush, endless: { ...s.timerush.endless, current } } }));
}

export function buyItem(id: string, price: number): boolean {
  if (state.points < price || state.owned.includes(id)) return false;
  update((s) => ({ ...s, points: s.points - price, owned: [...s.owned, id] }));
  return true;
}

export function equip(category: Category, id: string) {
  update((s) => ({ ...s, equipped: { ...s.equipped, [category]: id } }));
}

export function setTitle(title: string) {
  update((s) => ({ ...s, title }));
}

export function setSettings(patch: Partial<Settings>) {
  update((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
}

export function resetProgress() {
  const keep = state.settings;
  update(() => ({ ...defaultSave(), settings: keep }));
}
