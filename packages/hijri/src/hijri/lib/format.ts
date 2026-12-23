import type { FormatOptions as DateFnsFormatOptions } from "date-fns/format";
import type { DateLibOptions } from "../../classes/DateLib.js";
import { toHijriDate } from "../utils/conversion.js";
import { clampGregorianDate, getGregorianDateParts } from "../utils/range.js";
import { toUTCFields } from "../utils/toUTCFields.js";
import {
  getFallbackMonthName,
  getFallbackWeekdayName,
  type IntlNameWidth,
} from "./fallbackLocaleData.js";

const DEFAULT_LOCALE_CODE = "ar-SA";
const BASE_NUMBERING_SYSTEM = "latn";
const UMM_AL_QURA_CALENDAR = "islamic-umalqura";

const getLocaleCode = (options?: DateLibOptions): string => {
  return options?.locale?.code ?? DEFAULT_LOCALE_CODE;
};

const formatWithUmmAlQura = (
  date: Date,
  localeCode: string,
  options: Intl.DateTimeFormatOptions,
): string | undefined => {
  try {
    const formatter = new Intl.DateTimeFormat(localeCode, {
      ...options,
      calendar: UMM_AL_QURA_CALENDAR,
      numberingSystem: BASE_NUMBERING_SYSTEM,
      timeZone: "UTC",
    });
    if (formatter.resolvedOptions().calendar !== UMM_AL_QURA_CALENDAR) {
      return undefined;
    }
    const utcDate = toUTCFields(date);
    if (
      (!options.month && !options.dateStyle) ||
      clampGregorianDate(date) !== date
    ) {
      return formatter.format(utcDate);
    }

    // ICU and the converter can place a month boundary on different days.
    // A single-digit day inside the grid's month gives its localized name
    // and shows whether this locale pads the day number.
    const { day } = toHijriDate(date);
    const monthSample = new Date(utcDate);
    monthSample.setUTCDate(utcDate.getUTCDate() - day + 5);
    if (options.month) return formatter.format(monthSample);

    return formatter
      .formatToParts(monthSample)
      .map(({ type, value }) => {
        if (type === "weekday") {
          return (
            formatter
              .formatToParts(utcDate)
              .find((part) => part.type === "weekday")?.value ?? value
          );
        }
        if (type === "day")
          return value.startsWith("0")
            ? formatPaddedNumber(day)
            : formatNumber(day);
        return value;
      })
      .join("");
  } catch {
    return undefined;
  }
};

const formatNumber = (value: number): string => {
  return value.toString();
};

const formatPaddedNumber = (value: number): string => {
  return formatNumber(value).padStart(2, "0");
};

const formatMonthName = (
  date: Date,
  localeCode: string,
  width: IntlNameWidth,
): string => {
  const formatted = formatWithUmmAlQura(date, localeCode, {
    month: width,
  });
  return formatted ?? getFallbackMonthName(date, localeCode, width);
};

const formatWeekdayName = (
  date: Date,
  localeCode: string,
  width: IntlNameWidth,
): string => {
  const formatted = formatWithUmmAlQura(date, localeCode, {
    weekday: width,
  });
  return formatted ?? getFallbackWeekdayName(date, localeCode, width);
};

const formatDateStyle = (
  date: Date,
  localeCode: string,
  style: "long" | "full" | "medium" | "short",
): string => {
  const formatted = formatWithUmmAlQura(date, localeCode, {
    dateStyle: style,
  });
  if (formatted) {
    return formatted;
  }
  const hijri = toHijriDate(date);
  const monthName = getFallbackMonthName(date, localeCode, "long");
  switch (style) {
    case "full":
      return `${getFallbackWeekdayName(date, localeCode, "long")}, ${monthName} ${hijri.day}, ${hijri.year}`;
    case "long":
      return `${monthName} ${hijri.day}, ${hijri.year}`;
    case "medium":
      return `${formatPaddedNumber(hijri.day)} ${monthName} ${hijri.year}`;
    case "short":
      return `${hijri.monthIndex + 1}/${hijri.day}/${hijri.year}`;
  }
};

const buildTimeFormat = (
  date: Date,
  localeCode: string,
  formatStr: string,
): string => {
  const hour12 = formatStr.includes("a");
  const formatted = formatWithUmmAlQura(date, localeCode, {
    hour: "numeric",
    minute: "numeric",
    hour12,
  });
  if (formatted) {
    return formatted;
  }
  try {
    return new Intl.DateTimeFormat(localeCode, {
      hour: "numeric",
      minute: "numeric",
      hour12,
      numberingSystem: BASE_NUMBERING_SYSTEM,
      timeZone: "UTC",
    }).format(toUTCFields(date));
  } catch {
    const minutes = formatPaddedNumber(date.getMinutes());
    if (hour12) {
      const hour = date.getHours() % 12 || 12;
      const period = date.getHours() >= 12 ? "PM" : "AM";
      return `${hour}:${minutes} ${period}`;
    }
    return `${formatNumber(date.getHours())}:${minutes}`;
  }
};

/** Hijri calendar formatting override. */
export function format(
  date: Date,
  formatStr: string,
  options?: DateFnsFormatOptions,
): string {
  const extendedOptions = options as DateLibOptions | undefined;
  const localeCode = getLocaleCode(extendedOptions);
  const hijri = toHijriDate(date);
  const gregorian = getGregorianDateParts(date);
  const isOutOfRange = clampGregorianDate(date) !== date;
  const numericDate = isOutOfRange
    ? {
        year: gregorian.year,
        monthIndex: gregorian.month - 1,
        day: gregorian.day,
      }
    : hijri;

  switch (formatStr) {
    case "LLLL y":
    case "LLLL yyyy":
      return `${formatMonthName(date, localeCode, "long")} ${formatNumber(numericDate.year)}`;
    case "LLLL":
      return formatMonthName(date, localeCode, "long");
    case "LLL":
      return formatMonthName(date, localeCode, "short");
    case "PPP":
      return formatDateStyle(date, localeCode, "long");
    case "PPPP":
      return formatDateStyle(date, localeCode, "full");
    case "PP":
      return formatDateStyle(date, localeCode, "medium");
    case "P":
      return formatDateStyle(date, localeCode, "short");
    case "cccc":
      return formatWeekdayName(date, localeCode, "long");
    case "ccc":
      return formatWeekdayName(date, localeCode, "short");
    case "ccccc":
    case "cccccc":
      return formatWeekdayName(date, localeCode, "narrow");
    case "yyyy":
    case "y":
      return formatNumber(numericDate.year);
    case "yyyy-MM":
      return `${formatNumber(numericDate.year)}-${formatPaddedNumber(numericDate.monthIndex + 1)}`;
    case "yyyy-MM-dd":
      return `${formatNumber(numericDate.year)}-${formatPaddedNumber(numericDate.monthIndex + 1)}-${formatPaddedNumber(numericDate.day)}`;
    case "MM":
      return formatPaddedNumber(numericDate.monthIndex + 1);
    case "M":
      return formatNumber(numericDate.monthIndex + 1);
    case "dd":
      return formatPaddedNumber(numericDate.day);
    case "d":
      return formatNumber(numericDate.day);
    default:
      if (/[Hh]/.test(formatStr) && /m/.test(formatStr)) {
        return buildTimeFormat(date, localeCode, formatStr);
      }
      return formatDateStyle(date, localeCode, "medium");
  }
}
