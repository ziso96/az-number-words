import { describe, expect, it } from "vitest";
import { capitalizeFirst, moneyToWords, toWords } from "../src/index";

describe("toWords", () => {
  it.each([
    [0, "sıfır"],
    [11, "on bir"],
    [42, "qırx iki"],
    [100, "yüz"],
    [101, "yüz bir"],
    [999, "doqquz yüz doxsan doqquz"],
    [1000, "min"],
    [1100, "min yüz"],
    [1250, "min iki yüz əlli"],
    [2000, "iki min"],
    [101000, "yüz bir min"],
    [1000000, "bir milyon"],
    [2500000, "iki milyon beş yüz min"],
    [1000000000, "bir milyard"],
    [-5, "mənfi beş"],
  ])("%i -> %s", (n, expected) => {
    expect(toWords(n)).toBe(expected);
  });

  it("supports bigint", () => {
    expect(toWords(9223372036854775807n)).toBe(
      "doqquz kvintilyon iki yüz iyirmi üç kvadrilyon üç yüz yetmiş iki trilyon otuz altı milyard səkkiz yüz əlli dörd milyon yeddi yüz yetmiş beş min səkkiz yüz yeddi",
    );
  });

  it("rejects unsafe numbers and fractions", () => {
    expect(() => toWords(2 ** 60)).toThrow(RangeError);
    expect(() => toWords(1.5)).toThrow(RangeError);
  });
});

describe("moneyToWords", () => {
  it.each([
    ["12.50", "on iki manat əlli qəpik"],
    ["12,50", "on iki manat əlli qəpik"],
    ["1 250,05", "min iki yüz əlli manat beş qəpik"],
    ["1,250.05", "min iki yüz əlli manat beş qəpik"],
    ["0.995", "bir manat"],
    ["-3.10", "mənfi üç manat on qəpik"],
    ["-0.00", "sıfır manat"],
  ])("%s -> %s", (amount, expected) => {
    expect(moneyToWords(amount)).toBe(expected);
  });

  it("handles floats safely", () => {
    expect(moneyToWords(0.1 + 0.2)).toBe("sıfır manat otuz qəpik");
  });

  it("supports custom units", () => {
    expect(moneyToWords("10", { major: "dollar", minor: "sent", showZeroMinor: true })).toBe("on dollar sıfır sent");
  });

  it("capitalizes by Azerbaijani rules", () => {
    expect(moneyToWords("2", { capitalize: true })).toBe("İki manat");
    expect(moneyToWords("20.05", { capitalize: true })).toBe("İyirmi manat beş qəpik");
    expect(moneyToWords("-3", { capitalize: true })).toBe("Mənfi üç manat");
    expect(moneyToWords("2")).toBe("iki manat");
    expect(capitalizeFirst("ıldırım")).toBe("Ildırım");
    expect(capitalizeFirst("")).toBe("");
  });

  it("rejects invalid input", () => {
    expect(() => moneyToWords("12abc")).toThrow(TypeError);
  });
});
