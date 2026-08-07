/**
 * Adds one calendar month keeping the same day-of-month.
 * If that day does not exist in the target month (e.g. Jan 31 → Feb),
 * clamps to the last day of the target month.
 */
export function addCalendarMonth(date: Date): Date {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const day = date.getUTCDate();
  const hours = date.getUTCHours();
  const minutes = date.getUTCMinutes();
  const seconds = date.getUTCSeconds();
  const ms = date.getUTCMilliseconds();

  const targetMonthIndex = month + 1;
  const targetYear = year + Math.floor(targetMonthIndex / 12);
  const normalizedMonth = ((targetMonthIndex % 12) + 12) % 12;

  const lastDay = new Date(
    Date.UTC(targetYear, normalizedMonth + 1, 0),
  ).getUTCDate();
  const clampedDay = Math.min(day, lastDay);

  return new Date(
    Date.UTC(targetYear, normalizedMonth, clampedDay, hours, minutes, seconds, ms),
  );
}
