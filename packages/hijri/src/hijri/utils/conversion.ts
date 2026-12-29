import {
  clampGregorianDate,
  clampHijriDate,
  getGregorianDateParts,
} from "./range.js";
import type { HijriDate } from "./types.js";
import { HIJRI_OFFSET, MONTH_STARTS } from "./ummalqura.js";

const MS_PER_DAY = 86_400_000;
/** Reduced Julian Day of 1970-01-01 (Julian Day Number 2440588 - 2400000). */
const RJD_UNIX_EPOCH = 40_588;

/** Index in MONTH_STARTS of the last month starting on or before `rjd`. */
function findMonthIndex(rjd: number): number {
  let low = 0;
  let high = MONTH_STARTS.length - 1;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (MONTH_STARTS[middle] <= rjd) {
      low = middle;
    } else {
      high = middle - 1;
    }
  }
  return low;
}

/** Convert a Gregorian date to a Hijri date. */
export function toHijriDate(date: Date): HijriDate {
  const clamped = clampGregorianDate(date);
  const { year, month, day } = getGregorianDateParts(clamped);
  const rjd = Date.UTC(year, month - 1, day) / MS_PER_DAY + RJD_UNIX_EPOCH;

  // The clamp keeps the date before the last entry, which only marks where
  // the final month ends.
  const index = Math.min(findMonthIndex(rjd), MONTH_STARTS.length - 2);
  const months = index + HIJRI_OFFSET;

  return {
    year: Math.floor(months / 12) + 1,
    monthIndex: months % 12,
    day: rjd - MONTH_STARTS[index] + 1,
  };
}

/** Convert a Hijri date back to the Gregorian calendar. */
export function toGregorianDate(hijri: HijriDate): Date {
  const clamped = clampHijriDate(hijri);
  const index = (clamped.year - 1) * 12 + clamped.monthIndex - HIJRI_OFFSET;
  const daysInMonth = MONTH_STARTS[index + 1] - MONTH_STARTS[index];

  // Day 30 of a 29-day month becomes day 29.
  const day = Math.min(clamped.day, daysInMonth);
  const rjd = MONTH_STARTS[index] + day - 1;
  const utc = new Date((rjd - RJD_UNIX_EPOCH) * MS_PER_DAY);

  return clampGregorianDate(
    new Date(utc.getUTCFullYear(), utc.getUTCMonth(), utc.getUTCDate()),
  );
}
