export const MS_PER_DAY = 24 * 60 * 60 * 1000;
export const GREGORIAN_EPOCH = Date.UTC(1, 0, 1);

/**
 * Hebrew calendar epoch relative to GREGORIAN_EPOCH.
 * Date.UTC(1, 0, 1) resolves to January 1, 1901, which is 693,960 days
 * after January 1, 1 CE. Subtract that offset from the standard Hebrew
 * epoch in Rata Die days (-1,373,428) to get -2,067,388.
 */
export const HEBREW_EPOCH = -2067388;

export const MONTH_SEQUENCE_COMMON = [
  "tishrei",
  "cheshvan",
  "kislev",
  "tevet",
  "shevat",
  "adar",
  "nisan",
  "iyar",
  "sivan",
  "tamuz",
  "av",
  "elul",
] as const;

export const MONTH_SEQUENCE_LEAP = [
  "tishrei",
  "cheshvan",
  "kislev",
  "tevet",
  "shevat",
  "adarI",
  "adar",
  "nisan",
  "iyar",
  "sivan",
  "tamuz",
  "av",
  "elul",
] as const;

export const MONTHS_PER_CYCLE = 235;

export type HebrewMonthCode = (typeof MONTH_SEQUENCE_LEAP)[number];

export type HebrewDate = {
  year: number;
  monthIndex: number;
  day: number;
};

export type YearType = "deficient" | "regular" | "complete";
