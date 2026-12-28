import { describe, expect, it } from "vitest";
import { capitalizeFirst, moneyToWords, toWords, type Lang } from "../src/index";

describe("English", () => {
  it.each([
    [0, "zero"],
    [13, "thirteen"],
    [21, "twenty-one"],
    [100, "one hundred"],
    [115, "one hundred fifteen"],
    [1000, "one thousand"],
    [1250, "one thousand two hundred fifty"],
    [1000019, "one million nineteen"],
    [-5, "minus five"],
  ])("%i -> %s", (n, expected) => expect(toWords(n, { lang: "en" })).toBe(expected));

  it.each([
    ["12.50", "USD", "twelve dollars and fifty cents"],
    ["1.01", "USD", "one dollar and one cent"],
    ["1.01", "GBP", "one pound and one penny"],
    ["2", "EUR", "two euros"],
    ["1 250,05", "AZN", "one thousand two hundred fifty manat and five qapik"],
  ] as const)("%s %s -> %s", (amount, currency, expected) =>
    expect(moneyToWords(amount, { lang: "en", currency })).toBe(expected));
});

describe("Russian", () => {
  it.each([
    [0, "ноль"],
    [1, "один"],
    [21, "двадцать один"],
    [40, "сорок"],
    [1000, "одна тысяча"],
    [2000, "две тысячи"],
    [5000, "пять тысяч"],
    [11000, "одиннадцать тысяч"],
    [21000, "двадцать одна тысяча"],
    [112000, "сто двенадцать тысяч"],
    [2000000, "два миллиона"],
    [1250, "одна тысяча двести пятьдесят"],
    [-5, "минус пять"],
  ])("%i -> %s", (n, expected) => expect(toWords(n, { lang: "ru" })).toBe(expected));

  it("follows the gender", () => {
    expect(toWords(1, { lang: "ru", gender: "f" })).toBe("одна");
    expect(toWords(22, { lang: "ru", gender: "f" })).toBe("двадцать две");
    expect(toWords(1, { lang: "ru", gender: "n" })).toBe("одно");
  });

  it.each([
    ["1.01", "RUB", "один рубль одна копейка"],
    ["2.02", "RUB", "два рубля две копейки"],
    ["5.05", "RUB", "пять рублей пять копеек"],
    ["11.12", "RUB", "одиннадцать рублей двенадцать копеек"],
    ["1121.21", "RUB", "одна тысяча сто двадцать один рубль двадцать одна копейка"],
    ["1000", "RUB", "одна тысяча рублей"],
    ["2", "TRY", "две турецкие лиры"],
    ["12.50", "AZN", "двенадцать манатов пятьдесят гяпиков"],
    ["3", "EUR", "три евро"],
  ] as const)("%s %s -> %s", (amount, currency, expected) =>
    expect(moneyToWords(amount, { lang: "ru", currency })).toBe(expected));

  it("accepts custom units with forms and gender", () => {
    const major = { forms: ["крона", "кроны", "крон"], gender: "f" } as const;
    expect(moneyToWords("2", { lang: "ru", major })).toBe("две кроны");
  });
});

it("knows the currencies in Azerbaijani", () => {
  expect(moneyToWords("2.10", { currency: "TRY", capitalize: true })).toBe("İki türk lirəsi on quruş");
});

it("capitalizes in every language", () => {
  expect(moneyToWords("8", { lang: "ru", capitalize: true })).toBe("Восемь манатов");
  expect(moneyToWords("8", { lang: "en", capitalize: true })).toBe("Eight manat");
  expect(capitalizeFirst("invoice", "en")).toBe("Invoice");
});

it("rejects an unknown language or currency", () => {
  expect(() => toWords(1, { lang: "xx" as Lang })).toThrow(RangeError);
  expect(() => toWords(1, { lang: "toString" as Lang })).toThrow(RangeError);
  expect(() => moneyToWords("1", { currency: "XXX" as "USD" })).toThrow(RangeError);
});

it("gives every number up to 100 000 its own words", () => {
  for (const lang of ["az", "en", "ru"] as const) {
    const seen = new Set<string>();
    for (let n = 0; n <= 100_000; n++) seen.add(toWords(n, { lang }));
    expect(seen.size).toBe(100_001);
    expect([...seen].some((text) => /undefined|\s{2}|^\s|\s$/.test(text))).toBe(false);
  }
});
