import { TZDate } from "@date-fns/tz";
import { differenceInCalendarDays } from "date-fns/differenceInCalendarDays";
import { isSameDay } from "date-fns/isSameDay";

import type { Numerals } from "../types/shared.js";
import { DateLib } from "./DateLib.js";

const numeralCases: Array<[Numerals, string]> = [
  ["latn", "123"],
  ["arab", "١٢٣"],
  ["arabext", "۱۲۳"],
  ["deva", "१२३"],
  // Geez numerals are not supported by Intl.NumberFormat; DateLib falls back
  // to Latin digits for now when the locale does not provide them.
  ["geez", "123"],
  ["beng", "১২৩"],
  ["guru", "੧੨੩"],
  ["gujr", "૧૨૩"],
  ["orya", "୧୨୩"],
  ["tamldec", "௧௨௩"],
  ["telu", "౧౨౩"],
  ["knda", "೧೨೩"],
  ["mlym", "൧൨൩"],
  ["thai", "๑๒๓"],
  ["mymr", "၁၂၃"],
  ["khmr", "១២៣"],
  ["laoo", "໑໒໓"],
  ["tibt", "༡༢༣"],
];

describe("DateLib numerals", () => {
  test.each(
    numeralCases,
  )("formats numbers using %s digits", (numerals, expected) => {
    const dateLib = new DateLib({ numerals });
    expect(dateLib.formatNumber(123)).toBe(expected);
  });
});

describe("DateLib overrides", () => {
  test("returns Date instances supplied by date-producing overrides", () => {
    const today = new Date(2024, 0, 15);
    const newDate = new Date(2024, 1, 1);
    const startOfMonth = new Date(2024, 0, 1);
    const dateLib = new DateLib(undefined, {
      today: () => today,
      newDate: () => newDate,
      startOfMonth: () => startOfMonth,
    });

    expect(dateLib.today()).toBe(today);
    expect(dateLib.today()).toBeInstanceOf(Date);
    expect(dateLib.newDate(2024, 1, 1)).toBe(newDate);
    expect(dateLib.newDate(2024, 1, 1)).toBeInstanceOf(Date);
    expect(dateLib.startOfMonth(today)).toBe(startOfMonth);
    expect(dateLib.startOfMonth(today)).toBeInstanceOf(Date);
  });

  test("passes the DateLib options to the week overrides", () => {
    const startOfWeek = jest.fn((date: Date) => date);
    const endOfWeek = jest.fn((date: Date) => date);
    const dateLib = new DateLib(
      { weekStartsOn: 1 },
      { startOfWeek, endOfWeek },
    );
    const date = new Date(2024, 0, 15);

    dateLib.startOfWeek(date);
    dateLib.endOfWeek(date);

    expect(startOfWeek).toHaveBeenCalledWith(date, dateLib.options);
    expect(endOfWeek).toHaveBeenCalledWith(date, dateLib.options);
  });

  test("passes explicit options to the endOfWeek override", () => {
    const endOfWeek = jest.fn((date: Date) => date);
    const dateLib = new DateLib({ weekStartsOn: 1 }, { endOfWeek });
    const date = new Date(2024, 0, 15);

    dateLib.endOfWeek(date, { weekStartsOn: 0 });

    expect(endOfWeek).toHaveBeenCalledWith(date, { weekStartsOn: 0 });
  });

  test("uses the day comparison overrides for dates in the same time zone", () => {
    const isSameDayOverride = jest.fn(() => false);
    const differenceInCalendarDaysOverride = jest.fn(() => 5);
    const dateLib = new DateLib(
      { timeZone: "America/New_York" },
      {
        isSameDay: isSameDayOverride,
        differenceInCalendarDays: differenceInCalendarDaysOverride,
      },
    );
    const date = new TZDate(2025, 0, 15, "America/New_York");

    expect(dateLib.isSameDay(date, date)).toBe(false);
    expect(dateLib.differenceInCalendarDays(date, date)).toBe(5);
    expect(isSameDayOverride).toHaveBeenCalledWith(date, date);
    expect(differenceInCalendarDaysOverride).toHaveBeenCalledWith(date, date);
  });
});

describe("DateLib calendar days in a time zone", () => {
  const timeZone = "America/New_York";
  const dateLib = new DateLib({ timeZone });

  test("compares the calendar day in the time zone", () => {
    // 23:30 in New York is already the next day in UTC.
    const lateEvening = new TZDate(2025, 10, 2, 23, 30, timeZone);
    const earlyMorning = new TZDate(2025, 10, 2, 0, 15, timeZone);
    const nextMorning = new TZDate(2025, 10, 3, 0, 30, timeZone);

    expect(dateLib.isSameDay(lateEvening, earlyMorning)).toBe(true);
    expect(dateLib.isSameDay(lateEvening, nextMorning)).toBe(false);
    expect(dateLib.differenceInCalendarDays(nextMorning, lateEvening)).toBe(1);
  });

  test.each([
    "America/New_York",
    "America/Santiago",
    "Asia/Kolkata",
    "Australia/Lord_Howe",
    "Pacific/Chatham",
  ])("matches date-fns for every day of a year in %s", (zone) => {
    const zoneDateLib = new DateLib({ timeZone: zone });
    const reference = new TZDate(2025, 5, 15, 22, 45, zone);

    for (let day = 0; day < 365; day++) {
      const date = new TZDate(2025, 0, 1 + day, zone);
      const lateEvening = new TZDate(2025, 0, 1 + day, 23, 30, zone);

      for (const otherDate of [reference, lateEvening]) {
        expect(zoneDateLib.differenceInCalendarDays(date, otherDate)).toBe(
          differenceInCalendarDays(date, otherDate),
        );
        expect(zoneDateLib.isSameDay(date, otherDate)).toBe(
          isSameDay(date, otherDate),
        );
      }
    }
  });

  test("counts calendar days from the year 99 to the year 100", () => {
    // `new TZDate(99, …)` would mean 1999, as with `new Date(99, …)`.
    const lastDayOf99 = new TZDate(2025, 0, 1, timeZone);
    lastDayOf99.setFullYear(99, 11, 31);
    const firstDayOf100 = new TZDate(2025, 0, 1, timeZone);
    firstDayOf100.setFullYear(100, 0, 1);

    expect(dateLib.differenceInCalendarDays(firstDayOf100, lastDayOf99)).toBe(
      1,
    );
  });

  test.each([
    ["a date in another time zone", new TZDate(2025, 0, 2, 8, 0, "Asia/Tokyo")],
    ["a plain Date", new Date(2025, 0, 2, 8, 0)],
  ])("compares %s as date-fns does", (_, otherDate) => {
    // 21:00 on January 1 in New York is already January 2 in UTC and in Tokyo.
    const newYorkEvening = new TZDate(2025, 0, 1, 21, 0, timeZone);

    expect(dateLib.isSameDay(otherDate, newYorkEvening)).toBe(
      isSameDay(otherDate, newYorkEvening),
    );
    expect(dateLib.differenceInCalendarDays(otherDate, newYorkEvening)).toBe(
      differenceInCalendarDays(otherDate, newYorkEvening),
    );
  });
});
