/** Days before accountEndDate for the renewals "expiring soon" board. */
export const EXPIRING_SOON_DAYS = 4 as const;

/** PGSharp vendor KEY billing cycles (purchase from pgsharp.com). */
export const GAMING_BILLING_CYCLES = {
  MONTHLY: "MONTHLY",
  QUARTERLY: "QUARTERLY",
} as const;

export type GamingBillingCycle =
  (typeof GAMING_BILLING_CYCLES)[keyof typeof GAMING_BILLING_CYCLES];

export const GamingBillingCycleList = Object.values(GAMING_BILLING_CYCLES) as [
  GamingBillingCycle,
  ...GamingBillingCycle[],
];

/** Suggested KEY cost USD at the vendor for each cycle. */
export const PGSHARP_KEY_COST_USD: Record<GamingBillingCycle, number> = {
  MONTHLY: 5,
  QUARTERLY: 15,
};

/** Admin-reviewed corrections to a slot sale price after assignment. */
export const PRICE_CORRECTION_STATUSES = {
  PENDING: "PENDING",
  APPLIED: "APPLIED",
  REJECTED: "REJECTED",
} as const;

export type PriceCorrectionStatus =
  (typeof PRICE_CORRECTION_STATUSES)[keyof typeof PRICE_CORRECTION_STATUSES];

export const PriceCorrectionStatusList = Object.values(
  PRICE_CORRECTION_STATUSES,
) as [PriceCorrectionStatus, ...PriceCorrectionStatus[]];

/** Calendar months to add on full renew for each cycle. */
export const PGSHARP_RENEW_MONTHS: Record<GamingBillingCycle, number> = {
  MONTHLY: 1,
  QUARTERLY: 3,
};
