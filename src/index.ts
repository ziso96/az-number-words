/**
 * Convert numbers and money amounts to words in Azerbaijani, English and Russian.
 *
 *   toWords(1250)                                          // "min iki yüz əlli"
 *   toWords(1250, { lang: "ru" })                          // "одна тысяча двести пятьдесят"
 *   moneyToWords("12.50")                                  // "on iki manat əlli qəpik"
 *   moneyToWords("12.50", { lang: "en", currency: "USD" }) // "twelve dollars and fifty cents"
 */

import { LANGUAGES, type Gender, type Lang, type Unit } from "./languages.js";

export type { Currency, Gender, Lang, Unit } from "./languages.js";
import type { Currency } from "./languages.js";

const MAX = 10n ** 21n - 1n;

export const ZERO = "sıfır";
export const MINUS = "mənfi";

export interface NumberOptions {
  /** "az" (default), "en" or "ru". */
  lang?: Lang;
  /** Russian only: "один", "одна" or "одно". Default "m". */
  gender?: Gender;
}

export interface MoneyOptions {
  /** "az" (default), "en" or "ru". */
  lang?: Lang;
  /** Unit names for a known currency. Default "AZN". */
  currency?: Currency;
  /** Your own major unit: one word, or all its forms. Replaces the one from `currency`. */
  major?: string | Unit;
  /** Your own minor unit: one word, or all its forms. Replaces the one from `currency`. */
  minor?: string | Unit;
  /** Write the minor unit even when it is zero. Default false. */
  showZeroMinor?: boolean;
  /** Start with a capital letter, as invoices and contracts do. Default false. */
  capitalize?: boolean;
}

const has = (object: object, key: string) => Object.prototype.hasOwnProperty.call(object, key);

function language(lang: Lang) {
  if (!has(LANGUAGES, lang)) throw new RangeError(`Unknown language: ${lang}`);
  return LANGUAGES[lang];
}

/** Makes the first letter a capital by Azerbaijani rules: "iki" -> "İki", not "Iki". */
export function capitalizeFirst(text: string, lang: Lang = "az"): string {
  const [first = "", ...rest] = text;
  return (lang === "az" && first === "i" ? "İ" : first === "ı" ? "I" : first.toUpperCase()) + rest.join("");
}

/** Converts an integer (number or bigint, |n| < 10^21) to words. */
export function toWords(value: number | bigint, options: NumberOptions = {}): string {
  const { lang = "az", gender = "m" } = options;
  const words = language(lang);
  if (typeof value === "number" && !Number.isSafeInteger(value)) {
    throw new RangeError("Pass a safe integer, or a bigint for larger values.");
  }
  let n = BigInt(value);
  if (n === 0n) return words.zero;
  if (n < 0n) return `${words.minus} ${toWords(-n, options)}`;
  if (n > MAX) throw new RangeError("Value is too large.");

  const parts: string[] = [];
  for (let power = 6; power > 0; power--) {
    const unit = 1000n ** BigInt(power);
    const chunk = Number(n / unit);
    if (chunk > 0) {
      parts.push(words.scale(chunk, power));
      n %= unit;
    }
  }
  if (n > 0n) parts.push(words.belowThousand(Number(n), gender));
  return parts.join(" ");
}

function parseAmount(amount: string | number | bigint): { negative: boolean; whole: bigint; cents: number } {
  if (typeof amount === "bigint") return { negative: amount < 0n, whole: amount < 0n ? -amount : amount, cents: 0 };
  if (typeof amount === "number") {
    if (!Number.isFinite(amount)) throw new RangeError("Amount must be a finite number.");
    amount = amount.toFixed(2);
  }

  // Accept "1 250,50", "1,250.50", "1250.5", "-12".
  let clean = amount.trim().replace(/[\s\u00a0]/g, "");
  clean = /^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(clean) ? clean.replace(/,/g, "") : clean.replace(",", ".");
  const m = /^(-?)(\d+)(?:\.(\d+))?$/.exec(clean);
  if (!m) throw new TypeError(`Invalid amount: ${amount}`);

  const fraction = m[3] ?? "";
  let cents = Number(fraction.slice(0, 2).padEnd(2, "0"));
  if (fraction.length > 2 && Number(fraction[2]) >= 5) cents++; // round half up
  let whole = BigInt(m[2]);
  if (cents === 100) {
    whole++;
    cents = 0;
  }
  return { negative: m[1] === "-" && (whole > 0n || cents > 0), whole, cents };
}

/** Converts a money amount to words, e.g. "1 250,05" -> "min iki yüz əlli manat beş qəpik". */
export function moneyToWords(amount: string | number | bigint, options: MoneyOptions = {}): string {
  const { lang = "az", currency = "AZN", showZeroMinor = false, capitalize = false } = options;
  const words = language(lang);
  if (!has(words.currencies, currency)) throw new RangeError(`Unknown currency: ${currency}`);
  const toUnit = (custom: string | Unit | undefined, known: Unit): Unit =>
    custom === undefined ? known : typeof custom === "string" ? { forms: [custom] } : custom;
  const major = toUnit(options.major, words.currencies[currency][0]);
  const minor = toUnit(options.minor, words.currencies[currency][1]);

  const { negative, whole, cents } = parseAmount(amount);
  const part = (n: bigint, unit: Unit) =>
    `${toWords(n, { lang, gender: unit.gender })} ${unit.forms[Math.min(words.form(n), unit.forms.length - 1)]}`;
  let text = part(whole, major);
  if (cents > 0 || showZeroMinor) text += words.and + part(BigInt(cents), minor);
  if (negative) text = `${words.minus} ${text}`;
  return capitalize ? capitalizeFirst(text, lang) : text;
}
