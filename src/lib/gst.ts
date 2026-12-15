import type { Invoice, Line } from "./types";

/** Union territories without their own legislature charge UTGST in place of SGST. */
const UTGST_CODES = new Set(["04", "26", "31", "35", "38"]);

export type LineTotal = { taxable: number; cgst: number; sgst: number; igst: number; total: number };
export type RateTotal = { gst: number; taxable: number; cgst: number; sgst: number; igst: number };
export type Totals = LineTotal & {
  lines: LineTotal[];
  rates: RateTotal[];
  interState: boolean;
  /** "SGST", or "UTGST" in some union territories */
  stateTax: "SGST" | "UTGST";
  roundOff: number;
  /** What the customer pays, in whole rupees (stored as paise) */
  payable: number;
};

export function lineTotal(line: Line, inclusive: boolean, interState: boolean): LineTotal {
  const amount = Math.round((line.qtyMilli * line.ratePaise) / 1000);
  const taxable = inclusive ? Math.round((amount * 100) / (100 + line.gst)) : amount;
  if (interState) {
    const igst = Math.round((taxable * line.gst) / 100);
    return { taxable, cgst: 0, sgst: 0, igst, total: taxable + igst };
  }
  // CGST and SGST are always equal halves, so each is rounded by itself
  const half = Math.round((taxable * line.gst) / 200);
  return { taxable, cgst: half, sgst: half, igst: 0, total: taxable + half * 2 };
}

export function invoiceTotals(invoice: Pick<Invoice, "lines" | "inclusive"> & { seller: { state: string }; buyer: { state: string } }): Totals {
  const interState = invoice.seller.state !== invoice.buyer.state;
  const lines = invoice.lines.map((line) => lineTotal(line, invoice.inclusive, interState));
  const sum = { taxable: 0, cgst: 0, sgst: 0, igst: 0, total: 0 };
  const byRate = new Map<number, RateTotal>();

  lines.forEach((line, index) => {
    const gst = invoice.lines[index].gst;
    const rate = byRate.get(gst) ?? { gst, taxable: 0, cgst: 0, sgst: 0, igst: 0 };
    for (const key of ["taxable", "cgst", "sgst", "igst"] as const) {
      sum[key] += line[key];
      rate[key] += line[key];
    }
    sum.total += line.total;
    byRate.set(gst, rate);
  });

  const payable = Math.round(sum.total / 100) * 100;
  return {
    ...sum,
    lines,
    rates: [...byRate.values()].sort((a, b) => a.gst - b.gst),
    interState,
    stateTax: UTGST_CODES.has(invoice.seller.state) ? "UTGST" : "SGST",
    roundOff: payable - sum.total,
    payable,
  };
}

const GSTIN_CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** The last character of a GSTIN is worked out from the first fourteen. */
export function gstinCheckChar(first14: string): string {
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    const product = GSTIN_CHARS.indexOf(first14[i]) * (i % 2 === 0 ? 1 : 2);
    sum += Math.floor(product / 36) + (product % 36);
  }
  return GSTIN_CHARS[(36 - (sum % 36)) % 36];
}

export type GstinProblem = "format" | "check" | "state";

/** Null when the number is well formed. This can't tell whether it is really registered. */
export function gstinProblem(gstin: string, state: string): GstinProblem | null {
  if (!/^\d{2}[A-Z]{5}\d{4}[A-Z][0-9A-Z]Z[0-9A-Z]$/.test(gstin)) return "format";
  if (gstinCheckChar(gstin) !== gstin[14]) return "check";
  if (gstin.slice(0, 2) !== state) return "state";
  return null;
}
