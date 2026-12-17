/** Spielstand: lokal im Browser gespeichert (localStorage). */
import { useSyncExternalStore } from 'react';
import { DEFAULT_EQUIPPED, SHOP_ITEMS, type Category } from '../game/shopCatalog';
import { ENDLESS_MAX, ENDLESS_MIN, GROSSMEISTER, TIER_COUNT, TIER_REQUIREMENTS, levelsForTier } from '../game/progression';
import { TR_ENDLESS_MAX, TR_ENDLESS_MIN, TR_LEVELS, TR_MODES, type TrMode } from '../game/timerush';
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
  /** Timerush: Zeit gekauft */
  boughtTime?: boolean;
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
  /** Großmeister-Level ohne Fehlversuch gelöst */
  gmPerfect: boolean;
  /** Timerush-Level (Schlüssel), die ohne Zeitkauf geschafft wurden */
  trNoBuy: string[];
  /** Endlos-Timerush-Rätsel ohne Zeitkauf */
  trNoBuyEndless: number;
  /** Rätsel, die nach mindestens 3 Fehlversuchen doch gelöst wurden */
  comebacks: number;
  /** gekaufte Hilfen (Hinweis, Lösungsschritt, Zeit) */
  helpsUsed: number;
  /** Ziffernzahlen, bei denen schon eine Uhr gelöst wurde */
  digitsSolved: number[];
  perfectStreak: number;
  bestPerfectStreak: number;
  /** Großmeister-Level gelöst, während sich der Propeller mindestens 5-mal gedreht hat */
  propellerSolve: boolean;
  /** höchster Punktestand auf dem Konto */
  maxPoints: number;
}

