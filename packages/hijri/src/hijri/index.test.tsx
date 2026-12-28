import React from "react";
import { grid, nextButton, previousButton } from "@/test/elements";
import { render, screen } from "@/test/render";
import { setTestTime } from "@/test/setTestTime";
import { enUS } from "../locale/en-US.js";
import { DayPicker } from "./index";

const today = new Date(2025, 2, 8); // 8 Ramadan 1446
const gregorianMinDate = new Date(1924, 7, 1);
const gregorianMaxDate = new Date(2077, 10, 16);

setTestTime(today);
describe("Hijri DayPicker", () => {
  test("writes the day data attributes with Latin digits", () => {
    const { container } = render(
      <DayPicker month={new Date(2025, 5, 15)} showOutsideDays />,
    );

    const day = container.querySelector('[data-day="1446-11-29"]');
    expect(day).toHaveTextContent("٢٩");
    expect(day).toHaveAttribute("data-month", "1446-11");
  });

  test("applies dateLib overrides after Hijri defaults", () => {
    render(
      <DayPicker
        month={new Date(2025, 2, 1)}
        dateLib={{ format: () => "custom caption" }}
      />,
    );

    expect(grid("custom caption")).toBeInTheDocument();
  });

  test("renders Hijri month caption by default", () => {
    // Default locale is ar-SA, numerals arab
    // Ramadan 1446 -> رمضان ١٤٤٦
    render(<DayPicker />);
    expect(grid("رمضان ١٤٤٦")).toBeInTheDocument();
  });

  test("renders English month names when locale=enUS", () => {
    render(<DayPicker locale={enUS} dir="ltr" numerals="latn" />);
    // "Ramadan 1446"
    expect(grid("Ramadan 1446")).toBeInTheDocument();

    // Check if gridcells have Latin numbers
    // 8 -> "8"
    const cell = screen.getByText("8");
    expect(cell).toBeInTheDocument();
    expect(cell).toHaveAttribute("role", "gridcell");
  });

  test("uses the same Hijri date for the grid, its caption and its day buttons", () => {
    // The first day of Rabi II in the converter's table. Some ICU versions
    // put the same Gregorian date on the last day of Rabi I.
    const month = new Date(2029, 7, 11);
    const monthName = new Intl.DateTimeFormat("en-US", {
      calendar: "islamic-umalqura",
      month: "long",
    }).format(new Date(2029, 7, 25));

    render(
      <DayPicker month={month} mode="single" locale={enUS} numerals="latn" />,
    );

    expect(grid(`${monthName} 1451`)).toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: `Saturday, ${monthName} 1, 1451 AH`,
      }),
    ).toHaveTextContent("1");
  });

  test("renders Latin digits with Arabic locale when numerals=latn", () => {
    render(<DayPicker numerals="latn" />);
    expect(grid("رمضان 1446")).toBeInTheDocument();

    const cell = screen.getByText("8");
    expect(cell).toBeInTheDocument();
    expect(cell).toHaveAttribute("role", "gridcell");
  });

  test("clamps an out-of-range month before the minimum and disables previous navigation", () => {
    expect(() =>
      render(
        <DayPicker
          month={new Date(1900, 0, 1)}
          locale={enUS}
          dir="ltr"
          numerals="latn"
        />,
      ),
    ).not.toThrow();

    expect(previousButton()).toHaveAttribute("aria-disabled", "true");
  });

  test("clamps an out-of-range month after the maximum and disables next navigation", () => {
    expect(() =>
      render(
        <DayPicker
          month={new Date(2100, 0, 1)}
          locale={enUS}
          dir="ltr"
          numerals="latn"
        />,
      ),
    ).not.toThrow();

    expect(nextButton()).toHaveAttribute("aria-disabled", "true");
  });

  test("bounds navigation by default at the minimum converter month", () => {
    render(
      <DayPicker
        month={gregorianMinDate}
        locale={enUS}
        dir="ltr"
        numerals="latn"
      />,
    );

    expect(previousButton()).toHaveAttribute("aria-disabled", "true");
  });

  test("bounds navigation by default at the maximum converter month", () => {
    render(
      <DayPicker
        month={gregorianMaxDate}
        locale={enUS}
        dir="ltr"
        numerals="latn"
      />,
    );

    expect(nextButton()).toHaveAttribute("aria-disabled", "true");
  });

  test("clamps startMonth below range", () => {
    render(
      <DayPicker
        month={gregorianMinDate}
        startMonth={new Date(1900, 0, 1)}
        locale={enUS}
        dir="ltr"
        numerals="latn"
      />,
    );

    expect(previousButton()).toHaveAttribute("aria-disabled", "true");
  });

  test("clamps endMonth above range", () => {
    render(
      <DayPicker
        month={gregorianMaxDate}
        endMonth={new Date(2100, 0, 1)}
        locale={enUS}
        dir="ltr"
        numerals="latn"
      />,
    );

    expect(nextButton()).toHaveAttribute("aria-disabled", "true");
  });
});
