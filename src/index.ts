/**
 * Convert numbers and money amounts to Azerbaijani words.
 *
 *   toWords(1250)        // "min iki yüz əlli"
 *   moneyToWords("12.50") // "on iki manat əlli qəpik"
 */

const ONES = ["", "bir", "iki", "üç", "dörd", "beş", "altı", "yeddi", "səkkiz", "doqquz"];
const TENS = ["", "on", "iyirmi", "otuz", "qırx", "əlli", "altmış", "yetmiş", "səksən", "doxsan"];
const SCALES: ReadonlyArray<[bigint, string]> = [
  [10n ** 18n, "kvintilyon"],
  [10n ** 15n, "kvadrilyon"],
  [10n ** 12n, "trilyon"],
  [10n ** 9n, "milyard"],
  [10n ** 6n, "milyon"],
  [1000n, "min"],
];
const MAX = 10n ** 21n - 1n;

export const ZERO = "sıfır";
export const MINUS = "mənfi";

export interface MoneyOptions {
  /** Major unit, default "manat". */
  major?: string;
  /** Minor unit, default "qəpik". */
  minor?: string;
  /** Say "sıfır qəpik" when there are no cents. Default false. */
  showZeroMinor?: boolean;
  /** Start with a capital letter, as invoices and contracts do. Default false. */
  capitalize?: boolean;
}

/** Makes the first letter a capital by Azerbaijani rules: "iki" -> "İki", not "Iki". */
export function capitalizeFirst(text: string): string {
  const [first = "", ...rest] = text;
  return (first === "i" ? "İ" : first === "ı" ? "I" : first.toUpperCase()) + rest.join("");
}

function belowThousand(n: number): string {
  const words: string[] = [];
  const hundreds = Math.floor(n / 100);
  if (hundreds > 0) words.push(hundreds === 1 ? "yüz" : `${ONES[hundreds]} yüz`);
  const rest = n % 100;
  if (rest >= 10) words.push(TENS[Math.floor(rest / 10)]);
  if (rest % 10 > 0) words.push(ONES[rest % 10]);
  return words.join(" ");
}

/** Converts an integer (number or bigint, |n| < 10^21) to Azerbaijani words. */
export function toWords(value: number | bigint): string {
  if (typeof value === "number" && !Number.isSafeInteger(value)) {
    throw new RangeError("Pass a safe integer, or a bigint for larger values.");
  }
  let n = BigInt(value);
  if (n === 0n) return ZERO;
  if (n < 0n) return `${MINUS} ${toWords(-n)}`;
  if (n > MAX) throw new RangeError("Value is too large.");

  const words: string[] = [];
  for (const [unit, scale] of SCALES) {
    const chunk = n / unit;
    if (chunk > 0n) {
      // Azerbaijani says "min", not "bir min"; larger scales keep "bir".
      words.push(unit === 1000n && chunk === 1n ? scale : `${belowThousand(Number(chunk))} ${scale}`);
      n %= unit;
    }
  }
  if (n > 0n) words.push(belowThousand(Number(n)));
  return words.join(" ");
}

function parseAmount(amount: string | number | bigint): { negative: boolean; whole: bigint; cents: number } {
  if (typeof amount === "bigint") return { negative: amount < 0n, whole: amount < 0n ? -amount : amount, cents: 0 };
  if (typeof amount === "number") {
    if (!Number.isFinite(amount)) throw new RangeError("Amount must be a finite number.");
    amount = amount.toFixed(2);
  }

  // Accept "1 250,50", "1,250.50", "1250.5", "-12".
  let clean = amount.trim().replace(/[\s ]/g, "");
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
  const { major = "manat", minor = "qəpik", showZeroMinor = false, capitalize = false } = options;
  const { negative, whole, cents } = parseAmount(amount);
  let text = `${toWords(whole)} ${major}`;
  if (cents > 0 || showZeroMinor) text += ` ${toWords(cents)} ${minor}`;
  if (negative) text = `${MINUS} ${text}`;
  return capitalize ? capitalizeFirst(text) : text;
}
