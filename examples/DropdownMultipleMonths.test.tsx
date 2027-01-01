import { labelMonthDropdown, labelYearDropdown } from "@daypicker/react";
import React from "react";

import { grid } from "@/test/elements";
import { render, screen, within } from "@/test/render";
import { setTestTime } from "@/test/setTestTime";
import { user } from "@/test/user";
import { DropdownMultipleMonths } from "./DropdownMultipleMonths";

const today = new Date(2023, 9, 16);

setTestTime(today);
beforeEach(() => {
  render(<DropdownMultipleMonths />);
});

test("disables months that would move the first calendar before July 2023", async () => {
  const years = screen.getAllByRole("combobox", { name: labelYearDropdown() });
  await user.selectOptions(years[2], "2023");
  const months = screen.getAllByRole("combobox", {
    name: labelMonthDropdown(),
  });
  expect(within(months[0]).getByRole("option", { name: "July" })).toBeEnabled();
  expect(
    within(months[2]).getByRole("option", { name: "August" }),
  ).toBeDisabled();
  expect(
    within(months[2]).getByRole("option", { name: "September" }),
  ).toBeEnabled();
});

describe("when choosing a month from the first dropdown", () => {
  const monthName = "January";
  beforeEach(async () => {
    const firstDropDown = screen.getAllByRole("combobox", {
      name: labelMonthDropdown(),
    })[0];
    await user.selectOptions(firstDropDown, monthName);
  });
  test("should display the month in the first dropdown", () => {
    expect(grid(`${monthName} 2024`)).toBeInTheDocument();
  });
});

describe("when choosing a month from the third dropdown", () => {
  const newMonthName = "October";
  beforeEach(async () => {
    const thirdDropDown = screen.getAllByRole("combobox", {
      name: labelMonthDropdown(),
    })[2];
    await user.selectOptions(thirdDropDown, newMonthName);
  });
  test("should display the month selected the third dropdown", () => {
    expect(grid(`${newMonthName} 2024`)).toBeInTheDocument();
  });
});
