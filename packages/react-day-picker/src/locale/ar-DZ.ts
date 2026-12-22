import { arDZ as dateFnsArDZ } from "date-fns/locale/ar-DZ";

import type { DateLibOptions, DayPickerLocale } from "../classes/DateLib.js";
import { DateLib } from "../classes/DateLib.js";
import type { Modifiers } from "../types/index.js";

/** Arabic (Algeria) locale extended with DayPicker-specific translations. */
export const arDZ: DayPickerLocale = {
  ...dateFnsArDZ,
  labels: {
    labelDayButton: (
      date: Date,
      modifiers: Modifiers,
      options?: DateLibOptions,
      dateLib?: DateLib,
    ) => {
      const lib = dateLib ?? new DateLib(options);
      let label = lib.format(date, "PPPP");
      if (modifiers.today) label = `اليوم، ${label}`;
      if (modifiers.selected) label = `${label}، محدد`;
      return label;
    },
    labelMonthDropdown: "اختر الشهر",
    labelNext: "اذهب إلى الشهر التالي",
    labelPrevious: "اذهب إلى الشهر السابق",
    labelWeekNumber: (
      weekNumber: number,
      _options?: DateLibOptions,
      dateLib?: DateLib,
    ) => `الأسبوع ${dateLib?.formatNumber(weekNumber) ?? weekNumber}`,
    labelYearDropdown: "اختر السنة",
    labelGrid: (date: Date, options?: DateLibOptions, dateLib?: DateLib) =>
      (dateLib ?? new DateLib(options)).formatMonthYear(date),
    labelGridcell: (
      date: Date,
      modifiers?: Modifiers,
      options?: DateLibOptions,
      dateLib?: DateLib,
    ) => {
      const lib = dateLib ?? new DateLib(options);
      let label = lib.format(date, "PPPP");
      if (modifiers?.today) {
        label = `اليوم، ${label}`;
      }
      return label;
    },
    labelNav: "شريط التنقل",
    labelWeekNumberHeader: "رقم الأسبوع",
    labelWeekday: (date: Date, options?: DateLibOptions, dateLib?: DateLib) =>
      (dateLib ?? new DateLib(options)).format(date, "cccc"),
  },
};
