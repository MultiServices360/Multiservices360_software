const MS_PER_DAY = 86_400_000;
const LA_PAZ = "America/La_Paz";

/** UTC calendar key for a date-only value stored at UTC midnight. */
export function dateOnlyKey(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseDateOnly(value: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    throw new Error("Invalid date");
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    throw new Error("Invalid date");
  }
  return date;
}

export function todayDateOnlyInLaPaz(now: Date = new Date()): Date {
  const key = new Intl.DateTimeFormat("en-CA", {
    timeZone: LA_PAZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  return parseDateOnly(key);
}

/** Noon UTC keeps the calendar day inside America/La_Paz for Sale.soldAt. */
export function noonUtcFromDateOnly(date: Date): Date {
  return new Date(
    Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth(),
      date.getUTCDate(),
      12,
      0,
      0,
      0,
    ),
  );
}

export function shiftDateOnly(value: string, dayOffset: number): string {
  const shifted = new Date(parseDateOnly(value).getTime() + dayOffset * MS_PER_DAY);
  return dateOnlyKey(shifted);
}

/** Last calendar day of a plan. Day 1 is startsAt, so 30 days ends 29 days later. */
export function endDateFromDuration(startsAt: string, durationDays: number): string {
  if (!Number.isInteger(durationDays) || durationDays < 1) {
    throw new Error("durationDays must be an integer >= 1");
  }
  return shiftDateOnly(startsAt, durationDays - 1);
}

export function durationFromEndDate(startsAt: string, endsAt: string): number {
  return countInclusiveDays(parseDateOnly(startsAt), parseDateOnly(endsAt));
}

/** Inclusive calendar days. The start date is day 1. Before the start date is 0. */
export function countInclusiveDays(startsAt: Date, asOf: Date): number {
  const startKey = dateOnlyKey(startsAt);
  const asOfKey = dateOnlyKey(asOf);
  if (asOfKey < startKey) {
    return 0;
  }
  const start = parseDateOnly(startKey).getTime();
  const end = parseDateOnly(asOfKey).getTime();
  return Math.round((end - start) / MS_PER_DAY) + 1;
}

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export type PlatformProrate = {
  daysUsed: number;
  durationDays: number;
  consumedBs: number;
  refundBs: number;
  ratio: number;
};

export function proratePlatformPlan(input: {
  salePriceBs: number;
  durationDays: number;
  startsAt: Date;
  asOf: Date;
}): PlatformProrate {
  if (!Number.isInteger(input.durationDays) || input.durationDays < 1) {
    throw new Error("durationDays must be an integer >= 1");
  }
  const elapsed = countInclusiveDays(input.startsAt, input.asOf);
  const daysUsed = Math.min(input.durationDays, Math.max(0, elapsed));
  const consumedBs = roundMoney(
    (input.salePriceBs * daysUsed) / input.durationDays,
  );
  const refundBs = roundMoney(input.salePriceBs - consumedBs);
  return {
    daysUsed,
    durationDays: input.durationDays,
    consumedBs,
    refundBs,
    ratio: daysUsed / input.durationDays,
  };
}
