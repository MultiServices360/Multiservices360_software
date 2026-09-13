import { EXPIRING_SOON_DAYS } from "../constants/gaming";

/** Computed health of a PGSharp KEY from its accountEndDate. */
export const GAMING_ACCOUNT_HEALTHS = ["activo", "pendiente", "expirado"] as const;
export type GamingAccountHealth = (typeof GAMING_ACCOUNT_HEALTHS)[number];

/** Listing filter — 'todos' shows every health state. */
export type GamingAccountStatusFilter = "todos" | GamingAccountHealth;
export const GamingAccountStatusFilterList = Object.values([
  "todos",
  ...GAMING_ACCOUNT_HEALTHS,
]) as [GamingAccountStatusFilter, ...GamingAccountStatusFilter[]];

/** Paginated accounts listing page size ceiling (mirrors staff listing). */
export const GAMING_ACCOUNTS_MAX_PAGE_SIZE = 50 as const;

/**
 * Single source of truth for KEY health, shared by API filters and web UI.
 * - expirado: end date already passed.
 * - pendiente: expires within EXPIRING_SOON_DAYS (inclusive).
 * - activo: expires after EXPIRING_SOON_DAYS.
 */
export function getGamingAccountHealth(
  accountEndDate: Date | string,
  now: Date = new Date(),
): GamingAccountHealth {
  const end =
    typeof accountEndDate === "string"
      ? new Date(accountEndDate)
      : accountEndDate;
  const ms = end.getTime() - now.getTime();
  if (ms < 0) return "expirado";
  const days = ms / (1000 * 60 * 60 * 24);
  if (days <= EXPIRING_SOON_DAYS) return "pendiente";
  return "activo";
}
