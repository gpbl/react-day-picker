/**
 * Copies a date's own year, month, day and time to UTC. Formatting the result
 * with `timeZone: "UTC"` keeps the calendar's `timeZone`, while `Intl` would
 * read the original date in the system time zone.
 */
export function toUTCFields(date: Date): Date {
  const utc = new Date(0);
  utc.setUTCFullYear(date.getFullYear(), date.getMonth(), date.getDate());
  utc.setUTCHours(date.getHours(), date.getMinutes(), date.getSeconds());
  return utc;
}
