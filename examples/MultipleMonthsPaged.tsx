import { DayPicker } from "@daypicker/react";
import { addMonths } from "date-fns";
import React from "react";

export function MultipleMonthsPaged() {
  return (
    <DayPicker
      numberOfMonths={2}
      pagedNavigation
      endMonth={addMonths(new Date(), 4)}
    />
  );
}
