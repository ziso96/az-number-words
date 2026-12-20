# az-number-words

[![tests](https://github.com/ziso96/az-number-words/actions/workflows/tests.yml/badge.svg)](https://github.com/ziso96/az-number-words/actions/workflows/tests.yml)

Convert numbers and money amounts to **Azerbaijani words** in the browser or Node.js. Typed, zero dependencies, about 1 KB.

**Live demo:** [ziso96.github.io/az-number-words/](https://ziso96.github.io/az-number-words/)

![az-number-words screenshot](docs/screenshot.png)

```ts
import { toWords, moneyToWords } from "az-number-words";

toWords(1250);                 // "min iki yüz əlli"
toWords(2500000);              // "iki milyon beş yüz min"
toWords(9223372036854775807n); // bigint is supported
moneyToWords("1 250,05");      // "min iki yüz əlli manat beş qəpik"
moneyToWords("10", { major: "dollar", minor: "sent", showZeroMinor: true }); // "on dollar sıfır sent"
```

A PHP version: [php-az-number-words](https://github.com/ziso96/php-az-number-words).

## Installation

```bash
npm install az-number-words
```

## Language rules

- `100` → `yüz` (not "bir yüz"), `1000` → `min` (not "bir min"), `1000000` → `bir milyon`.
- Negative numbers start with `mənfi`.
- Integers up to 10²¹ − 1 (pass a `bigint` for values above `Number.MAX_SAFE_INTEGER`).

## Money amounts

- Accepts `"12.50"`, `"12,50"`, `"1 250,50"`, `"1,250.50"`, numbers and bigints.
- Pass strings for exact results. Numbers are rounded to 2 decimals, so `0.1 + 0.2` still gives `otuz qəpik`.
- The third decimal is rounded half up: `"0.995"` becomes `bir manat`.
- `capitalize: true` starts the text with a capital letter by Azerbaijani rules: `İki manat`, not `Iki manat` (on `main`, not in the 1.0.0 package yet).

## Development

```bash
npm install
npm test          # Vitest
npm run typecheck # TypeScript strict
npm run build     # outputs dist/
```

## License

[MIT](LICENSE)
