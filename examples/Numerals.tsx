import { DayPicker, type DayPickerProps } from "@daypicker/react";
import { hi } from "@daypicker/react/locale/hi";
import React from "react";

export function Numerals(props: Partial<DayPickerProps> = {}) {
  return <DayPicker numerals="deva" locale={hi} {...(props as object)} />;
}
