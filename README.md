# az-number-words

[![tests](https://github.com/ziso96/az-number-words/actions/workflows/tests.yml/badge.svg)](https://github.com/ziso96/az-number-words/actions/workflows/tests.yml)

Convert numbers and money amounts to words in **Azerbaijani, English and Russian**, in the browser or Node.js. Typed, zero dependencies.

**Live demo:** [ziso96.github.io/az-number-words/](https://ziso96.github.io/az-number-words/)

![az-number-words screenshot](docs/screenshot.png)

```ts
import { toWords, moneyToWords } from "az-number-words";

toWords(1250);                 // "min iki yüz əlli"
toWords(2500000);              // "iki milyon beş yüz min"
toWords(9223372036854775807n); // bigint is supported
moneyToWords("1 250,05");      // "min iki yüz əlli manat beş qəpik"

toWords(21000, { lang: "ru" });                           // "двадцать одна тысяча"
moneyToWords("12.50", { lang: "en", currency: "USD" });   // "twelve dollars and fifty cents"
moneyToWords("2.02", { lang: "ru", currency: "RUB" });    // "два рубля две копейки"
moneyToWords("10", { major: "dollar", minor: "sent", showZeroMinor: true }); // "on dollar sıfır sent"
```

A PHP version: [php-az-number-words](https://github.com/ziso96/php-az-number-words).

## Installation

```bash
npm install az-number-words
```

## Languages

Azerbaijani is the default, so code written for 1.1 works without changes.

| `1250.05` | Azerbaijani | English | Russian |
|---|---|---|---|
| AZN | min iki yüz əlli manat beş qəpik | one thousand two hundred fifty manat and five qapik | одна тысяча двести пятьдесят манатов пять гяпиков |
| USD | min iki yüz əlli dollar beş sent | one thousand two hundred fifty dollars and five cents | одна тысяча двести пятьдесят долларов пять центов |

Known currencies: AZN, USD, EUR, GBP, TRY and RUB.

### Azerbaijani

- `100` → `yüz` (not "bir yüz"), `1000` → `min` (not "bir min"), `1000000` → `bir milyon`.
- Negative numbers start with `mənfi`.

### Russian

- The noun follows the number: `один рубль`, `два рубля`, `пять рублей`, `одиннадцать рублей`.
- The number follows the gender: `две копейки`, `две тысячи`, but `два миллиона`. For whole numbers pass `gender: "f"` or `"n"`.
- For your own units give all three forms: `major: { forms: ["крона", "кроны", "крон"], gender: "f" }`.

### Range

- Integers up to 10²¹ − 1 (pass a `bigint` for values above `Number.MAX_SAFE_INTEGER`).

## Money amounts

- Accepts `"12.50"`, `"12,50"`, `"1 250,50"`, `"1,250.50"`, numbers and bigints.
- Pass strings for exact results. Numbers are rounded to 2 decimals, so `0.1 + 0.2` still gives `otuz qəpik`.
- The third decimal is rounded half up: `"0.995"` becomes `bir manat`.
- `capitalize: true` starts the text with a capital letter by Azerbaijani rules: `İki manat`, not `Iki manat`.

## Development

```bash
npm install
npm test          # Vitest
npm run typecheck # TypeScript strict
npm run build     # outputs dist/
```

## License

[MIT](LICENSE)
