import { DateLib } from "../classes/DateLib.js";

const latinDateLibs = new WeakMap<DateLib, DateLib>();

function createLatinDateLib({ options, overrides }: DateLib): DateLib {
  return new DateLib(
    { ...options, numerals: "latn" },
    // The overrides can be another `DateLib`, whose `format` uses its own
    // numerals: the Persian and Buddhist calendars do this.
    overrides?.options
      ? {
          ...overrides,
          format: createLatinDateLib(overrides as DateLib).format,
        }
      : overrides,
  );
}

/**
 * Returns a date library that formats like the given one, but always with Latin
 * digits. Use it for strings that are not displayed, such as keys and data
 * attributes.
 *
 * @param dateLib The date library to read the options and overrides from.
 * @returns The date library using Latin digits.
 */
export function getLatinDateLib(dateLib: DateLib): DateLib {
  let latinDateLib = latinDateLibs.get(dateLib);
  if (!latinDateLib) {
    latinDateLib = createLatinDateLib(dateLib);
    latinDateLibs.set(dateLib, latinDateLib);
  }
  return latinDateLib;
}
