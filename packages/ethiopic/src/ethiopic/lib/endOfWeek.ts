import {
  type EndOfWeekOptions,
  endOfWeek as endOfWeekFns,
} from "date-fns/endOfWeek";

/**
 * End of week
 *
 * @param {Date} date - The original date
 * @param {EndOfWeekOptions} [options] - The options object
 * @returns {Date} The end of the week
 */
export function endOfWeek(date: Date, options?: EndOfWeekOptions): Date {
  const weekStartsOn =
    options?.weekStartsOn ?? options?.locale?.options?.weekStartsOn ?? 1;
  const endOfWeek = endOfWeekFns(date, { weekStartsOn });
  return endOfWeek;
}
