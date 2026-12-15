const whole = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
const exact = new Intl.NumberFormat("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** ₹1,23,456 */
export const rupees = (paise: number) => `₹${whole.format(paise / 100)}`;
/** 1,23,456.00 */
export const amount = (paise: number) => exact.format(paise / 100);

/**
 * Reads a typed number ("1,200.50") as a whole number of `1 / scale` units.
 * Null when it isn't a plain positive number, has too many decimals or is too large.
 */
export function parseScaled(text: string, decimals: number, max = 10_000_000): number | null {
  const clean = text.replace(/[,\s₹]/g, "");
  if (!new RegExp(`^\\d+(\\.\\d{0,${decimals}})?$`).test(clean)) return null;
  const [integer, fraction = ""] = clean.split(".");
  const value = Number(integer + fraction.padEnd(decimals, "0"));
  return Number(clean) <= max ? value : null;
}

export const formatQty = (milli: number) => String(milli / 1000);

const ONES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

const below100 = (n: number) => (n < 20 ? ONES[n] : [TENS[Math.floor(n / 10)], ONES[n % 10]].filter(Boolean).join("-"));

function words(n: number): string {
  if (n >= 10_000_000) return [words(Math.floor(n / 10_000_000)), "crore", words(n % 10_000_000)].filter(Boolean).join(" ");
  if (n >= 100_000) return [below100(Math.floor(n / 100_000)), "lakh", words(n % 100_000)].filter(Boolean).join(" ");
  if (n >= 1000) return [below100(Math.floor(n / 1000)), "thousand", words(n % 1000)].filter(Boolean).join(" ");
  if (n >= 100) return [ONES[Math.floor(n / 100)], "hundred", words(n % 100)].filter(Boolean).join(" ");
  return below100(n);
}

/** Whole rupees in words, the Indian way: "One lakh twenty-three thousand rupees only" */
export function rupeesInWords(paise: number): string {
  const n = Math.round(paise / 100);
  const text = n === 0 ? "zero" : words(n);
  return `${text[0].toUpperCase()}${text.slice(1)} ${n === 1 ? "rupee" : "rupees"} only`;
}
