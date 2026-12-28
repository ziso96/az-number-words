export type Lang = "az" | "en" | "ru";
export type Currency = "AZN" | "USD" | "EUR" | "GBP" | "TRY" | "RUB";
export type Gender = "m" | "f" | "n";

/** Unit names. English: [one, many]. Russian: [1, 2-4, 5 and more], e.g. ["рубль", "рубля", "рублей"]. */
export interface Unit {
  forms: readonly [string, ...string[]];
  /** Russian only, default "m". */
  gender?: Gender;
}

interface Language {
  zero: string;
  minus: string;
  /** Text between the major and the minor unit. */
  and: string;
  belowThousand(n: number, gender: Gender): string;
  /** A chunk of 1-999 with its scale word; power 1 is thousand, 2 is million and so on. */
  scale(chunk: number, power: number): string;
  /** Which of the unit forms goes with this number. */
  form(n: bigint): number;
  currencies: Record<Currency, readonly [Unit, Unit]>;
}

const u = (...forms: [string, ...string[]]): Unit => ({ forms });
const f = (...forms: [string, ...string[]]): Unit => ({ forms, gender: "f" });

// ---------- Azerbaijani ----------

const AZ_ONES = ["", "bir", "iki", "üç", "dörd", "beş", "altı", "yeddi", "səkkiz", "doqquz"];
const AZ_TENS = ["", "on", "iyirmi", "otuz", "qırx", "əlli", "altmış", "yetmiş", "səksən", "doxsan"];
const AZ_SCALES = ["", "min", "milyon", "milyard", "trilyon", "kvadrilyon", "kvintilyon"];

const az: Language = {
  zero: "sıfır",
  minus: "mənfi",
  and: " ",
  belowThousand(n) {
    const words: string[] = [];
    const hundreds = Math.floor(n / 100);
    if (hundreds > 0) words.push(hundreds === 1 ? "yüz" : `${AZ_ONES[hundreds]} yüz`);
    const rest = n % 100;
    if (rest >= 10) words.push(AZ_TENS[Math.floor(rest / 10)]);
    if (rest % 10 > 0) words.push(AZ_ONES[rest % 10]);
    return words.join(" ");
  },
  // Azerbaijani says "min", not "bir min"; larger scales keep "bir".
  scale: (chunk, power) =>
    power === 1 && chunk === 1 ? AZ_SCALES[1] : `${az.belowThousand(chunk, "m")} ${AZ_SCALES[power]}`,
  form: () => 0,
  currencies: {
    AZN: [u("manat"), u("qəpik")],
    USD: [u("dollar"), u("sent")],
    EUR: [u("avro"), u("sent")],
    GBP: [u("funt sterlinq"), u("pens")],
    TRY: [u("türk lirəsi"), u("quruş")],
    RUB: [u("rubl"), u("qəpik")],
  },
};

// ---------- English ----------

const EN_SMALL = [
  "", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen",
  "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen",
];
const EN_TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const EN_SCALES = ["", "thousand", "million", "billion", "trillion", "quadrillion", "quintillion"];

const en: Language = {
  zero: "zero",
  minus: "minus",
  and: " and ",
  belowThousand(n) {
    const words: string[] = [];
    if (n >= 100) words.push(`${EN_SMALL[Math.floor(n / 100)]} hundred`);
    const rest = n % 100;
    if (rest >= 20) words.push(EN_TENS[Math.floor(rest / 10)] + (rest % 10 ? `-${EN_SMALL[rest % 10]}` : ""));
    else if (rest > 0) words.push(EN_SMALL[rest]);
    return words.join(" ");
  },
  scale: (chunk, power) => `${en.belowThousand(chunk, "m")} ${EN_SCALES[power]}`,
  form: (n) => (n === 1n ? 0 : 1),
  currencies: {
    AZN: [u("manat"), u("qapik")],
    USD: [u("dollar", "dollars"), u("cent", "cents")],
    EUR: [u("euro", "euros"), u("cent", "cents")],
    GBP: [u("pound", "pounds"), u("penny", "pence")],
    TRY: [u("Turkish lira"), u("kurus")],
    RUB: [u("ruble", "rubles"), u("kopeck", "kopecks")],
  },
};

// ---------- Russian ----------

const RU_ONE = { m: "один", f: "одна", n: "одно" };
const RU_TWO = { m: "два", f: "две", n: "два" };
const RU_SMALL = [
  "", "", "", "три", "четыре", "пять", "шесть", "семь", "восемь", "девять", "десять", "одиннадцать", "двенадцать",
  "тринадцать", "четырнадцать", "пятнадцать", "шестнадцать", "семнадцать", "восемнадцать", "девятнадцать",
];
const RU_TENS = [
  "", "", "двадцать", "тридцать", "сорок", "пятьдесят", "шестьдесят", "семьдесят", "восемьдесят", "девяносто",
];
const RU_HUNDREDS = [
  "", "сто", "двести", "триста", "четыреста", "пятьсот", "шестьсот", "семьсот", "восемьсот", "девятьсот",
];
const RU_SCALES: ReadonlyArray<readonly [string, string, string]> = [
  ["", "", ""],
  ["тысяча", "тысячи", "тысяч"],
  ...["миллион", "миллиард", "триллион", "квадриллион", "квинтиллион"].map((w) => [w, `${w}а`, `${w}ов`] as const),
];

/** 1, 21, 31 -> 0; 2-4, 22-24 -> 1; 0, 5-20, 25 -> 2. */
function ruForm(n: number): 0 | 1 | 2 {
  const lastTwo = n % 100;
  const last = n % 10;
  if (lastTwo >= 11 && lastTwo <= 14) return 2;
  return last === 1 ? 0 : last >= 2 && last <= 4 ? 1 : 2;
}

const ru: Language = {
  zero: "ноль",
  minus: "минус",
  and: " ",
  belowThousand(n, gender) {
    const words: string[] = [];
    if (n >= 100) words.push(RU_HUNDREDS[Math.floor(n / 100)]);
    let rest = n % 100;
    if (rest >= 20) {
      words.push(RU_TENS[Math.floor(rest / 10)]);
      rest %= 10;
    }
    if (rest > 0) words.push(rest === 1 ? RU_ONE[gender] : rest === 2 ? RU_TWO[gender] : RU_SMALL[rest]);
    return words.join(" ");
  },
  // "тысяча" is feminine: "две тысячи", but "два миллиона".
  scale: (chunk, power) =>
    `${ru.belowThousand(chunk, power === 1 ? "f" : "m")} ${RU_SCALES[power][ruForm(chunk)]}`,
  form: (n) => ruForm(Number(n % 100n)),
  currencies: {
    AZN: [u("манат", "маната", "манатов"), u("гяпик", "гяпика", "гяпиков")],
    USD: [u("доллар", "доллара", "долларов"), u("цент", "цента", "центов")],
    EUR: [u("евро"), u("цент", "цента", "центов")],
    GBP: [u("фунт стерлингов", "фунта стерлингов", "фунтов стерлингов"), u("пенс", "пенса", "пенсов")],
    TRY: [f("турецкая лира", "турецкие лиры", "турецких лир"), u("куруш", "куруша", "курушей")],
    RUB: [u("рубль", "рубля", "рублей"), f("копейка", "копейки", "копеек")],
  },
};

export const LANGUAGES: Record<Lang, Language> = { az, en, ru };
