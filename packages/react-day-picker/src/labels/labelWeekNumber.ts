import type { DateLib, DateLibOptions } from "../classes/DateLib.js";

/**
 * Generates the ARIA label for the week number cell (the first cell in a row).
 *
 * The week number is written with the calendar's numeral system, so the label
 * matches the number shown in the cell.
 *
 * @defaultValue `Week ${weekNumber}`
 * @param weekNumber - The number of the week.
 * @param _options - Optional configuration for the date formatting library.
 * @param dateLib - An optional instance of the date formatting library, used
 *   to format the week number with the selected numerals.
 * @returns The ARIA label for the week number cell.
 * @group Labels
 * @see https://daypicker.dev/docs/translation#aria-labels
 */
export function labelWeekNumber(
  weekNumber: number,
  _options?: DateLibOptions,
  dateLib?: DateLib,
): string {
  return `Week ${dateLib?.formatNumber(weekNumber) ?? weekNumber}`;
}
