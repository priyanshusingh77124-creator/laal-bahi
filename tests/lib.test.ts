import assert from "node:assert/strict";
import { test } from "node:test";
import { addDays, daysBetween, financialYear } from "../src/lib/dates.ts";
import { gstinCheckChar, gstinProblem, invoiceTotals } from "../src/lib/gst.ts";
import { monthCsv, nextNumber, numberProblem, statusOf, upiLink, whatsappLink } from "../src/lib/invoices.ts";
import { parseScaled, rupees, rupeesInWords } from "../src/lib/money.ts";
import type { Invoice, Line } from "../src/lib/types.ts";

const line = (rupeesEach: number, gst: number, qty = 1): Line => ({
  name: "Thing", hsn: "", unit: "pcs", gst, qtyMilli: Math.round(qty * 1000), ratePaise: Math.round(rupeesEach * 100),
});
const party = (state: string) => ({ name: "A & B", address: "", state, gstin: "", phone: "" });
const make = (over: Partial<Invoice> = {}): Invoice => ({
  id: "1", number: "MD/26-27/001", date: "2026-12-01", due: "2026-12-16", inclusive: false,
  seller: { ...party("27"), upi: "shop@bank", terms: "" }, buyer: party("27"), lines: [line(1200, 5)], ...over,
});

test("same state splits GST into equal halves", () => {
  const t = invoiceTotals(make());
  assert.deepEqual([t.taxable, t.cgst, t.sgst, t.igst, t.payable], [120000, 3000, 3000, 0, 126000]);
});

test("another state charges IGST only", () => {
  const t = invoiceTotals(make({ buyer: party("29") }));
  assert.deepEqual([t.cgst, t.sgst, t.igst, t.payable], [0, 0, 6000, 126000]);
});

test("mixed rates are grouped and add up", () => {
  const t = invoiceTotals(make({ lines: [line(100, 18), line(200, 5), line(300, 18), line(50, 0)] }));
  assert.deepEqual(t.rates.map((r) => [r.gst, r.taxable, r.cgst]), [[0, 5000, 0], [5, 20000, 500], [18, 40000, 3600]]);
  assert.equal(t.taxable + t.cgst + t.sgst, t.total);
});

test("prices that include GST come back to the typed price", () => {
  for (let price = 1; price <= 3000; price++) {
    for (const gst of [5, 18, 40]) {
      for (const state of ["27", "29"]) {
        const t = invoiceTotals(make({ inclusive: true, lines: [line(price, gst)], buyer: party(state) }));
        assert.equal(t.payable, price * 100, `${price} at ${gst}%`);
      }
    }
  }
});

test("payable is whole rupees and the round-off explains the gap", () => {
  const t = invoiceTotals(make({ lines: [line(99.99, 18, 2.5)] }));
  assert.equal(t.payable % 100, 0);
  assert.equal(t.total + t.roundOff, t.payable);
  assert.ok(Math.abs(t.roundOff) <= 50);
});

test("union territories without a legislature use UTGST", () => {
  assert.equal(invoiceTotals({ ...make(), seller: party("04"), buyer: party("04") }).stateTax, "UTGST");
  assert.equal(invoiceTotals({ ...make(), seller: party("07"), buyer: party("07") }).stateTax, "SGST");
});

test("GSTIN check character", () => {
  // Published example used across GST documentation
  assert.equal(gstinCheckChar("27AAPFU0939F1Z"), "V");
  assert.equal(gstinProblem("27AAPFU0939F1ZV", "27"), null);
  assert.equal(gstinProblem("27AAPFU0939F1ZW", "27"), "check");
  assert.equal(gstinProblem("27AAPFU0939F1ZV", "29"), "state");
  assert.equal(gstinProblem("hello", "27"), "format");
});

test("financial year changes on 1 April", () => {
  assert.equal(financialYear("2027-03-31"), "26-27");
  assert.equal(financialYear("2027-04-01"), "27-28");
  assert.equal(financialYear("2099-12-01"), "99-00");
});

test("invoice numbers carry on, skip nothing and restart each year", () => {
  const book = [make(), make({ id: "2", number: "MD/26-27/009", cancelled: true })];
  assert.equal(nextNumber(book, "MD", "2026-12-16"), "MD/26-27/010");
  assert.equal(nextNumber(book, "MD", "2027-04-01"), "MD/27-28/001");
  assert.equal(numberProblem("md/26-27/001", "2026-12-16", book), "taken");
  assert.equal(numberProblem("MD/26-27/001", "2026-12-16", book, "1"), null);
  assert.equal(numberProblem("MD 1", "2026-12-16", book), "format");
  assert.equal(numberProblem("12345678901234567", "2026-12-16", book), "format");
});

test("an invoice is late from the day after it was due", () => {
  assert.equal(statusOf(make(), "2026-12-16"), "due");
  assert.equal(statusOf(make(), "2026-12-17"), "late");
  assert.equal(statusOf(make({ paidOn: "2026-12-20" }), "2026-12-25"), "paid");
  assert.equal(addDays("2026-12-25", 10), "2027-01-04");
  assert.equal(daysBetween("2026-12-31", "2027-01-01"), 1);
});

test("typed numbers", () => {
  assert.equal(parseScaled("1,200.50", 2), 120050);
  assert.equal(parseScaled("2.5", 3), 2500);
  for (const bad of ["", "-5", "abc", "1.234", "1e5", "99999999999"]) assert.equal(parseScaled(bad, 2), null, bad);
});

test("rupees and words use lakh and crore", () => {
  assert.equal(rupees(12345600), "₹1,23,456");
  assert.equal(rupeesInWords(12345600), "One lakh twenty-three thousand four hundred fifty-six rupees only");
  assert.equal(rupeesInWords(100), "One rupee only");
  assert.equal(rupeesInWords(2000000000), "Two crore rupees only");
  assert.equal(rupeesInWords(1234567890000), "One thousand two hundred thirty-four crore fifty-six lakh seventy-eight thousand nine hundred rupees only");
});

test("links", () => {
  assert.equal(upiLink(make()), "upi://pay?pa=shop%40bank&pn=A%20%26%20B&am=1260.00&cu=INR&tn=Invoice%20MD%2F26-27%2F001");
  assert.equal(whatsappLink("098765 43210", "hi & bye"), "https://wa.me/919876543210?text=hi%20%26%20bye");
  assert.equal(whatsappLink("", "hi"), "https://wa.me/?text=hi");
});

test("the accountant's file escapes text and counts each total once", () => {
  const csv = monthCsv(
    [make({ buyer: { ...party("27"), name: '=SUM(1), "x"' }, lines: [line(100, 5), line(100, 18)] }), make({ number: "X2", cancelled: true })],
    ["No"], () => "Maharashtra", "Cancelled",
  );
  const rows = csv.trim().split("\r\n");
  assert.equal(rows.length, 4);
  assert.ok(rows[1].includes(`"'=SUM(1), ""x"""`));
  assert.ok(rows[1].endsWith(",5,100,2.5,2.5,0,223"));
  assert.ok(rows[2].endsWith(",18,100,9,9,0,"));
  assert.ok(rows[3].endsWith("Cancelled,0,0,0,0,0"));
});
