import { createEvent, fireEvent } from "@testing-library/react";
import {
  addDays,
  addMonths,
  addWeeks,
  addYears,
  endOfWeek,
  lastDayOfMonth,
  setDate,
  startOfWeek,
} from "date-fns";
import React, { act } from "react";

import {
  activeElement,
  dateButton,
  grid,
  nextButton,
  previousButton,
} from "@/test/elements";
import { render } from "@/test/render";
import { setTestTime } from "@/test/setTestTime";
import { user } from "@/test/user";
import { Keyboard } from "./Keyboard";

const today = new Date(2022, 5, 10);

setTestTime(today);
describe.each(["ltr", "rtl"])("when text direction is %s", (dir: string) => {
  beforeEach(() => {
    render(<Keyboard mode="single" dir={dir} />);
  });
  describe("when clicking the previous month button", () => {
    beforeEach(() => user.click(previousButton()));
    test("should display the previous month", () => {
      expect(grid("May 2022")).toBeInTheDocument();
    });
  });
  describe("when clicking the next month button", () => {
    beforeEach(() => user.click(nextButton()));

    test("should display the next month", () => {
      expect(grid("July 2022")).toBeInTheDocument();
    });
  });

  describe("when the first day is focused", () => {
    const day = setDate(today, 1);
    const nextDay = addDays(day, 1);
    const prevDay = addDays(day, -1);
    const nextMonth = addMonths(day, 1);
    const prevMonth = addMonths(day, -1);
    const nextYear = addYears(day, 1);
    const prevYear = addYears(day, -1);
    const prevWeekDay = addWeeks(day, -1);
    const nextWeekDay = addWeeks(day, 1);
    const startOfWeekDay = startOfWeek(day);
    const endOfWeekDay = endOfWeek(day);

    beforeEach(() => act(() => dateButton(day).focus()));
    test("the day button should be focused", () => {
      expect(activeElement()).toBe(dateButton(day));
    });
    test.each([
      ["Alt", { altKey: true }],
      ["Ctrl", { ctrlKey: true }],
      ["Meta", { metaKey: true }],
    ])("should leave %s + Arrow Left to the browser", (_, modifier) => {
      const event = createEvent.keyDown(dateButton(day), {
        key: "ArrowLeft",
        ...modifier,
      });
      fireEvent(dateButton(day), event);
      expect(event.defaultPrevented).toBe(false);
      expect(dateButton(day)).toHaveFocus();
    });
    describe("when the Arrow Left is pressed", () => {
      beforeEach(() => user.type(activeElement(), "{arrowleft}"));
      if (dir === "rtl") {
        test("should focus the next day", () => {
          expect(dateButton(nextDay)).toHaveFocus();
        });
      } else {
        test("should display the previous month", () => {
          expect(grid("May 2022")).toBeInTheDocument();
        });
        test("should focus the previous day", () => {
          expect(dateButton(prevDay)).toHaveFocus();
        });
      }
    });
    describe("when the Shift + Arrow Left is pressed", () => {
      beforeEach(() => user.type(activeElement(), "{shift>}{arrowleft}"));
      if (dir === "rtl") {
        test("should display the next month", () => {
          expect(grid("July 2022")).toBeInTheDocument();
        });
        test("should focus the first day in the next month", () => {
          expect(dateButton(nextMonth)).toHaveFocus();
        });
      } else {
        test("should display the previous month", () => {
          expect(grid("May 2022")).toBeInTheDocument();
        });
        test("should focus the last day in the previous month", () => {
          expect(dateButton(prevMonth)).toHaveFocus();
        });
      }
    });
    describe("when the Arrow Right is pressed", () => {
      beforeEach(() => user.type(activeElement(), "{arrowright}"));
      if (dir === "rtl") {
        test("should display the previous month", () => {
          expect(grid("May 2022")).toBeInTheDocument();
        });
        test("should focus the previous day", () => {
          expect(dateButton(prevDay)).toHaveFocus();
        });
      } else {
        test("should focus the next day", () => {
          expect(dateButton(nextDay)).toHaveFocus();
        });
      }
    });
    describe("when the Shift + Arrow Right is pressed", () => {
      beforeEach(() => user.type(activeElement(), "{shift>}{arrowright}"));
      if (dir === "rtl") {
        test("should display the previous month", () => {
          expect(grid("May 2022")).toBeInTheDocument();
        });
        test("should focus the last day in the previous month", () => {
          expect(dateButton(prevMonth)).toHaveFocus();
        });
      } else {
        test("should display the next month", () => {
          expect(grid("July 2022")).toBeInTheDocument();
        });
        test("should focus the first day in the next month", () => {
          expect(dateButton(nextMonth)).toHaveFocus();
        });
      }
    });
    describe("when the Arrow Up is pressed", () => {
      beforeEach(() => user.type(activeElement(), "{arrowup}"));
      test("should display the previous month", () => {
        expect(grid("May 2022")).toBeInTheDocument();
      });
      test("should focus the day in the previous week", () => {
        expect(dateButton(prevWeekDay)).toHaveFocus();
      });
    });
    describe("when the Shift + Arrow Up is pressed", () => {
      beforeEach(() => user.type(activeElement(), "{shift>}{arrowup}"));
      test("should display the previous year", () => {
        expect(grid("June 2021")).toBeInTheDocument();
      });
      test("should focus the day in the previous year", () => {
        expect(dateButton(prevYear)).toHaveFocus();
      });
    });
    describe("when the Arrow Down is pressed", () => {
      beforeEach(() => user.type(activeElement(), "{arrowdown}"));
      test("should display the same month", () => {
        expect(grid("June 2022")).toBeInTheDocument();
      });
      test("should focus the day in the next week", () => {
        expect(dateButton(nextWeekDay)).toHaveFocus();
      });
    });
    describe("when the Shift + Arrow Down is pressed", () => {
      beforeEach(() => user.type(activeElement(), "{shift>}{arrowdown}"));
      test("should display the next year", () => {
        expect(grid("June 2023")).toBeInTheDocument();
      });
      test("should focus the day in the next year", () => {
        expect(dateButton(nextYear)).toHaveFocus();
      });
    });
    describe("when Page Up is pressed", () => {
      beforeEach(() => {
        return user.type(activeElement(), "{pageup}");
      });
      test("should display the previous month", () => {
        expect(grid("May 2022")).toBeInTheDocument();
      });
      test("should focus the day in the previous month", () => {
        expect(dateButton(prevMonth)).toHaveFocus();
      });
    });
    describe("when Page Down is pressed", () => {
      beforeEach(() => user.type(activeElement(), "{pagedown}"));
      test("should display the next month", () => {
        expect(grid("July 2022")).toBeInTheDocument();
      });
      test("should focus the day in the next month", () => {
        expect(dateButton(nextMonth)).toHaveFocus();
      });
    });
    describe("when Shift + Page Up is pressed", () => {
      beforeEach(() => user.type(activeElement(), "{shift>}{pageup}"));
      test("should display the previous year", () => {
        expect(grid("June 2021")).toBeInTheDocument();
      });
      test("should focus the day in the previous year", () => {
        expect(dateButton(prevYear)).toHaveFocus();
      });
    });
    describe("when Shift + Page Down is pressed", () => {
      beforeEach(() => {
        return user.type(activeElement(), "{shift>}{pagedown}");
      });
      test("should display the next year", () => {
        expect(grid("June 2023")).toBeInTheDocument();
      });
      test("should focus the day in the next yeaer", () => {
        expect(dateButton(nextYear)).toHaveFocus();
      });
    });
    describe("when Home is pressed", () => {
      beforeEach(() => user.type(activeElement(), "{home}"));
      test("should focus the start of the week", () => {
        expect(dateButton(startOfWeekDay)).toHaveFocus();
      });
    });
    describe("when End is pressed", () => {
      beforeEach(() => user.type(activeElement(), "{end}"));
      test("should focus the end of the week", () => {
        expect(dateButton(endOfWeekDay)).toHaveFocus();
      });
    });
  });

  describe("when the last day is focused", () => {
    const day = lastDayOfMonth(today);
    const nextDay = addDays(day, 1);
    const prevDay = addDays(day, -1);

    beforeEach(() => {
      return act(() => dateButton(day).focus());
    });
    describe("when the Arrow Right is pressed", () => {
      beforeEach(() => user.type(activeElement(), "{arrowright}"));
      if (dir === "rtl") {
        test("should focus the previous day", () => {
          expect(dateButton(prevDay)).toHaveFocus();
        });
      } else {
        test("should display the next month", () => {
          expect(grid("July 2022")).toBeInTheDocument();
        });
        test("should focus the next day", () => {
          const nextDay = addDays(day, 1);
          expect(dateButton(nextDay)).toHaveFocus();
        });
      }
    });
    describe("when the Arrow Left is pressed", () => {
      beforeEach(() => user.type(activeElement(), "{arrowleft}"));
      if (dir === "rtl") {
        test("should display the next month", () => {
          expect(grid("July 2022")).toBeInTheDocument();
        });
        test("should focus the next day", () => {
          expect(dateButton(nextDay)).toHaveFocus();
        });
      } else {
        test("should display the same month", () => {
          expect(grid("June 2022")).toBeInTheDocument();
        });
        test("should focus the previous day", () => {
          const prevDay = addDays(day, -1);
          expect(dateButton(prevDay)).toHaveFocus();
        });
      }
    });
    describe("when the Arrow Up is pressed", () => {
      beforeEach(() => user.type(activeElement(), "{arrowup}"));
      test("should display the same month", () => {
        expect(grid("June 2022")).toBeInTheDocument();
      });
      test("should focus the day in the previous week", () => {
        const prevDay = addWeeks(day, -1);
        expect(dateButton(prevDay)).toHaveFocus();
      });
    });
    describe("when the Arrow Down is pressed", () => {
      beforeEach(() => user.type(activeElement(), "{arrowdown}"));
      test("should display the next month", () => {
        expect(grid("July 2022")).toBeInTheDocument();
      });
      test("should focus the day in the next week", () => {
        const nextDay = addWeeks(day, 1);
        expect(dateButton(nextDay)).toHaveFocus();
      });
    });
  });
});

