"use client";

import Link from "next/link";
import { useLayoutEffect, useState } from "react";
import { app, fill } from "@/data/app";
import { todayISO } from "@/lib/dates";
import { invoiceTotals } from "@/lib/gst";
import { statusOf, type Status } from "@/lib/invoices";
import { rupees } from "@/lib/money";
import type { Book, Invoice } from "@/lib/types";
import { Ready } from "./Ready";
import { RemindDialog } from "./RemindDialog";
import { statusText, stubColour } from "./status";

type Filter = keyof typeof app.home.filters;
const filters = Object.keys(app.home.filters) as Filter[];

export function InvoiceList() {
  return <Ready>{(book) => <List book={book} />}</Ready>;
}

const payable = (invoices: Invoice[]) => invoices.reduce((sum, invoice) => sum + invoiceTotals(invoice).payable, 0);

function List({ book }: { book: Book }) {
  const [filter, setFilter] = useState<Filter>("unpaid");
  const [reminding, setReminding] = useState<Invoice | null>(null);
  // Next keeps this page's state after you leave: keep the tab, close the window
  useLayoutEffect(() => () => setReminding(null), []);

  const copy = app.home;
  const today = todayISO();

  const rows = book.invoices.map((invoice) => ({ invoice, status: statusOf(invoice, today) }));
  const only = (...wanted: Status[]) => rows.filter((row) => wanted.includes(row.status)).map((row) => row.invoice);
  const owed = payable(only("late", "due"));
  const late = payable(only("late"));
  const collected = payable(only("paid").filter((invoice) => invoice.paidOn!.slice(0, 7) === today.slice(0, 7)));

  const shown = rows
    .filter(({ status }) => filter === "all" || (filter === "paid" ? status === "paid" : status === "late" || status === "due"))
    // Unpaid: longest overdue first. The others: newest first.
    .sort((a, b) =>
      filter === "unpaid"
        ? a.invoice.due.localeCompare(b.invoice.due)
        : b.invoice.date.localeCompare(a.invoice.date) || b.invoice.number.localeCompare(a.invoice.number),
    );

  return (
    <>
      <p className="wide text-[clamp(3rem,13vw,5.5rem)] leading-none font-bold tracking-tight">{rupees(owed)}</p>
      <p className="mt-3 text-lg">
        {owed === 0 ? copy.nothing : late ? (
          <strong className="font-semibold text-cloth">{fill(copy.late, { amount: rupees(late) })}</strong>
        ) : (
          copy.notLate
        )}{" "}
        <span className="inline-block">{fill(copy.collected, { amount: rupees(collected) })}</span>
      </p>

      <fieldset className="mt-9 flex gap-1">
        <legend className="sr-only">{copy.filterLabel}</legend>
        {filters.map((key) => (
          <label
            key={key}
            className="flex min-h-11 cursor-pointer items-center rounded-t-md border border-b-0 border-edge bg-copy px-4 font-semibold has-checked:bg-sheet has-focus-visible:outline-3 has-focus-visible:outline-cloth sm:px-6"
          >
            <input type="radio" name="filter" checked={filter === key} onChange={() => setFilter(key)} className="sr-only" />
            <span className={filter === key ? "" : "text-faded"}>{copy.filters[key]}</span>
          </label>
        ))}
      </fieldset>

      <div className="bill-set mr-2.5 bg-sheet">
        {shown.length === 0 && (
          <div className="px-5 py-10">
            <p className="max-w-md">{copy.empty[book.invoices.length ? filter : "all"]}</p>
            {book.invoices.length === 0 && <Link href="/new" className="btn btn-main mt-5">{app.newInvoice}</Link>}
          </div>
        )}
        <ul>
          {shown.map(({ invoice, status }) => (
            <Row key={invoice.id} invoice={invoice} status={status} onRemind={() => setReminding(invoice)} />
          ))}
        </ul>
      </div>

      {reminding && <RemindDialog invoice={reminding} onClose={() => setReminding(null)} />}
    </>
  );
}

function Row({ invoice, status, onRemind }: { invoice: Invoice; status: Status; onRemind: () => void }) {
  const unpaid = status === "late" || status === "due";
  const [first, ...more] = invoice.lines;
  const parts = invoice.number.split("/");
  return (
    <li className="relative flex border-t border-rule first:border-t-0 hover:bg-copy/40">
      <div className={`perforated narrow flex w-[4.6rem] shrink-0 flex-col justify-center px-2.5 py-4 leading-tight break-all sm:w-28 sm:px-4 ${stubColour[status]}`}>
        {/* The first part is the same down the page, so it sits small above the number */}
        {parts.length > 1 && <span className="text-[0.9375rem]">{parts.slice(0, -1).join("/")}</span>}
        <span className="text-2xl font-bold">{parts.at(-1)}</span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-x-5 gap-y-2 px-3.5 py-4 sm:flex-row sm:items-center sm:px-5">
        <div className="min-w-0 flex-1">
          <Link
            href={`/invoice?id=${invoice.id}`}
            className="text-lg leading-snug font-semibold underline-offset-4 after:absolute after:inset-0 hover:underline"
          >
            {invoice.buyer.name}
          </Link>
          <p className="truncate text-faded">
            {more.length ? fill(app.home.andMore, { item: first.name, count: more.length }) : first.name}
          </p>
        </div>
        <div className="flex items-center justify-between gap-5">
          <div className="sm:text-right">
            <p className={`text-xl leading-tight font-bold ${status === "cancelled" ? "text-faded line-through" : ""}`}>
              {rupees(invoiceTotals(invoice).payable)}
            </p>
            <p className={status === "late" ? "font-semibold text-cloth" : "text-faded"}>{statusText(invoice)}</p>
          </div>
          {unpaid && (
            <button
              type="button"
              onClick={onRemind}
              aria-label={fill(app.remind.buttonFor, { name: invoice.buyer.name, number: invoice.number })}
              className="btn btn-line relative"
            >
              {app.remind.button}
            </button>
          )}
        </div>
      </div>
    </li>
  );
}
