import { DayPicker as Ethiopic } from "@daypicker/ethiopic";
import { DayPicker as Hebrew } from "@daypicker/hebrew";
import { DayPicker as Hijri } from "@daypicker/hijri";
import { TZDate } from "@daypicker/react";
import React, { useState } from "react";

const calendars = { Hijri, Hebrew, Ethiopic };

export function TestCase3065({
  calendar = "Hijri",
  timeZone = "Asia/Riyadh",
}: {
  calendar?: keyof typeof calendars;
  timeZone?: string;
}) {
  const [selected, setSelected] = useState<Date>();
  const Calendar = calendars[calendar];
  const today = new TZDate(2026, 11, 23, 10, 0, timeZone);
  return (
    <Calendar
      mode="single"
      timeZone={timeZone}
      today={today}
      defaultMonth={today}
      selected={selected}
      onSelect={setSelected}
      footer={selected && new Date(selected.getTime()).toISOString()}
    />
  );
}
