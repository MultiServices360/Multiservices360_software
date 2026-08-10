/** Round USD × Bs/USD to 2 decimal places (Bolivianos snapshot). */
export function computeKeyCostBs(
  costUsd: number,
  exchangeRateBs: number,
): number {
  return Math.round(costUsd * exchangeRateBs * 100) / 100;
}
