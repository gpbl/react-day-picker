import { useEffect, useState } from "react";

import { CalendarDay, type DateLib } from "./classes/index.js";
import { calculateFocusTarget } from "./helpers/calculateFocusTarget.js";
import { getNextFocus } from "./helpers/getNextFocus.js";
import type {
  DayPickerProps,
  Modifiers,
  MoveFocusBy,
  MoveFocusDir,
} from "./types/index.js";
import type { Calendar } from "./useCalendar.js";

export type UseFocus = {
  /** The date that is currently focused. */
  focused: CalendarDay | undefined;

  /** Check if the given day is the focus target when entering the calendar. */
  isFocusTarget: (day: CalendarDay) => boolean;

  /** Focus the given day. */
  setFocused: (day: CalendarDay | undefined) => void;

  /** Blur the focused day. */
  blur: () => void;

  /** Move the current focus to the next day according to the given direction. */
  moveFocus: (moveBy: MoveFocusBy, moveDir: MoveFocusDir) => void;
};

/**
 * Manages focus behavior for the DayPicker component, including setting,
 * moving, and blurring focus on calendar days.
 *
 * @template T - The type of DayPicker props.
 * @param props - The DayPicker props.
 * @param calendar - The calendar object containing the displayed days and
 *   months.
 * @param getModifiers - A function to retrieve modifiers for a given day.
 * @param isSelected - A function to check if a date is selected.
 * @param dateLib - The date utility library instance.
 * @returns An object containing focus-related methods and the currently focused
 *   day.
 */
export function useFocus<T extends DayPickerProps>(
  props: T,
  calendar: Calendar,
  getModifiers: (day: CalendarDay) => Modifiers,
  isSelected: (date: Date) => boolean,
  dateLib: DateLib,
): UseFocus {
  const { autoFocus } = props;
  const [lastFocused, setLastFocused] = useState<CalendarDay | undefined>();

  const focusTarget = calculateFocusTarget(
    calendar.days,
    getModifiers,
    isSelected || (() => false),
    lastFocused,
  );
  const [focusedDay, setFocused] = useState<CalendarDay | undefined>(
    autoFocus ? focusTarget : undefined,
  );

  useEffect(() => {
    if (!focusedDay || !focusTarget) return;

    const isFocusedDayDisplayed = calendar.days.some((day) =>
      day.isEqualTo(focusedDay),
    );
    if (!isFocusedDayDisplayed) {
      setFocused(focusTarget);
    }
  }, [calendar.days, focusedDay, focusTarget]);

  const blur = () => {
    setLastFocused(focusedDay);
    setFocused(undefined);
  };

  const moveFocus = (moveBy: MoveFocusBy, moveDir: MoveFocusDir) => {
    if (!focusedDay) return;
    let nextFocus = getNextFocus(
      moveBy,
      moveDir,
      focusedDay,
      calendar.navStart,
      calendar.navEnd,
      props,
      dateLib,
    );
    if (!nextFocus) return;

    if (
      props.broadcastCalendar &&
      props.showOutsideDays !== false &&
      (moveBy === "day" || moveBy === "week")
    ) {
      const { date } = nextFocus;
      // Fixed weeks can render the same date in two broadcast grids.
      const matches = calendar.days.filter((day) =>
        dateLib.isSameDay(day.date, date),
      );
      const renderedDay =
        matches.find((day) =>
          dateLib.isSameMonth(day.displayMonth, focusedDay.displayMonth),
        ) ?? matches[0];
      if (renderedDay) {
        setFocused(renderedDay);
        return;
      }

      // The last days of a month can belong to the next broadcast grid.
      const month = dateLib.startOfMonth(date);
      if (dateLib.isAfter(date, dateLib.endOfBroadcastWeek(month))) {
        nextFocus = new CalendarDay(date, dateLib.addMonths(month, 1), dateLib);
      }
    }

    if (props.disableNavigation) {
      const isNextInCalendar = calendar.days.some((day) =>
        day.isEqualTo(nextFocus),
      );
      if (!isNextInCalendar) {
        return;
      }
    }

    calendar.goToDay(nextFocus);
    setFocused(nextFocus);
  };

  // Keep the actual focused day in the tab sequence, even if clicking it
  // did not change the selection. Fall back if it is no longer rendered.
  const displayedFocusedDay = focusedDay
    ? calendar.days.find(
        (day) => focusedDay.isEqualTo(day) && !getModifiers(day).hidden,
      )
    : undefined;
  const tabTarget = displayedFocusedDay ?? focusTarget;

  const isFocusTarget = (day: CalendarDay) => {
    return Boolean(tabTarget?.isEqualTo(day));
  };

  const useFocus: UseFocus = {
    isFocusTarget,
    setFocused,
    focused: focusedDay,
    blur,
    moveFocus,
  };

  return useFocus;
}
