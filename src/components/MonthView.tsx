"use client";

import Link from "next/link";
import { useState } from "react";
import { app, fill, stateName } from "@/data/app";
import { formatMonth } from "@/lib/dates";
import { invoiceTotals } from "@/lib/gst";
import { monthCsv } from "@/lib/invoices";
import { amount, rupees } from "@/lib/money";
import type { Book, Invoice } from "@/lib/types";
import { Select } from "./Field";
import { Ready } from "./Ready";

const copy = app.month;

export function MonthView() {
  return <div className="mt-7"><Ready>{(book) => <Month book={book} />}</Ready></div>;
}

function download(invoices: Invoice[], month: string) {
  const csv = monthCsv(invoices, copy.csv, stateName, copy.cancelled);
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fill(copy.fileName, { month });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Month({ book }: { book: Book }) {
  const months = [...new Set(book.invoices.map((invoice) => invoice.date.slice(0, 7)))].sort().reverse();
  const [picked, setPicked] = useState(months[0]);
  const month = months.includes(picked) ? picked : months[0];
  if (!month) {
    return (
      <>
        <p>{copy.empty}</p>
        <Link href="/new" className="btn btn-main mt-5">{app.newInvoice}</Link>
      </>
    );
  }

  const rows = book.invoices
    .filter((invoice) => invoice.date.startsWith(month))
    .sort((a, b) => a.date.localeCompare(b.date) || a.number.localeCompare(b.number))
    .map((invoice) => ({ invoice, totals: invoiceTotals(invoice) }));
  const live = rows.filter(({ invoice }) => !invoice.cancelled);
  const sum = (key: "taxable" | "cgst" | "sgst" | "igst" | "roundOff" | "payable") => live.reduce((total, row) => total + row.totals[key], 0);

  return (
    <>
      <div className="flex flex-wrap items-end gap-4">
        <Select label={copy.pick} className="w-full sm:w-60" value={month} onChange={(event) => setPicked(event.target.value)}>
          {months.map((value) => <option key={value} value={value}>{formatMonth(value)}</option>)}
        </Select>
        <button type="button" onClick={() => download(rows.map((row) => row.invoice), month)} className="btn btn-main">
          {copy.download}
        </button>
      </div>

      <div className="bill-set mt-7 mr-2.5 bg-sheet">
        <div className="h-3 bg-cloth" />
        <div className="grid gap-x-14 gap-y-8 px-4 py-6 sm:px-8 lg:grid-cols-[19rem_1fr]">
          <dl className="space-y-1.5 text-lg">
            {([["sales", "taxable"], ["cgst", "cgst"], ["sgst", "sgst"], ["igst", "igst"], ["roundOff", "roundOff"]] as const).map(([label, key]) => (
              <div key={key} className="flex justify-between gap-4">
                <dt className="text-faded">{copy[label]}</dt>
                <dd className="font-medium">{amount(sum(key))}</dd>
              </div>
            ))}
            <div className="flex items-baseline justify-between gap-4 border-t-2 border-ink pt-2">
              <dt className="font-semibold">{copy.total}</dt>
              <dd className="wide text-2xl font-bold">{rupees(sum("payable"))}</dd>
            </div>
          </dl>
          <div>
            <h2 className="text-xl font-semibold">{fill(copy.listHeading, { month: formatMonth(month) })}</h2>
            <table className="mt-2 w-full text-left">
              <thead>
                <tr className="border-b-2 border-ink align-bottom">
                  <th scope="col" className="py-2 pr-3 font-semibold">{copy.columns.customer}</th>
                  <th scope="col" className="py-2 pr-3 text-right font-semibold max-sm:hidden">{copy.columns.tax}</th>
                  <th scope="col" className="py-2 text-right font-semibold">{copy.columns.total}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ invoice, totals }) => (
                  <tr key={invoice.id} className="border-b border-rule align-top">
                    <td className="py-2 pr-3">
                      <Link href={`/invoice?id=${invoice.id}`} className="inline-block min-h-6 font-medium underline decoration-edge underline-offset-4 hover:decoration-2">
                        {invoice.buyer.name}
                      </Link>
                      <span className="block text-faded">{invoice.number}</span>
                    </td>
                    <td className="py-2 pr-3 text-right max-sm:hidden">{!invoice.cancelled && amount(totals.cgst + totals.sgst + totals.igst)}</td>
                    <td className="py-2 text-right">{invoice.cancelled ? <span className="text-faded">{copy.cancelled}</span> : amount(totals.payable)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <p className="mt-7 max-w-xl text-faded">{copy.note}</p>
    </>
  );
}
