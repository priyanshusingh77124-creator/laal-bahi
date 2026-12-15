import { daysBetween, financialYear } from "./dates.ts";
import { invoiceTotals } from "./gst.ts";
import type { Invoice, Party } from "./types";

export type Status = "paid" | "late" | "due" | "cancelled";

export function statusOf(invoice: Invoice, today: string): Status {
  if (invoice.cancelled) return "cancelled";
  if (invoice.paidOn) return "paid";
  return daysBetween(invoice.due, today) > 0 ? "late" : "due";
}

/** One more than the highest number used this financial year, cancelled ones included */
export function nextNumber(invoices: Invoice[], prefix: string, date: string): string {
  const start = `${prefix}/${financialYear(date)}/`;
  const used = invoices
    .filter((invoice) => invoice.number.startsWith(start))
    .map((invoice) => Number(invoice.number.slice(start.length)))
    .filter(Number.isInteger);
  return start + String(Math.max(0, ...used) + 1).padStart(3, "0");
}

export type NumberProblem = "format" | "taken";

/** The rule: up to 16 letters, digits, hyphens or slashes, never repeated in a financial year */
export function numberProblem(number: string, date: string, invoices: Invoice[], ownId?: string): NumberProblem | null {
  if (!/^[A-Za-z0-9/-]{1,16}$/.test(number)) return "format";
  const year = financialYear(date);
  const taken = invoices.some(
    (other) => other.id !== ownId && other.number.toLowerCase() === number.toLowerCase() && financialYear(other.date) === year,
  );
  return taken ? "taken" : null;
}

/** Everyone billed before, with the details from their newest invoice */
export function customersFrom(invoices: Invoice[]): Party[] {
  const byName = new Map<string, Party>();
  for (const invoice of [...invoices].sort((a, b) => a.date.localeCompare(b.date))) {
    byName.set(invoice.buyer.name.trim().toLowerCase(), invoice.buyer);
  }
  return [...byName.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export function upiLink(invoice: Invoice): string {
  const params = [
    ["pa", invoice.seller.upi],
    ["pn", invoice.seller.name],
    ["am", (invoiceTotals(invoice).payable / 100).toFixed(2)],
    ["cu", "INR"],
    ["tn", `Invoice ${invoice.number}`],
  ];
  return `upi://pay?${params.map(([key, value]) => `${key}=${encodeURIComponent(value)}`).join("&")}`;
}

/** Digits for wa.me, or "" when there's no usable number (WhatsApp then asks who to send to) */
export function whatsappNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "").replace(/^0+/, "");
  if (digits.length === 10) return `91${digits}`;
  return digits.length >= 11 && digits.length <= 15 ? digits : "";
}

export const whatsappLink = (phone: string, message: string) =>
  `https://wa.me/${whatsappNumber(phone)}?text=${encodeURIComponent(message)}`;

const csvCell = (value: string | number) => {
  let text = String(value);
  // A leading = + - @ would run as a formula in Excel
  if (typeof value === "string" && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

/** One row per invoice and GST rate, which is how accountants need it */
export function monthCsv(invoices: Invoice[], headings: string[], stateName: (code: string) => string, cancelledLabel: string): string {
  const money = (paise: number) => (paise / 100).toFixed(2);
  const rows = invoices.flatMap((invoice) => {
    const start = [invoice.number, invoice.date, invoice.buyer.name, invoice.buyer.gstin, stateName(invoice.buyer.state)];
    if (invoice.cancelled) return [[...start, cancelledLabel, 0, 0, 0, 0, 0]];
    const totals = invoiceTotals(invoice);
    return totals.rates.map((rate, index) => [
      ...start,
      rate.gst,
      ...[rate.taxable, rate.cgst, rate.sgst, rate.igst].map((paise) => Number(money(paise))),
      // The invoice total belongs to the whole invoice, so it appears once
      index === 0 ? Number(money(totals.payable)) : "",
    ]);
  });
  // The first character tells Excel the file is UTF-8
  return "﻿" + [headings, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n") + "\r\n";
}

export const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
