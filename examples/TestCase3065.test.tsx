import { getDateLib as ethiopic } from "@daypicker/ethiopic";
import { getDateLib as hebrew } from "@daypicker/hebrew";
import { getDateLib as hijri } from "@daypicker/hijri";
import { TZDate } from "@daypicker/react";
import React from "react";
import { fireEvent, render, screen } from "@/test/render";
import { TestCase3065 } from "./TestCase3065";

describe.each([
  "Hijri",
  "Hebrew",
  "Ethiopic",
] as const)("%s calendar", (calendar) => {
  test.each([
    ["Asia/Riyadh", "2026-12-22T21:00:00.000Z"],
    ["America/Los_Angeles", "2026-12-23T08:00:00.000Z"],
  ])("selects today at midnight in %s", (timeZone, expected) => {
    const { container } = render(
      <TestCase3065 calendar={calendar} timeZone={timeZone} />,
    );
    const today = container.querySelector("[data-today] button");
    if (!today) throw new Error("Missing today button");
    fireEvent.click(today);
    expect(screen.getByText(expected)).toBeInTheDocument();
  });
});

const calendars = { Hijri: hijri, Hebrew: hebrew, Ethiopic: ethiopic };

test.each(
  Object.entries(calendars),
)("%s keeps the calendar zone across month and year boundaries", (_, getDateLib) => {
  const timeZone = "America/Los_Angeles";
  const lib = getDateLib({ timeZone });
  const today = new TZDate(2024, 2, 10, timeZone);
  const nextYear = lib.addYears(today, 1);
  const interval = { start: today, end: nextYear };
  const dates = [
    lib.startOfMonth(today),
    lib.endOfMonth(today),
    lib.addMonths(today, 0),
    lib.addMonths(today, 1),
    lib.setMonth(today, 0),
    lib.startOfYear(today),
    lib.endOfYear(today),
    nextYear,
    lib.setYear(today, lib.getYear(today) + 1),
    ...lib.eachMonthOfInterval(interval),
    ...lib.eachYearOfInterval(interval),
  ];
  for (const date of dates) {
    expect(date).toBeInstanceOf(TZDate);
    expect(date).toHaveProperty("timeZone", timeZone);
    expect(date.getHours()).toBe(0);
  }
  expect(lib.addMonths(today, 0).getTime()).toBe(today.getTime());
});
