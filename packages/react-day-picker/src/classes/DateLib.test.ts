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
});
