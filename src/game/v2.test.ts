import { describe, expect, test } from 'vitest';
import { levelsForTier, totalStageLevels, TIER_COUNT } from './progression';
import { TR_INFO, TR_MODES, puzzleForEndlessTimerush, puzzleForTimerush, secondsForDigits, timePackPrice } from './timerush';
import { levelReward } from './economy';
import { ACHIEVEMENTS } from './achievements';
import { EARNED_FRAMES, isFrameOwned, tierFrameId } from './frames';
import { SHOP_ITEMS } from './shopCatalog';
import { Solver } from './solver';
import { defaultSave, migrate } from '../state/store';

describe('Levelanzahl', () => {
  test('Rekrut/Anfänger 5, Mitte 10, Großmeister 25 = 215 Level', () => {
    expect(levelsForTier(0)).toBe(5);
    expect(levelsForTier(1)).toBe(5);
    expect(levelsForTier(2)).toBe(10);
    expect(levelsForTier(19)).toBe(10);
    expect(levelsForTier(TIER_COUNT - 1)).toBe(25);
    expect(totalStageLevels()).toBe(215);
  });
  test('alter Spielstand (25 Level je Stufe) wird übernommen und gekappt', () => {
    const old = { version: 1, points: 500, tierSolved: [25, 7, 3, ...Array(18).fill(0)], perfect: ['0-2', '0-20', '1-6'] } as never;
    const s = migrate(old);
    expect(s.version).toBe(2);
    expect(s.points).toBe(500);
    expect(s.tierSolved.slice(0, 3)).toEqual([5, 5, 3]);
    expect(s.perfect).toEqual(['0-2']);
    expect(s.timerush.solved).toEqual({ leicht: 0, mittel: 0, schwer: 0 });
  });
});

describe('Timerush', () => {
  test('Zeitvorgaben', () => {
    expect(TR_INFO.leicht).toMatchObject({ digits: 7, seconds: 30 });
    expect(TR_INFO.mittel).toMatchObject({ digits: 10, seconds: 60 });
    expect(TR_INFO.schwer).toMatchObject({ digits: 15, seconds: 150 });
    expect(secondsForDigits(10)).toBe(60);
    expect(secondsForDigits(25)).toBeGreaterThan(secondsForDigits(20));
  });
  test('jedes Timerush-Rätsel ist lösbar, neuer Seed = neues Blatt', () => {
    for (const m of TR_MODES) for (const l of [0, 12, 24]) {
      const p = puzzleForTimerush(m, l, 'abc');
      expect(new Solver(p).analyze().solutions).toBeGreaterThan(0);
    }
    expect(puzzleForTimerush('mittel', 3, 'a').values).not.toEqual(puzzleForTimerush('mittel', 3, 'b').values);
    for (let n = 5; n <= 25; n++) expect(new Solver(puzzleForEndlessTimerush(n, 'x')).analyze().solutions).toBeGreaterThan(0);
  });
  test('Zeitkauf: erster Kauf = Grundbelohnung, danach doppelt', () => {
    expect(timePackPrice(7, 0)).toBe(70);
    expect(timePackPrice(7, 1)).toBe(140);
    expect(timePackPrice(15, 2)).toBe(600);
  });
  test('Zeitbonus bis +50 %', () => {
    expect(levelReward({ n: 10, failed: false, usedHelp: false, timeLeftRatio: 1 }).timeBonus).toBe(50);
    expect(levelReward({ n: 10, failed: false, usedHelp: false, timeLeftRatio: 0 }).timeBonus).toBe(0);
  });
});

describe('Profil', () => {
  test('Errungenschaften haben eindeutige IDs und Titel', () => {
    expect(new Set(ACHIEVEMENTS.map((a) => a.id)).size).toBe(ACHIEVEMENTS.length);
    expect(new Set(ACHIEVEMENTS.map((a) => a.title)).size).toBe(ACHIEVEMENTS.length);
    expect(ACHIEVEMENTS.length).toBeGreaterThanOrEqual(30);
  });
  test('Fortschritt wird berechnet', () => {
    const s = defaultSave();
    s.stats.levelsSolved = 1;
    expect(ACHIEVEMENTS.find((a) => a.id === 'erster-tick')!.check(s).done).toBe(true);
    expect(ACHIEVEMENTS.find((a) => a.id === 'endlos-100')!.check(s)).toEqual({ done: false, cur: 0, goal: 100 });
  });
  test('Stufen-Rahmen werden durch Abschluss freigeschaltet', () => {
    const s = defaultSave();
    expect(EARNED_FRAMES).toHaveLength(TIER_COUNT + 3);
    expect(isFrameOwned(s, tierFrameId(0))).toBe(false);
    s.tierSolved[0] = 5;
    expect(isFrameOwned(s, tierFrameId(0))).toBe(true);
  });
  test('Shop hat Avatare, Rahmen und mythische Artikel', () => {
    expect(SHOP_ITEMS.filter((i) => i.category === 'avatar').length).toBeGreaterThanOrEqual(15);
    expect(SHOP_ITEMS.filter((i) => i.category === 'frame').length).toBeGreaterThanOrEqual(6);
    expect(SHOP_ITEMS.some((i) => i.rarity === 'mythisch')).toBe(true);
    expect(new Set(SHOP_ITEMS.map((i) => i.id)).size).toBe(SHOP_ITEMS.length);
  });
});
