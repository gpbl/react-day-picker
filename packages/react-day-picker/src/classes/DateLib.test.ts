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

  test("uses the requested week start without changing the default", () => {
    const dateLib = new DateLib({ weekStartsOn: 1 });
    const sunday = new Date(2024, 0, 14);
    const options = { weekStartsOn: 0 } as const;

    expect(dateLib.startOfWeek(sunday, options)).toEqual(sunday);
    expect(dateLib.endOfWeek(sunday, options)).toEqual(
      new Date(2024, 0, 20, 23, 59, 59, 999),
    );
    expect(dateLib.startOfWeek(sunday)).toEqual(new Date(2024, 0, 8));
    expect(dateLib.endOfWeek(sunday)).toEqual(
      new Date(2024, 0, 14, 23, 59, 59, 999),
    );
  });

  test("keeps the innermost DateLib's week through multiple wrappers", () => {
    const supplied = new DateLib({ weekStartsOn: 1 });
    const wrapped = new DateLib({}, supplied);
    const dateLib = new DateLib({ weekStartsOn: 0 }, wrapped);
    const sunday = new Date(2024, 0, 14);

    expect(dateLib.startOfWeek(sunday)).toEqual(new Date(2024, 0, 8));
    expect(dateLib.endOfWeek(sunday)).toEqual(
      new Date(2024, 0, 14, 23, 59, 59, 999),
    );
    expect(dateLib.startOfWeek(sunday, { weekStartsOn: 0 })).toEqual(sunday);
    expect(dateLib.endOfWeek(sunday, { weekStartsOn: 0 })).toEqual(
      new Date(2024, 0, 20, 23, 59, 59, 999),
    );
  });

  test("passes explicit options to the week overrides", () => {
    const startOfWeek = jest.fn((date: Date) => date);
    const endOfWeek = jest.fn((date: Date) => date);
    const dateLib = new DateLib(
      { weekStartsOn: 1 },
      { startOfWeek, endOfWeek },
    );
    const date = new Date(2024, 0, 15);

    dateLib.startOfWeek(date, { weekStartsOn: 0 });
    dateLib.endOfWeek(date, { weekStartsOn: 0 });

    expect(startOfWeek).toHaveBeenCalledWith(date, { weekStartsOn: 0 });
    expect(endOfWeek).toHaveBeenCalledWith(date, { weekStartsOn: 0 });
  });
});
