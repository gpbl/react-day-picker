import { getMonthCode } from "./calendarMath.js";
import { toGregorianDate, toHebrewDate } from "./dateConversion.js";

describe("hebrew absolute conversions", () => {
  test("converts gregorian dates to hebrew and back", () => {
    const roshHashanah5785 = new Date(2024, 9, 3);
    const hebrew = toHebrewDate(roshHashanah5785);
    expect(hebrew.year).toBe(5785);
    expect(hebrew.monthIndex).toBe(0);
    expect(hebrew.day).toBe(1);

    const back = toGregorianDate(hebrew);
    expect(back.getFullYear()).toBe(2024);
    expect(back.getMonth()).toBe(9);
    expect(back.getDate()).toBe(3);
  });

  test("round-trips a leap month date", () => {
    const passover5784 = new Date(2024, 3, 23);
    const hebrew = toHebrewDate(passover5784);
    expect(hebrew.year).toBe(5784);
    expect(getMonthCode(hebrew.year, hebrew.monthIndex)).toBe("nisan");
    expect(hebrew.day).toBe(15);

    const back = toGregorianDate(hebrew);
    expect(back.getFullYear()).toBe(2024);
    expect(back.getMonth()).toBe(3);
    expect(back.getDate()).toBe(23);
  });

  test("rollover around rosh hashanah", () => {
    const roshHashanah5785 = new Date(2024, 9, 3);
    const previousDay = new Date(2024, 9, 2);
    const prevHebrew = toHebrewDate(previousDay);
    expect(getMonthCode(prevHebrew.year, prevHebrew.monthIndex)).toBe("elul");
    expect(prevHebrew.day).toBeGreaterThan(0);

    const nextHebrew = toHebrewDate(roshHashanah5785);
    expect(nextHebrew.year).toBe(prevHebrew.year + 1);
    expect(getMonthCode(nextHebrew.year, nextHebrew.monthIndex)).toBe(
      "tishrei",
    );
    expect(nextHebrew.day).toBe(1);
  });

  test("leap year transitions across adar months", () => {
    const adarI = new Date(2024, 1, 12);
    const hebrewAdarI = toHebrewDate(adarI);
    expect(getMonthCode(hebrewAdarI.year, hebrewAdarI.monthIndex)).toBe(
      "adarI",
    );

    const adarIi = new Date(2024, 2, 12);
    const hebrewAdarIi = toHebrewDate(adarIi);
    expect(getMonthCode(hebrewAdarIi.year, hebrewAdarIi.monthIndex)).toBe(
      "adar",
    );

    const nisan = new Date(2024, 3, 12);
    const hebrewNisan = toHebrewDate(nisan);
    expect(getMonthCode(hebrewNisan.year, hebrewNisan.monthIndex)).toBe(
      "nisan",
    );
  });

  test("conversion boundaries for past and future", () => {
    const farPast = new Date(1900, 0, 1);
    const pastHebrew = toHebrewDate(farPast);
    const pastBack = toGregorianDate(pastHebrew);
    expect(pastBack.getFullYear()).toBe(farPast.getFullYear());
    expect(pastBack.getMonth()).toBe(farPast.getMonth());
    expect(pastBack.getDate()).toBe(farPast.getDate());

    const farFuture = new Date(2300, 0, 1);
    const futureHebrew = toHebrewDate(farFuture);
    const futureBack = toGregorianDate(futureHebrew);
    expect(futureBack.getFullYear()).toBe(farFuture.getFullYear());
    expect(futureBack.getMonth()).toBe(farFuture.getMonth());
    expect(futureBack.getDate()).toBe(farFuture.getDate());
  });

  test("ignores time component when converting", () => {
    const withTime = new Date(2024, 3, 23, 15, 30, 45);
    const hebrew = toHebrewDate(withTime);
    const back = toGregorianDate(hebrew);
    expect(back.getFullYear()).toBe(2024);
    expect(back.getMonth()).toBe(3);
    expect(back.getDate()).toBe(23);
    expect(back.getHours()).toBe(0);
    expect(back.getMinutes()).toBe(0);
  });

  test("matches known month boundaries outside 2023-2026", () => {
    // 11 Dec 2026 is 1 Tevet 5787.
    const tevet = toHebrewDate(new Date(2026, 11, 11));
    expect(tevet.year).toBe(5787);
    expect(getMonthCode(tevet.year, tevet.monthIndex)).toBe("tevet");
    expect(tevet.day).toBe(1);

    // Rosh Hashanah 5786 fell on 23 Sep 2025.
    const roshHashanah5786 = toGregorianDate({
      year: 5786,
      monthIndex: 0,
      day: 1,
    });
    expect(roshHashanah5786.getFullYear()).toBe(2025);
    expect(roshHashanah5786.getMonth()).toBe(8);
    expect(roshHashanah5786.getDate()).toBe(23);

    // Rosh Hashanah 5788 falls on 2 Oct 2027.
    const roshHashanah5788 = toGregorianDate({
      year: 5788,
      monthIndex: 0,
      day: 1,
    });
    expect(roshHashanah5788.getFullYear()).toBe(2027);
    expect(roshHashanah5788.getMonth()).toBe(9);
    expect(roshHashanah5788.getDate()).toBe(2);

    // Rosh Hashanah 5750 fell on 30 Sep 1989.
    const roshHashanah5750 = toGregorianDate({
      year: 5750,
      monthIndex: 0,
      day: 1,
    });
    expect(roshHashanah5750.getFullYear()).toBe(1989);
    expect(roshHashanah5750.getMonth()).toBe(8);
    expect(roshHashanah5750.getDate()).toBe(30);
  });

  test("agrees with the Intl hebrew calendar on sampled days", () => {
    const intl = new Intl.DateTimeFormat("en-u-ca-hebrew", {
      timeZone: "UTC",
      day: "numeric",
      year: "numeric",
    });
    // Sample roughly every five weeks from 1950 to 2100 so the test stays
    // fast while still covering many month boundaries and leap years.
    const start = Date.UTC(1950, 0, 1);
    const end = Date.UTC(2100, 0, 1);
    const step = 37 * 24 * 60 * 60 * 1000;
    for (let time = start; time < end; time += step) {
      const utc = new Date(time);
      const local = new Date(
        utc.getUTCFullYear(),
        utc.getUTCMonth(),
        utc.getUTCDate(),
      );
      const parts = intl.formatToParts(utc);
      const intlDay = Number(parts.find((part) => part.type === "day")?.value);
      const intlYear = Number(
        parts.find((part) => part.type === "year")?.value,
      );
      const hebrew = toHebrewDate(local);
      expect(hebrew.day).toBe(intlDay);
      expect(hebrew.year).toBe(intlYear);
    }
  });

  test("handles very early gregorian dates", () => {
    const early = new Date(0);
    early.setUTCFullYear(10, 0, 15);
    const hebrew = toHebrewDate(early);
    const back = toGregorianDate(hebrew);
    expect(back.getFullYear()).toBe(10);
    expect(back.getMonth()).toBe(0);
    expect(back.getDate()).toBe(15);
  });
});