describe("when week is set to start on a Monday", () => {
  const day = setDate(today, 10);
  const startOfWeekDay = startOfWeek(day, { weekStartsOn: 1 });
  const endOfWeekDay = endOfWeek(day, { weekStartsOn: 1 });

  beforeEach(() => {
    render(<Keyboard mode="single" weekStartsOn={1} />);
    act(() => dateButton(day).focus());
  });

  describe("when Home is pressed", () => {
    beforeEach(() => user.type(activeElement(), "{home}"));
    test("should focus the start of the week being Monday", () => {
      expect(dateButton(startOfWeekDay)).toHaveFocus();
    });
  });
  describe("when End is pressed", () => {
    beforeEach(() => user.type(activeElement(), "{end}"));
    test("should focus the end of the week being Sunday", () => {
      expect(dateButton(endOfWeekDay)).toHaveFocus();
    });
  });
});

describe("when using the broadcast calendar", () => {
  test("Home focuses Monday of the current week", async () => {
    render(<Keyboard mode="single" broadcastCalendar />);
    act(() => dateButton(today).focus());
    await user.keyboard("{Home}");
    expect(dateButton(new Date(2022, 5, 6))).toHaveFocus();
  });

  test("End focuses Sunday of the current week", async () => {
    render(<Keyboard mode="single" broadcastCalendar />);
    act(() => dateButton(today).focus());
    await user.keyboard("{End}");
    expect(dateButton(new Date(2022, 5, 12))).toHaveFocus();
  });

  test("End focuses Sunday even when the calendar overrides endOfWeek", async () => {
    render(
      <Keyboard mode="single" broadcastCalendar dateLib={{ endOfWeek }} />,
    );
    act(() => dateButton(today).focus());
    await user.keyboard("{End}");
    expect(dateButton(new Date(2022, 5, 12))).toHaveFocus();
  });

  test("Home keeps focus in the grid when Monday is in the previous month", async () => {
    render(<Keyboard mode="single" broadcastCalendar />);
    act(() => dateButton(new Date(2022, 5, 1)).focus());
    await user.keyboard("{Home}");
    expect(dateButton(new Date(2022, 4, 30))).toHaveFocus();
  });

  test("Home focuses the first visible day when outside days are hidden", async () => {
    render(
      <Keyboard mode="single" broadcastCalendar showOutsideDays={false} />,
    );
    act(() => dateButton(new Date(2022, 5, 3)).focus());

    await user.keyboard("{Home}");
    expect(dateButton(new Date(2022, 5, 1))).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    expect(dateButton(new Date(2022, 5, 2))).toHaveFocus();
  });
});
