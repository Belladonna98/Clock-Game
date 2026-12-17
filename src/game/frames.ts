/** Erspielbare Rahmen: einer pro abgeschlossener Stufe und pro Timerush-Schwierigkeit. */
import { isOwned, type SaveData } from '../state/store';
import { TIER_COUNT, TIER_NAMES, levelsForTier } from './progression';
import { TR_INFO, TR_LEVELS, TR_MODES, type TrMode } from './timerush';

export interface EarnedFrame {
  id: string;
  name: string;
  condition: string;
  unlocked: (s: SaveData) => boolean;
}

export const tierFrameId = (tier: number) => `frame-stufe-${tier}`;
export const trFrameId = (mode: TrMode) => `frame-tr-${mode}`;

export const EARNED_FRAMES: EarnedFrame[] = [
  ...Array.from({ length: TIER_COUNT }, (_, t): EarnedFrame => ({
    id: tierFrameId(t),
    name: `${TIER_NAMES[t]}-Rahmen`,
    condition: `Schließe den Rang „${TIER_NAMES[t]}“ ab.`,
    unlocked: (s) => s.tierSolved[t] >= levelsForTier(t),
  })),
  ...TR_MODES.map((m): EarnedFrame => ({
    id: trFrameId(m),
    name: `${TR_INFO[m].name}-Rahmen`,
    condition: `Schließe Timerush „${TR_INFO[m].name}“ ab.`,
    unlocked: (s) => s.timerush.solved[m] >= TR_LEVELS,
  })),
];

export const isFrameOwned = (s: SaveData, id: string) =>
  isOwned(s, id) || EARNED_FRAMES.some((f) => f.id === id && f.unlocked(s));
