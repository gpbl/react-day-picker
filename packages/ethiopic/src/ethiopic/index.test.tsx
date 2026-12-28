import React from "react";
import { grid } from "@/test/elements";
import { act, render, screen, within } from "@/test/render";
import { setTestTime } from "@/test/setTestTime";
import { user } from "@/test/user";
import { enUS } from "../locale/en-US.js";
import { DayPicker } from "./index";

const today = new Date(2024, 11, 22);

setTestTime(today);
describe("Ethiopic DayPicker", () => {
  test("writes the day data attributes with Latin digits", () => {
    const { container } = render(
      <DayPicker month={new Date(2025, 5, 15)} showOutsideDays />,
    );

    const day = container.querySelector('[data-day="2017-09-30"]');
    expect(day).toHaveTextContent("፴");
    expect(day).toHaveAttribute("data-month", "2017-09");
  });

  test("applies dateLib overrides after Ethiopic defaults", () => {
    render(
      <DayPicker
        month={new Date(2024, 8, 10)}
        dateLib={{ format: () => "custom caption" }}
      />,
    );

    expect(grid("custom caption")).toBeInTheDocument();
  });

  test("renders Amharic month with Geez numerals by default", () => {
    render(<DayPicker />);
    // Caption label is also used as grid aria-label
    expect(grid("ታህሳስ ፳፻፲፯")).toBeInTheDocument();
  });

  test("renders English month with Latin digits and English weekdays when locale=enUS, numerals=latn", () => {
    render(<DayPicker locale={enUS} numerals="latn" />);
    expect(grid("Tahsas 2017")).toBeInTheDocument();
    // ARIA labels should contain English weekday names
    const fridayCells = screen.getAllByRole("gridcell", { name: /Friday,/ });
    expect(fridayCells.length).toBeGreaterThan(0);
  });

  test("renders 7 days in every week", () => {
    render(<DayPicker locale={enUS} numerals="latn" showOutsideDays />);
    const weeks = within(grid()).getAllByRole("row").slice(1);
    for (const week of weeks) {
      expect(within(week).getAllByRole("gridcell")).toHaveLength(7);
    }
  });

  test("moves focus to Sunday when pressing End", async () => {
    render(<DayPicker mode="single" locale={enUS} numerals="latn" />);
    const monday = screen.getByRole("button", {
      name: "Monday, Tahsas 14, 2017",
    });
    act(() => monday.focus());

    await user.keyboard("{End}");

    expect(
      screen.getByRole("button", { name: "Sunday, Tahsas 20, 2017" }),
    ).toHaveFocus();
  });

  test("dropdown caption shows year without day/month parts", () => {
    render(
      <DayPicker captionLayout="dropdown" month={new Date(2024, 8, 10)} />,
    );

    const dropdowns = screen.getAllByRole("combobox");
    expect(dropdowns.length).toBeGreaterThan(1);

    const yearDropdown = dropdowns[1];
    const optionLabels = Array.from(
      yearDropdown.querySelectorAll("option"),
    ).map((option) => option.textContent ?? "");

    expect(optionLabels.length).toBeGreaterThan(0);
    for (const label of optionLabels) {
      expect(label.includes("/")).toBe(false);
    }

    const dropdownMonths = render(
      <DayPicker
        captionLayout="dropdown-months"
        month={new Date(2024, 8, 10)}
      />,
    );
    const yearText = Array.from(
      dropdownMonths.container.querySelectorAll("span"),
    )
      .map((el) => el.textContent ?? "")
      .find((text) => /[0-9፩-፼]/.test(text));

    expect(yearText).toBeDefined();
    expect(yearText?.includes("/")).toBe(false);
  });
});
