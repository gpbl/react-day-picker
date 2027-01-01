import React from "react";
import { render, screen } from "@/test/render";
import { enUS } from "../locale/en-US.js";
import { DayPicker, getDateLib } from "./index.js";

test("starts English Ethiopic calendar weeks on Sunday", () => {
  render(
    <DayPicker
      month={new Date(2023, 8, 17)}
      locale={enUS}
      numerals="latn"
      showOutsideDays
    />,
  );
  expect(screen.getAllByRole("gridcell")[0]).toHaveAccessibleName(/^Sunday,/);
});

test("uses the locale in the public date library", () => {
  const lib = getDateLib({ locale: enUS });
  const sunday = new Date(2023, 8, 17);
  const result = [
    lib.startOfWeek(sunday).getDay(),
    lib.endOfWeek(sunday).getDay(),
    lib.getWeek(sunday),
  ];
  expect(result).toEqual([0, 6, 2]);
});
