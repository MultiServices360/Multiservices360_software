/**
 * Adds N calendar months keeping the same day-of-month.
 * If that day does not exist in the target month (e.g. Jan 31 → Feb),
 * clamps to the last day of the target month.
 */
export function addCalendarMonths(date: Date, months: number): Date {
  let result = new Date(date.getTime());
  const steps = Math.trunc(months);
  if (steps === 0) return result;

  const direction = steps > 0 ? 1 : -1;
  for (let i = 0; i < Math.abs(steps); i += 1) {
    result = addOneCalendarMonth(result, direction);
  }
  return result;
}

/** @deprecated Prefer addCalendarMonths(date, 1) */
export function addCalendarMonth(date: Date): Date {
  return addCalendarMonths(date, 1);
}

function addOneCalendarMonth(date: Date, direction: 1 | -1): Date {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const day = date.getUTCDate();
  const hours = date.getUTCHours();
  const minutes = date.getUTCMinutes();
  const seconds = date.getUTCSeconds();
  const ms = date.getUTCMilliseconds();

  const targetMonthIndex = month + direction;
  const targetYear = year + Math.floor(targetMonthIndex / 12);
  const normalizedMonth = ((targetMonthIndex % 12) + 12) % 12;

  const lastDay = new Date(
    Date.UTC(targetYear, normalizedMonth + 1, 0),
  ).getUTCDate();
  const clampedDay = Math.min(day, lastDay);

  return new Date(
    Date.UTC(
      targetYear,
      normalizedMonth,
      clampedDay,
      hours,
      minutes,
      seconds,
      ms,
    ),
  );
}
