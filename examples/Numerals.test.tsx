import React from "react";
import { grid } from "@/test/elements";
import { render, within } from "@/test/render";
import { setTestTime } from "@/test/setTestTime";
import { Numerals } from "./Numerals";

const today = new Date(2025, 10, 25);

setTestTime(today);
test("should use Devanagari numerals", () => {
  render(<Numerals />);

  expect(grid()).toHaveTextContent("२५");
});

test("should label week numbers with Devanagari numerals", () => {
  render(<Numerals showWeekNumber />);

  const [weekNumber] = within(grid()).getAllByRole("rowheader");
  expect(weekNumber).toHaveTextContent("४४");
  expect(weekNumber).toHaveAccessibleName("सप्ताह ४४");
});
