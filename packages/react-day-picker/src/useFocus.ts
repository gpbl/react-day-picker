import { useEffect, useRef, useState } from "react";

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

  // The last displayed day focused by the user, until it is blurred.
  const userFocusedRef = useRef<CalendarDay | undefined>(undefined);
  // The day focused in place of a day that is no longer displayed.
  const replacementRef = useRef<CalendarDay | undefined>(undefined);

  useEffect(() => {
    if (!focusedDay) {
      userFocusedRef.current = undefined;
      replacementRef.current = undefined;
      return;
    }
    if (!focusTarget) return;

    const isDisplayed = (target: CalendarDay) =>
      calendar.days.some((day) => day.isEqualTo(target));

    // `blur` isn't called when the focused day is removed from the DOM.
    if (userFocusedRef.current && !isDisplayed(userFocusedRef.current)) {
      setLastFocused(userFocusedRef.current);
    }

    if (!isDisplayed(focusedDay)) {
      replacementRef.current = focusTarget;
      setFocused(focusTarget);
    } else if (!replacementRef.current?.isEqualTo(focusedDay)) {
      replacementRef.current = undefined;
      userFocusedRef.current = focusedDay;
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

  const isFocusTarget = (day: CalendarDay) => {
    return Boolean(focusTarget?.isEqualTo(day));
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
