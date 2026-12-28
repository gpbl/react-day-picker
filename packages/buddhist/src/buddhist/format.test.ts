import { format as dateFnsFormat } from "date-fns";
import { fr } from "date-fns/locale/fr";
import { ja } from "date-fns/locale/ja";
import { ko } from "date-fns/locale/ko";
import { zhCN } from "date-fns/locale/zh-CN";
import { enUS, getDateLib, th } from "./index";
import { format } from "./lib/format";

describe("buddhist format", () => {
  const date = new Date(2024, 11, 22); // 2024-12-22 -> BE 2567

  test("LLLL y uses BE year", () => {
    const result = format(date, "LLLL y");
    expect(result.endsWith("2567")).toBe(true);
  });

  test("yyyy token is BE year", () => {
    expect(format(date, "yyyy")).toBe("2567");
  });

  test("PPP keeps text and replaces year", () => {
    const result = format(date, "PPP");
    expect(result.includes("2567")).toBe(true);
  });

  test.each([
    ["P", "22/12/2567"],
    ["PP", "22 ธ.ค. 2567"],
    ["PPP", "22 ธันวาคม 2567"],
    ["PPPP", "วันอาทิตย์ที่ 22 ธันวาคม 2567"],
    ["PPPp", "22 ธันวาคม 2567 เวลา 0:00 น."],
    ["d MMM yy", "22 ธ.ค. 67"],
    ["dd/MM/yyyy", "22/12/2567"],
    ["yyyy-MM-dd", "2567-12-22"],
    ["d MMMM", "22 ธันวาคม"],
  ])("writes the BE year in Thai for %s", (formatStr, expected) => {
    expect(format(date, formatStr, { locale: th })).toBe(expected);
  });

  test.each([
    ["Japanese", ja, "2567年12月22日日曜日"],
    ["Chinese", zhCN, "2567年12月22日 星期日"],
    ["Korean", ko, "2567년 12월 22일 일요일"],
  ])("writes the BE year when it comes first, in %s", (_name, locale, expected) => {
    expect(format(date, "PPPP", { locale })).toBe(expected);
  });

  test("leaves quoted text and other numbers as they are", () => {
    expect(format(date, "'year 2024:'yyyy, HHmm")).toBe("year 2024:2567, 0000");
    expect(format(date, "'day'y''")).toBe("day2567'");
  });

  test("keeps the rules a locale has for neighboring tokens", () => {
    expect(format(date, "do MMMM y", { locale: fr })).toBe("22 décembre 2567");
  });

  test("keeps the Gregorian year next to a Gregorian era", () => {
    expect(format(date, "G y")).toBe(dateFnsFormat(date, "G y"));
  });

  test("formats a selected date with getDateLib", () => {
    expect(getDateLib({ locale: enUS }).format(date, "PP")).toBe(
      "Dec 22, 2567",
    );
  });
});
