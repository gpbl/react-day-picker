import type { Interval } from "date-fns";
import { toDate } from "date-fns/toDate";

import { toEthiopicDate, toGregorianDate } from "../utils/index.js";

/**
 * Each month of an interval
 *
 * @param {Object} interval - The interval object
 * @param {Date} interval.start - The start date of the interval
 * @param {Date} interval.end - The end date of the interval
 * @returns {Date[]} An array of dates representing the start of each month in
 *   the interval
 */
export function eachMonthOfInterval(interval: Interval): Date[] {
  const startDate = toDate(interval.start);
  const start = toEthiopicDate(startDate);
  const end = toEthiopicDate(toDate(interval.end));
  const dates: Date[] = [];

  let currentYear = start.year;
  let currentMonth = start.month;

  while (
    currentYear < end.year ||
    (currentYear === end.year && currentMonth <= end.month)
  ) {
    dates.push(
      toGregorianDate(
        { year: currentYear, month: currentMonth, day: 1 },
        startDate,
      ),
    );

    currentMonth++;
    if (currentMonth > 13) {
      currentMonth = 1;
      currentYear++;
    }
  }

  return dates;
}
