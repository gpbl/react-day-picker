import { DateLib } from "../classes/DateLib";
import { labelWeekNumber } from "./labelWeekNumber";

test("should return the label", () => {
  expect(labelWeekNumber(2)).toEqual("Week 2");
});

test("should write the week number with the date library numerals", () => {
  const dateLib = new DateLib({ numerals: "arabext" });
  expect(labelWeekNumber(42, dateLib.options, dateLib)).toEqual("Week ۴۲");
});
