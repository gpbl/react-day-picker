import { enUS } from "../../locale/en-US.js";

import { endOfWeek } from "./endOfWeek";

describe("endOfWeek", () => {
  test("should return the next Sunday when given a Wednesday", () => {
    const wednesday = new Date(2024, 2, 20); // Wednesday, March 20, 2024
    const result = endOfWeek(wednesday);
    expect(result.getDay()).toBe(0); // Sunday is 0
    expect(result.getDate()).toBe(24); // Sunday, March 24, 2024
  });

  test("should return the same day when given a Sunday", () => {
    const sunday = new Date(2024, 2, 24); // Sunday, March 24, 2024
    const result = endOfWeek(sunday);
    expect(result.getDate()).toBe(24);
  });

  test("should end the week before the given weekStartsOn", () => {
    const wednesday = new Date(2024, 2, 20); // Wednesday, March 20, 2024
    const result = endOfWeek(wednesday, { weekStartsOn: 0 });
    expect(result.getDay()).toBe(6); // Saturday is 6
    expect(result.getDate()).toBe(23); // Saturday, March 23, 2024
  });
});

test("uses the locale week start", () => {
  expect(endOfWeek(new Date(2023, 8, 17), { locale: enUS })).toEqual(
    new Date(2023, 8, 23, 23, 59, 59, 999),
  );
});

test("prefers an explicit week start over the locale", () => {
  expect(
    endOfWeek(new Date(2023, 8, 17), { locale: enUS, weekStartsOn: 1 }),
  ).toEqual(new Date(2023, 8, 17, 23, 59, 59, 999));
});
