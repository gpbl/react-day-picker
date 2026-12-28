import { CalendarDay } from "./CalendarDay";
import { DateLib } from "./DateLib";

test("should set `displayMonth` to undefined when date and `displayMonth` are in the same month", () => {
  const date = new Date(2020, 0, 1);
  const displayMonth = new Date(2020, 0, 15);
  const day = new CalendarDay(date, displayMonth);
  expect(day.displayMonth).toEqual(displayMonth);
  expect(day.outside).toEqual(false);
});

test("should set `displayMonth` to the given `displayMonth` when date and `displayMonth` are not in the same month", () => {
  const date = new Date(2020, 0, 1);
  const displayMonth = new Date(2020, 1, 15);
  const day = new CalendarDay(date, displayMonth);
  expect(day.displayMonth).toEqual(displayMonth);
  expect(day.outside).toEqual(true);
});

test("should use Latin digits in the ids when the date library uses other numerals", () => {
  const dateLib = new DateLib({ numerals: "arab" });
  const day = new CalendarDay(
    new Date(2020, 0, 31),
    new Date(2020, 1, 1),
    dateLib,
  );
  expect(day.isoDate).toBe("2020-01-31");
  expect(day.dateMonthId).toBe("2020-01");
  expect(day.displayMonthId).toBe("2020-02");
  expect(day.dateLib).toBe(dateLib);
});

test("should use Latin digits in the ids when the overrides are another date library", () => {
  const overrides = new DateLib(
    { numerals: "thai" },
    { format: (date) => `${date.getFullYear() + 543}` },
  );
  const day = new CalendarDay(
    new Date(2020, 0, 31),
    new Date(2020, 0, 1),
    new DateLib({ numerals: "thai" }, overrides),
  );
  expect(day.isoDate).toBe("2563");
});
