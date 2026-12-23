import { TZDate } from "@date-fns/tz";
import { enGB } from "date-fns/locale/en-GB";
import { DateLib } from "../../classes/DateLib.js";
import { enUS } from "../../locale/en-US.js";
import { format } from "./format.js";
import * as hijriDateLib from "./index.js";

describe("hijri format", () => {
  const ramadanDate = new Date(2025, 2, 8); // 8 Ramadan 1446

  test("formats caption with Hijri month and year", () => {
    expect(format(ramadanDate, "LLLL y", { locale: enUS })).toBe(
      "Ramadan 1446",
    );
  });

  test("keeps localized date order and padding at a month boundary", () => {
    const date = new Date(2029, 7, 11);
    expect(format(date, "P", { locale: enUS })).toBe("4/1/1451 AH");
    expect(format(date, "P", { locale: enGB })).toBe("01/04/1451 AH");
  });

  test("formats day token in range", () => {
    expect(format(ramadanDate, "d", { locale: enUS })).toBe("8");
  });

  test("formats narrow weekday token used for weekday headers", () => {
    expect(format(ramadanDate, "cccccc", { locale: enUS })).toBe("S");
  });

  describe("when date is outside converter range", () => {
    test("falls back to Gregorian numeric tokens", () => {
      expect(format(new Date(2100, 0, 1), "yyyy-MM-dd", { locale: enUS })).toBe(
        "2100-01-01",
      );
    });
  });

  describe("when DateLib numerals option is set", () => {
    test("replaces digits using configured numeral system", () => {
      const dateLib = new DateLib(
        { locale: enUS, numerals: "arab" },
        hijriDateLib,
      );

      expect(dateLib.format(ramadanDate, "d")).toBe("٨");
    });
  });

  test("uses the converter when Intl silently falls back to Gregorian", () => {
    const original = Intl.DateTimeFormat;
    const mock = jest.spyOn(Intl, "DateTimeFormat");
    mock.mockImplementation(((locales, options) => {
      return new original(locales, { ...options, calendar: "gregory" });
    }) as typeof Intl.DateTimeFormat);
    try {
      expect(format(ramadanDate, "LLLL y", { locale: enUS })).toBe(
        "Ramadan 1446",
      );
    } finally {
      mock.mockRestore();
    }
  });

  describe('when Intl.DateTimeFormat does not support "islamic-umalqura"', () => {
    const originalDateTimeFormat = Intl.DateTimeFormat;

    beforeEach(() => {
      jest.spyOn(Intl, "DateTimeFormat").mockImplementation(((
        locales,
        options,
      ) => {
        if (options?.calendar === "islamic-umalqura") {
          throw new RangeError("Unsupported calendar");
        }
        return new originalDateTimeFormat(locales, options);
      }) as typeof Intl.DateTimeFormat);
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    test("formats month and year using fallback names", () => {
      expect(format(ramadanDate, "LLLL y", { locale: enUS })).toBe(
        "Ramadan 1446",
      );
    });

    test("formats weekday tokens using fallback weekday names", () => {
      expect(format(ramadanDate, "cccccc", { locale: enUS })).toBe("S");
    });

    test("formats full date style using fallback formatting", () => {
      expect(format(ramadanDate, "PPPP", { locale: enUS })).toBe(
        "Saturday, Ramadan 8, 1446",
      );
    });

    test("formats time tokens without throwing", () => {
      expect(format(ramadanDate, "hh:mm a", { locale: enUS })).toMatch(/\d/);
    });
  });

  test("formats dates in their own time zone", () => {
    const date = new TZDate(2025, 2, 1, 0, 30, "Pacific/Kiritimati");

    expect(format(date, "cccc", { locale: enUS })).toBe("Saturday");
    expect(format(date, "PPPP", { locale: enUS })).toBe(
      "Saturday, Ramadan 1, 1446 AH",
    );
    expect(format(date, "LLLL y", { locale: enUS })).toBe("Ramadan 1446");
    expect(format(date, "hh:mm a", { locale: enUS })).toBe("12:30 AM");
  });
});
