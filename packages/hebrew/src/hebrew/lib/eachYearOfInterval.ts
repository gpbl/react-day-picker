import type { Interval } from "date-fns";
import { toDate } from "date-fns/toDate";

import { toGregorianDate, toHebrewDate } from "../utils/dateConversion.js";

export function eachYearOfInterval(interval: Interval): Date[] {
  const start = toDate(interval.start);
  const end = toDate(interval.end);

  if (end.getTime() < start.getTime()) {
    return [];
  }

  const startYear = toHebrewDate(start).year;
  const endYear = toHebrewDate(end).year;

  const years: Date[] = [];
  for (let year = startYear; year <= endYear; year += 1) {
    years.push(toGregorianDate({ year, monthIndex: 0, day: 1 }, start));
  }
  return years;
}