export interface SaveData {
  version: 3;
  points: number;
  totalEarned: number;
  /** Anzahl gelöster Level je Rang (Level werden der Reihe nach gelöst) */
  tierSolved: number[];
  /** Level, die ohne Fehler und ohne Hilfe gelöst wurden (Schlüssel "t-l" bzw. "tr-modus-l") */
  perfect: string[];
  /** Laufende Versuche (Fehlversuche, Hilfe benutzt) je Rätsel-Schlüssel */
  attempts: Record<string, Attempt>;
  endless: {
    current: { n: number; seed: string } | null;
    solved: number;
    /** Ziffern-Regler (5–15) */
    choice: number;
  };
  timerush: {
    solved: Record<TrMode, number>;
    /** aktuelles Ziffernblatt je Modus (bleibt bis gelöst oder gescheitert) */
    seeds: Partial<Record<TrMode, string>>;
    endless: { current: { n: number; seed: string } | null; solved: number; choice: number };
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

const defaultStats = (): Stats => ({
  levelsSolved: 0, perfectSolved: 0, fails: 0, trFastest: null, trClosest: null,
  trTimeBought: { leicht: false, mittel: false, schwer: false }, gmPerfect: false,
  trNoBuy: [], trNoBuyEndless: 0, comebacks: 0, helpsUsed: 0, digitsSolved: [],
  perfectStreak: 0, bestPerfectStreak: 0, propellerSolve: false, maxPoints: 0,
});

export const defaultSave = (): SaveData => ({
  version: 3,
  points: 0,
  totalEarned: 0,
  tierSolved: Array(TIER_COUNT).fill(0),
  perfect: [],
  attempts: {},
  endless: { current: null, solved: 0, choice: 10 },
  timerush: { solved: { leicht: 0, mittel: 0, schwer: 0 }, seeds: {}, endless: { current: null, solved: 0, choice: 10 } },
  owned: SHOP_ITEMS.filter((i) => i.price === 0 && !i.reward).map((i) => i.id),
  equipped: { ...DEFAULT_EQUIPPED },
  title: DEFAULT_TITLE,
  achievements: [],
  stats: defaultStats(),
  settings: { music: 0.5, sfx: 0.7, brightness: 1, vibration: true, animSpeed: 'normal' },
  tutorialDone: false,
});

const clamp = (v: unknown, lo: number, hi: number, dflt: number) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.max(lo, Math.min(hi, Math.round(n))) : dflt;
};

/**
 * Lädt den Spielstand.
 * v3 ist ein Neustart: Spielstände aus v1/v2 werden komplett zurückgesetzt (Ränge, Punkte, Käufe,
 * Errungenschaften). Nur die Einstellungen (Lautstärke, Helligkeit usw.) bleiben erhalten.
 */
export function migrate(d: Partial<SaveData> & Record<string, unknown>): SaveData {
  const base = defaultSave();
  if ((d.version ?? 1) < 3) return { ...base, settings: { ...base.settings, ...d.settings } };
  const known = new Set(SHOP_ITEMS.map((i) => i.id));
  const ach = new Set(ACHIEVEMENTS.map((a) => a.id));
  return {
    ...base,
    ...d,
    version: 3,
    tierSolved: base.tierSolved.map((_, i) => clamp(d.tierSolved?.[i], 0, levelsForTier(i), 0)),
    endless: { ...base.endless, ...d.endless, choice: clamp(d.endless?.choice, ENDLESS_MIN, ENDLESS_MAX, base.endless.choice) },
    timerush: {
      ...base.timerush,
      ...d.timerush,
      solved: { ...base.timerush.solved, ...d.timerush?.solved },
      endless: {
        ...base.timerush.endless,
        ...d.timerush?.endless,
        choice: clamp(d.timerush?.endless?.choice, TR_ENDLESS_MIN, TR_ENDLESS_MAX, base.timerush.endless.choice),
      },
    },
    owned: Array.from(new Set([...base.owned, ...(d.owned ?? []).filter((id) => known.has(id))])),
    equipped: { ...base.equipped, ...d.equipped },
    achievements: (d.achievements ?? []).filter((id) => ach.has(id)),
    stats: { ...base.stats, ...d.stats, trTimeBought: { ...base.stats.trTimeBought, ...d.stats?.trTimeBought } },
    settings: { ...base.settings, ...d.settings },
  };
}

function load(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultSave();
    const parsed = JSON.parse(raw);
    const s = migrate(parsed);
    // Neustart (v3) sofort speichern, damit der alte Stand nicht erneut gelesen wird
    if ((parsed.version ?? 1) < 3) localStorage.setItem(KEY, JSON.stringify(s));
    return s;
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
export const isTierUnlocked = (s: SaveData, tier: number) => {
  const req = TIER_REQUIREMENTS[tier];
  if (!req) return true;
  return req.kind === 'alle' ? req.tiers.every((t) => isTierComplete(s, t)) : req.tiers.some((t) => isTierComplete(s, t));
};
export const isLevelUnlocked = (s: SaveData, tier: number, level: number) => isTierUnlocked(s, tier) && level <= s.tierSolved[tier];
export const isLevelSolved = (s: SaveData, tier: number, level: number) => level < s.tierSolved[tier];
export const isEndlessUnlocked = (s: SaveData) => isTierComplete(s, GROSSMEISTER);

export const isTrComplete = (s: SaveData, mode: TrMode) => s.timerush.solved[mode] >= TR_LEVELS;
export const isTrUnlocked = (s: SaveData, mode: TrMode) => {
  const i = TR_MODES.indexOf(mode);
  return i === 0 || isTrComplete(s, TR_MODES[i - 1]);
};
export const isTrEndlessUnlocked = (s: SaveData) => isTrComplete(s, 'schwer');

/** Besitzt der Spieler den Gegenstand? Belohnungen der „Legende von Chronara“ zählen ab Freischaltung. */
export const isOwned = (s: SaveData, id: string) => {
  if (s.owned.includes(id)) return true;
  const it = SHOP_ITEMS.find((i) => i.id === id);
  return !!it?.reward && s.achievements.includes(it.reward);
};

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
export function payForHelp(key: string, price: number, timeMode?: TrMode | 'endlos'): boolean {
  if (state.points < price) return false;
  update((s) => ({
    ...s,
    points: s.points - price,
    attempts: { ...s.attempts, [key]: { ...getAttempt(s, key), usedHelp: true, ...(timeMode ? { boughtTime: true } : {}) } },
    stats: {
      ...s.stats,
      helpsUsed: s.stats.helpsUsed + 1,
      trTimeBought: timeMode && timeMode !== 'endlos' ? { ...s.stats.trTimeBought, [timeMode]: true } : s.stats.trTimeBought,
    },
  }));
  return true;
}

function clearAttempt(attempts: Record<string, Attempt>, key: string) {
  const next = { ...attempts };
  delete next[key];
  return next;
}

export interface SolveInfo {
  points: number;
  perfect: boolean;
  /** Ziffernzahl des Rätsels */
  n: number;
}

/** gemeinsame Buchung für jeden Sieg (auch Wiederholungen, dann mit 0 Punkten) */
function credit(s: SaveData, key: string, { points, perfect, n }: SolveInfo): SaveData {
  const a = getAttempt(s, key);
  const streak = perfect ? s.stats.perfectStreak + 1 : 0;
  const pts = s.points + points;
  return {
    ...s,
    points: pts,
    totalEarned: s.totalEarned + points,
    attempts: clearAttempt(s.attempts, key),
    stats: {
      ...s.stats,
      levelsSolved: s.stats.levelsSolved + 1,
      perfectSolved: s.stats.perfectSolved + (perfect ? 1 : 0),
      comebacks: s.stats.comebacks + (a.fails >= 3 ? 1 : 0),
      digitsSolved: s.stats.digitsSolved.includes(n) ? s.stats.digitsSolved : [...s.stats.digitsSolved, n].sort((x, y) => x - y),
      perfectStreak: streak,
      bestPerfectStreak: Math.max(s.stats.bestPerfectStreak, streak),
      maxPoints: Math.max(s.stats.maxPoints, pts),
    },
  };
}

const addKey = (list: string[], key: string, ok: boolean) => (ok && !list.includes(key) ? [...list, key] : list);

/** Rang-Level gelöst. Bei Wiederholungen (practice) gibt es keine Punkte, „perfekt“ zählt aber. */
export function completeLevel(tier: number, level: number, info: SolveInfo & { practice?: boolean; propellerTurns?: number }) {
  update((s) => {
    const key = levelKey(tier, level);
    const tierSolved = [...s.tierSolved];
    tierSolved[tier] = Math.max(tierSolved[tier], level + 1);
    const next = credit(s, key, { ...info, points: info.practice ? 0 : info.points });
    const failFree = getAttempt(s, key).fails === 0;
    return {
      ...next,
      tierSolved,
      perfect: addKey(s.perfect, key, info.perfect),
      stats: {
        ...next.stats,
        gmPerfect: next.stats.gmPerfect || (failFree && tier === GROSSMEISTER),
        propellerSolve: next.stats.propellerSolve || (tier === GROSSMEISTER && (info.propellerTurns ?? 0) >= 5),
      },
    };
  });
}

export function completeEndless(seed: string, info: SolveInfo) {
  update((s) => {
    const next = credit(s, endlessKey(seed), info);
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

export interface TimeInfo { used: number; left: number }

export function completeTimerush(mode: TrMode, level: number, info: SolveInfo & { practice?: boolean }, time: TimeInfo) {
  update((s) => {
    const key = trKey(mode, level);
    const noBuy = !getAttempt(s, key).boughtTime;
    const next = credit(s, key, { ...info, points: info.practice ? 0 : info.points });
    const seeds = { ...s.timerush.seeds };
    delete seeds[mode];
    const stats = trStats(next, time.used, time.left, info.perfect);
    return {
      ...next,
      perfect: addKey(s.perfect, key, info.perfect),
      stats: { ...stats, trNoBuy: addKey(stats.trNoBuy, key, noBuy) },
      timerush: { ...s.timerush, seeds, solved: { ...s.timerush.solved, [mode]: Math.max(s.timerush.solved[mode], level + 1) } },
    };
  });
}

export function completeTimerushEndless(seed: string, info: SolveInfo, time: TimeInfo) {
  update((s) => {
    const key = trEndlessKey(seed);
    const noBuy = !getAttempt(s, key).boughtTime;
    const next = credit(s, key, info);
    const stats = trStats(next, time.used, time.left, info.perfect);
    return {
      ...next,
      stats: { ...stats, trNoBuyEndless: stats.trNoBuyEndless + (noBuy ? 1 : 0) },
      timerush: { ...s.timerush, endless: { ...s.timerush.endless, current: null, solved: s.timerush.endless.solved + 1 } },
    };
  });
}

export function setTrSeed(mode: TrMode, seed: string) {
  update((s) => ({ ...s, timerush: { ...s.timerush, seeds: { ...s.timerush.seeds, [mode]: seed } } }));
}

export function setTrEndless(current: { n: number; seed: string } | null) {
  update((s) => ({ ...s, timerush: { ...s.timerush, endless: { ...s.timerush.endless, current } } }));
}

export function setEndlessChoice(n: number) {
  update((s) => ({ ...s, endless: { ...s.endless, choice: clamp(n, ENDLESS_MIN, ENDLESS_MAX, 10) } }));
}

export function setTrEndlessChoice(n: number) {
  update((s) => ({ ...s, timerush: { ...s.timerush, endless: { ...s.timerush.endless, choice: clamp(n, TR_ENDLESS_MIN, TR_ENDLESS_MAX, 10) } } }));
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
