import { TZDate } from "@date-fns/tz";
import type { Locale } from "date-fns";
import { differenceInCalendarDays as differenceInCalendarDaysFn } from "date-fns/differenceInCalendarDays";
import { differenceInCalendarMonths as differenceInCalendarMonthsFn } from "date-fns/differenceInCalendarMonths";
import type { EndOfWeekOptions } from "date-fns/endOfWeek";
import { getISOWeek as getISOWeekFn } from "date-fns/getISOWeek";
import { getWeek as getWeekFn } from "date-fns/getWeek";
import type { StartOfWeekOptions } from "date-fns/startOfWeek";
import type { DateLib } from "./classes/DateLib.js";

export interface CreateNoonOverridesOptions {
  weekStartsOn?: number;
  locale?: Locale;
}

type SupportedDate = Date | number | string | TZDate;
type WeekStartsOn = NonNullable<StartOfWeekOptions["weekStartsOn"]>;

/**
 * Creates `dateLib` overrides that keep all calendar math at noon in the target
 * time zone. This avoids second-level offset changes (e.g., historical zones
 * with +03:41:12) from pushing dates backward across midnight.
 */
export function createNoonOverrides(
  timeZone: string,
  options: CreateNoonOverridesOptions = {},
): Partial<typeof DateLib.prototype> {
  const { weekStartsOn, locale } = options;
  const fallbackWeekStartsOn: WeekStartsOn = (weekStartsOn ??
    locale?.options?.weekStartsOn ??
    0) as WeekStartsOn;

  // Keep all internal math anchored at noon in the target zone to avoid
  // historical second-level offsets from crossing midnight.
  const toNoonTZDate = (date: SupportedDate): TZDate => {
    const normalizedDate =
      typeof date === "number" || typeof date === "string"
        ? new Date(date)
        : date;
    return new TZDate(
      normalizedDate.getFullYear(),
      normalizedDate.getMonth(),
      normalizedDate.getDate(),
      12,
      0,
      0,
      timeZone,
    );
  };

  const addMonths = (date: Date, amount: number): TZDate => {
    const base = toNoonTZDate(date);
    const month = base.getMonth() + amount;
    // Measure the target month in UTC so a skipped local day cannot change its length.
    const end = new Date(0);
    end.setUTCFullYear(base.getFullYear(), month + 1, 0);
    base.setMonth(month, Math.min(base.getDate(), end.getUTCDate()));
    return base;
  };

  // Convert a value into a host `Date` that represents the same calendar day
  // as the target-zone noon. This is useful for helpers (e.g., date-fns week
  // utilities) that expect local `Date` instances rather than `TZDate`s.
  const toCalendarDate = (date: SupportedDate): Date => {
    const zoned = toNoonTZDate(date);
    return new Date(
      zoned.getFullYear(),
      zoned.getMonth(),
      zoned.getDate(),
      0,
      0,
      0,
      0,
    );
  };

  return {
    today: () => {
      return toNoonTZDate(TZDate.tz(timeZone));
    },

    newDate: (year: number, monthIndex: number, date: number) => {
      return new TZDate(year, monthIndex, date, 12, 0, 0, timeZone);
    },

    startOfDay: (date) => {
      return toNoonTZDate(date);
    },

    startOfWeek: (date, options?: StartOfWeekOptions) => {
      const base = toNoonTZDate(date);
      const weekStartsOnValue = (options?.weekStartsOn ??
        fallbackWeekStartsOn) as WeekStartsOn;
      const diff = (base.getDay() - weekStartsOnValue + 7) % 7;
      base.setDate(base.getDate() - diff);
      return base;
    },

    startOfISOWeek: (date) => {
      const base = toNoonTZDate(date);
      const diff = (base.getDay() - 1 + 7) % 7;
      base.setDate(base.getDate() - diff);
      return base;
    },

    startOfMonth: (date) => {
      const base = toNoonTZDate(date);
      base.setDate(1);
      return base;
    },

    startOfYear: (date) => {
      const base = toNoonTZDate(date);
      base.setMonth(0, 1);
      return base;
    },

    endOfWeek: (date, options?: EndOfWeekOptions) => {
      const base = toNoonTZDate(date);
      const weekStartsOnValue = (options?.weekStartsOn ??
        fallbackWeekStartsOn) as WeekStartsOn;
      const endDow = (weekStartsOnValue + 6) % 7;
      const diff = (endDow - base.getDay() + 7) % 7;
      base.setDate(base.getDate() + diff);
      return base;
    },

    endOfISOWeek: (date) => {
      const base = toNoonTZDate(date);
      const diff = (7 - base.getDay()) % 7;
      base.setDate(base.getDate() + diff);
      return base;
    },

    endOfMonth: (date) => {
      const base = toNoonTZDate(date);
      base.setMonth(base.getMonth() + 1, 0);
      return base;
    },

    endOfYear: (date) => {
      const base = toNoonTZDate(date);
      base.setMonth(11, 31);
      return base;
    },

    eachMonthOfInterval: (interval) => {
      const start = toNoonTZDate(interval.start);
      const end = toNoonTZDate(interval.end);
      const result: Date[] = [];
      const cursor = new TZDate(
        start.getFullYear(),
        start.getMonth(),
        1,
        12,
        0,
        0,
        timeZone,
      );
      const endKey = end.getFullYear() * 12 + end.getMonth();
      while (cursor.getFullYear() * 12 + cursor.getMonth() <= endKey) {
        result.push(new TZDate(cursor, timeZone));
        cursor.setMonth(cursor.getMonth() + 1, 1);
      }
      return result;
    },

    // Normalize to noon once before arithmetic (avoid DST/midnight edge cases),
    // mutate the same TZDate, and return it.
    addDays: (date, amount) => {
      const base = toNoonTZDate(date);
      base.setDate(base.getDate() + amount);
      return base;
    },

    addWeeks: (date, amount) => {
      const base = toNoonTZDate(date);
      base.setDate(base.getDate() + amount * 7);
      return base;
    },

    addMonths,

    addYears: (date, amount) => addMonths(date, amount * 12),

    eachYearOfInterval: (interval) => {
      const start = toNoonTZDate(interval.start);
      const end = toNoonTZDate(interval.end);
      const years: Date[] = [];
      const cursor = new TZDate(start.getFullYear(), 0, 1, 12, 0, 0, timeZone);
      while (cursor.getFullYear() <= end.getFullYear()) {
        years.push(new TZDate(cursor, timeZone));
        cursor.setFullYear(cursor.getFullYear() + 1, 0, 1);
      }
      return years;
    },

    getWeek: (date, options) => {
      const base = toCalendarDate(date);
      return getWeekFn(base, {
        weekStartsOn: options?.weekStartsOn ?? fallbackWeekStartsOn,
        firstWeekContainsDate:
          options?.firstWeekContainsDate ??
          locale?.options?.firstWeekContainsDate ??
          1,
      });
    },

    getISOWeek: (date) => {
      const base = toCalendarDate(date);
      return getISOWeekFn(base);
    },

    differenceInCalendarDays: (dateLeft, dateRight) => {
      const left = toCalendarDate(dateLeft);
      const right = toCalendarDate(dateRight);
      return differenceInCalendarDaysFn(left, right);
    },

    differenceInCalendarMonths: (dateLeft, dateRight) => {
      const left = toCalendarDate(dateLeft);
      const right = toCalendarDate(dateRight);
      return differenceInCalendarMonthsFn(left, right);
    },
  };
}
