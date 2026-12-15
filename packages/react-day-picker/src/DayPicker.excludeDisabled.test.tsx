import React from "react";
import { dateButton, gridcell } from "@/test/elements";
import { render } from "@/test/render";
import { user } from "@/test/user";
import { DayPicker } from "./DayPicker";
import type { DateRange, Matcher } from "./types";

const from = new Date(2026, 10, 7);
const disabledDate = new Date(2026, 10, 9);
const to = new Date(2026, 10, 11);
const matchers: [string, Matcher | Matcher[]][] = [
  ["from-only range", { from: disabledDate }],
  ["to-only range", { from: undefined, to: disabledDate }],
  ["matcher array", [false, { from: disabledDate }]],
];

describe.each(
  matchers,
)("when excludeDisabled is set with a %s", (_name, disabled) => {
  const onSelect = jest.fn();

  function Calendar() {
    const [selected, setSelected] = React.useState<DateRange>();
    return (
      <DayPicker
        mode="range"
        defaultMonth={from}
        selected={selected}
        onSelect={(range) => {
          onSelect(range);
          setSelected(range);
        }}
        disabled={disabled}
        excludeDisabled
      />
    );
  }

  beforeEach(() => {
    render(<Calendar />);
  });

  test("disables the defined date", () => {
    expect(dateButton(disabledDate)).toBeDisabled();
  });

  describe("when selecting across the disabled date", () => {
    beforeEach(async () => {
      await user.click(dateButton(from));
      await user.click(dateButton(to));
    });

    test("starts a new range at the last clicked day", () => {
      expect(onSelect).toHaveBeenLastCalledWith({ from: to, to: undefined });
    });

    test("leaves the disabled day unselected", () => {
      expect(gridcell(disabledDate, true)).not.toHaveAttribute("aria-selected");
    });

    test("selects the last clicked day", () => {
      expect(gridcell(to, true)).toHaveAttribute("aria-selected", "true");
    });
  });
});

describe("when excludeDisabled is omitted", () => {
  const onSelect = jest.fn();

  beforeEach(async () => {
    render(
      <DayPicker
        mode="range"
        defaultMonth={from}
        selected={{ from }}
        onSelect={onSelect}
        disabled={{ from: disabledDate }}
      />,
    );
    await user.click(dateButton(to));
  });

  test("keeps the matched day disabled", () => {
    expect(dateButton(disabledDate)).toBeDisabled();
  });

  test("allows the range to include the disabled day", () => {
    expect(onSelect.mock.calls[0][0]).toEqual({ from, to });
  });
});
