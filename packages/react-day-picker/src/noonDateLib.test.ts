import { TZDate } from "@date-fns/tz";
import { DateLib } from "./classes/DateLib.js";
import { createNoonOverrides } from "./noonDateLib.js";

test("adding a month preserves the day when the zone skips December 31", () => {
  const timeZone = "Pacific/Kiritimati";
  const lib = new DateLib({ timeZone }, createNoonOverrides(timeZone));
  const from = new TZDate(1994, 10, 15, timeZone);
  expect(lib.addMonths(from, 1)).toEqual(
    new TZDate(1994, 11, 15, 12, timeZone),
  );
});
