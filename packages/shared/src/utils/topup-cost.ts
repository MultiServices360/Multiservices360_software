import { computeKeyCostBs } from "./compute-key-cost-bs";

/** Total units delivered (pack + Web Store / marketplace bonus). */
export function topUpTotalUnits(baseUnits: number, bonusUnits: number): number {
  return baseUnits + bonusUnits;
}

/** USD cost per coin/unit. Null when the SKU has no units. */
export function computeTopUpCostPerUnit(
  costUsd: number,
  baseUnits: number,
  bonusUnits: number,
): number | null {
  const total = topUpTotalUnits(baseUnits, bonusUnits);
  if (total <= 0) {
    return null;
  }
  return costUsd / total;
}

/** Snapshot cost in Bs — same rounding as KEY purchases. */
export function computeTopUpCostBs(
  costUsd: number,
  fxRateBs: number,
): number {
  return computeKeyCostBs(costUsd, fxRateBs);
}
