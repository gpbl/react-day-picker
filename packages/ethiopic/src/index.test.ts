import { ja } from "date-fns/locale/ja";
import { amET, getDateLib } from "./index";

describe("@daypicker/ethiopic", () => {
  test("exports the amET locale from the package entry point", () => {
    expect(amET.code).toBe("am-ET");
    expect(amET.localize.month(0, { width: "wide" })).toBe("ጃንዋሪ");
  });

  test("pads the hour for HH:mm in locales with unpadded numeric hours", () => {
    const lib = getDateLib({ locale: ja });
    const date = new Date(2024, 2, 15, 7, 5);
    expect(lib.format(date, "HH:mm")).toBe("07:05");
    expect(lib.format(date, "H:mm")).toBe("7:05");
  });

  test("formats 24-hour times across midnight in the selected zone", () => {
    const date = new Date("2024-03-14T21:05:00Z");
    const utc = getDateLib({ locale: ja, timeZone: "UTC" });
    const addis = getDateLib({ locale: ja, timeZone: "Africa/Addis_Ababa" });

    expect(utc.format(date, "HH:mm")).toBe("21:05");
    expect(utc.format(date, "H:mm")).toBe("21:05");
    expect(addis.format(date, "HH:mm")).toBe("00:05");
    expect(addis.format(date, "H:mm")).toBe("0:05");
  });

  test("accepts DayPicker UTC offsets for 24-hour times", () => {
    const date = new Date("2024-03-14T21:05:00Z");
    const east = getDateLib({ timeZone: "UTC+2" });
    const west = getDateLib({ timeZone: "UTC-5" });

    expect(east.format(date, "HH:mm")).toBe("23:05");
    expect(west.format(date, "H:mm")).toBe("16:05");
  });
});
