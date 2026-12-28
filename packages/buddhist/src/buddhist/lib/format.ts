import { format as dfFormat, longFormatters } from "date-fns/format";
import { enUS } from "date-fns/locale/en-US";
import type { DateLibOptions } from "../../classes/DateLib.js";

const BUDDHIST_ERA_OFFSET = 543;

// The same splits as `format` in date-fns: first the localized formats (such as
// `PPP`), then the single tokens. Quoted text stays in one piece.
const LONG_TOKENS = /P+p+|P+|p+|''|'(''|[^'])+('|$)|./g;
const TOKENS = /[yYQqMLwIdDecihHKkms]o|(\w)\1*|''|'(''|[^'])+('|$)|./g;

/** Format override adding +543 to year tokens for Buddhist Era (BE). */
export function format(
  date: Date,
  formatStr: string,
  options?: DateLibOptions,
): string {
  const { formatLong } = options?.locale ?? enUS;
  const tokens =
    (formatStr.match(LONG_TOKENS) ?? [])
      .map((token) =>
        /^[Pp]/.test(token)
          ? longFormatters[token[0]](token, formatLong)
          : token,
      )
      .join("")
      .match(TOKENS) ?? [];

  // date-fns only knows the names of the Gregorian eras.
  if (tokens.some((token) => token.startsWith("G"))) {
    return dfFormat(date, formatStr, options);
  }

  const buddhistYear = new Date(0);
  buddhistYear.setFullYear(date.getFullYear() + BUDDHIST_ERA_OFFSET, 0, 1);

  // Keep the tokens between two years together, since a locale can change how
  // a token is written based on its neighbors.
  let result = "";
  let pending = "";
  const flush = () => {
    if (pending) result += dfFormat(date, pending, options);
    pending = "";
  };
  for (const token of tokens) {
    if (/^[yu]/.test(token)) {
      flush();
      result += dfFormat(buddhistYear, token, options);
    } else {
      pending += token;
    }
  }
  flush();
  return result;
}
