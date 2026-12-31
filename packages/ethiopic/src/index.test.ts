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
});
