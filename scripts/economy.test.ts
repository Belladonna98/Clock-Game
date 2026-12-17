/**
 * Rechnet die Punkte-Ökonomie durch: npm run economy
 * Ergebnis steht auch in docs/OEKONOMIE.md.
 */
import { expect, test } from 'vitest';
import { endlessBasePoints, hintPrice, levelReward, tierBasePoints } from '../src/game/economy';
import { TIER_COUNT, digitsForTier, helpAllowed, levelsForTier, totalStageLevels } from '../src/game/progression';
import { SHOP_ITEMS, totalShopPrice } from '../src/game/shopCatalog';
import { TR_INFO, TR_LEVELS, TR_MODES, secondsForDigits, trBasePoints } from '../src/game/timerush';

interface Profile { name: string; pNoFail: (n: number) => number; pNoHelp: number; timeLeft: number }
const profiles: Profile[] = [
  { name: 'Perfekt (nie Fehler, nie Hilfe, sehr schnell)', pNoFail: () => 1, pNoHelp: 1, timeLeft: 0.7 },
  { name: 'Gut', pNoFail: (n) => Math.max(0.5, 1 - (n - 5) * 0.03), pNoHelp: 0.9, timeLeft: 0.4 },
  { name: 'Durchschnitt', pNoFail: (n) => Math.max(0.3, 1 - (n - 5) * 0.05), pNoHelp: 0.75, timeLeft: 0.25 },
];

const expectedReward = (base: number, n: number, p: Profile, opts: { help?: boolean; timeLeft?: number } = {}) => {
  const pf = p.pNoFail(n);
  const pnh = opts.help === false ? 1 : p.pNoHelp;
  const r = (failed: boolean, usedHelp: boolean) => levelReward({ base, failed, usedHelp, timeLeftRatio: opts.timeLeft }).total;
  const gross = pf * pnh * r(false, false) + pf * (1 - pnh) * r(false, true)
    + (1 - pf) * pnh * r(true, false) + (1 - pf) * (1 - pnh) * r(true, true);
  return gross - (1 - pnh) * hintPrice(base) * 1.5; // im Schnitt 1,5 Hilfen gekauft
};

test('Shop ist frühestens nach 100 Endlos-Rätseln leergekauft', () => {
  const total = totalShopPrice();
  const fmt = (x: number) => Math.round(x).toLocaleString('de-DE');
  const lines: string[] = [
    `Shop gesamt: ${fmt(total)} Punkte (${SHOP_ITEMS.filter((i) => i.price > 0).length} Artikel), Ranglevel: ${totalStageLevels()}`,
  ];
  for (const p of profiles) {
    let stage = 0;
    for (let t = 0; t < TIER_COUNT; t++) stage += levelsForTier(t) * expectedReward(tierBasePoints(t), digitsForTier(t), p, { help: helpAllowed(t) });
    let tr = 0;
    for (const m of TR_MODES) tr += TR_LEVELS * expectedReward(trBasePoints(m), TR_INFO[m].digits, p, { timeLeft: p.timeLeft });
    const rest = total - stage - tr;
    const need = (n: number, timer = false) => Math.ceil(rest / expectedReward(endlessBasePoints(n), n, p, timer ? { timeLeft: p.timeLeft } : {}));
    lines.push(`${p.name}: Ränge ${fmt(stage)} P + Timerush ${fmt(tr)} P = ${fmt(stage + tr)} P`);
    lines.push(`  danach noch: ${need(15)} Endlos-Rätsel mit 15 Ziffern · ${need(13)} mit 13 · ${need(10)} mit 10 · ${need(13, true)} Endlos-Timerush mit 13 (${secondsForDigits(13)} s)`);
    // Bestes Verhältnis Punkte je Rätsel: 15 Ziffern im normalen Endlosmodus
    expect(need(15)).toBeGreaterThanOrEqual(100);
    expect(need(13, true)).toBeGreaterThanOrEqual(100);
  }
  console.log(lines.join('\n'));
});
