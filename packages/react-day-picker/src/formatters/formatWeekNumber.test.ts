import { DateLib } from "../classes";

import { formatWeekNumber } from "./formatWeekNumber";

test("should return the formatted week number", () => {
  expect(formatWeekNumber(10)).toEqual("10");
});

test("should return the formatted week number with leading zero", () => {
  expect(formatWeekNumber(1)).toEqual("01");
});

test("should format with the provided numeral system", () => {
  const dateLib = new DateLib({ numerals: "arab" });
  expect(formatWeekNumber(1, dateLib)).toEqual("٠١");
});

test("uses the calendar numerals even when the host uses different digits", () => {
  const host = new Intl.NumberFormat("ar-EG", { numberingSystem: "arab" });
  const hostNumberFormat = jest
    .spyOn(Number.prototype, "toLocaleString")
    .mockImplementation(function (this: number) {
      return host.format(this);
    });
  try {
    const dateLib = new DateLib({ numerals: "deva" });
    expect(formatWeekNumber(1, dateLib)).toEqual("०१");
    expect(formatWeekNumber(12, dateLib)).toEqual("१२");
  } finally {
    hostNumberFormat.mockRestore();
  }
});
