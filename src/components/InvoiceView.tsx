"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useLayoutEffect, useState } from "react";
import { app, fill } from "@/data/app";
import { formatDate, todayISO } from "@/lib/dates";
import { statusOf } from "@/lib/invoices";
import { saveInvoice } from "@/lib/store";
import type { Invoice } from "@/lib/types";
import { ConfirmDialog } from "./Dialog";
import { InvoiceSheet } from "./InvoiceSheet";
import { Ready } from "./Ready";
import { RemindDialog } from "./RemindDialog";
import { statusText } from "./status";

const copy = app.invoice;

export function InvoiceView() {
  const id = useSearchParams().get("id");
  return (
    <Ready>
      {(book) => {
        const invoice = book.invoices.find((other) => other.id === id);
        return invoice ? <View key={invoice.id} invoice={invoice} /> : <Missing />;
      }}
    </Ready>
  );
}

export function Missing() {
  return (
    <>
      <h1 className="text-3xl leading-tight font-bold">{copy.missing}</h1>
      <p className="mt-3 max-w-xl">{copy.missingText}</p>
      <Link href="/" className="btn btn-main mt-6">{app.notFound.link}</Link>
    </>
  );
}

function printInvoice(invoice: Invoice) {
  // The page title becomes the PDF's file name
  const title = document.title;
  document.title = `${invoice.number.replaceAll("/", "-")} ${invoice.buyer.name}`;
  window.addEventListener("afterprint", () => (document.title = title), { once: true });
  window.print();
}

function View({ invoice }: { invoice: Invoice }) {
  const [open, setOpen] = useState<"remind" | "cancel" | null>(null);
  const [justPaid, setJustPaid] = useState(false);

  // Next keeps this page's state after you leave, so don't come back to an open window or a replayed stamp
  useLayoutEffect(
    () => () => {
      setOpen(null);
      setJustPaid(false);
    },
    [],
  );

  const status = statusOf(invoice, todayISO());
  const unpaid = status === "late" || status === "due";
  const quietButton = "text-link min-h-11 cursor-pointer";

  return (
    <>
      <Link href="/" className="text-link inline-flex min-h-11 items-center print:hidden">{copy.back}</Link>
      <div className="mt-2 grid gap-9 lg:grid-cols-[minmax(0,1fr)_15rem] print:mt-0 print:block">
        <InvoiceSheet invoice={invoice} justPaid={justPaid} />

        <section aria-label={copy.actions} className="flex flex-col gap-3 max-lg:order-first print:hidden">
          <div>
            <p role="status" className={`text-xl font-semibold ${status === "late" ? "text-cloth" : status === "paid" ? "text-paid" : ""}`}>
              {statusText(invoice)}
            </p>
            {invoice.remindedOn && unpaid && (
              <p className="text-faded">{fill(app.status.reminded, { date: formatDate(invoice.remindedOn) })}</p>
            )}
          </div>
          <div className="flex flex-wrap gap-3 lg:flex-col">
            {unpaid && (
              <>
                <button type="button" onClick={() => setOpen("remind")} className="btn btn-main">{app.remind.button}</button>
                <button
                  type="button"
                  onClick={() => {
                    setJustPaid(true);
                    saveInvoice({ ...invoice, paidOn: todayISO() });
                  }}
                  className="btn btn-line"
                >
                  {copy.markPaid}
                </button>
              </>
            )}
            <button type="button" onClick={() => printInvoice(invoice)} className="btn btn-line">{copy.print}</button>
          </div>
          <p className="max-w-md text-[0.9375rem] text-faded">{copy.printHint}</p>
          <div className="flex flex-wrap gap-x-6 lg:flex-col lg:items-start">
            {unpaid && (
              <>
                <Link href={`/edit?id=${invoice.id}`} className="text-link inline-flex min-h-11 items-center">{copy.edit}</Link>
                <button type="button" onClick={() => setOpen("cancel")} className={quietButton}>{copy.cancel}</button>
              </>
            )}
            {status === "paid" && (
              <button type="button" onClick={() => saveInvoice({ ...invoice, paidOn: undefined })} className={quietButton}>{copy.markUnpaid}</button>
            )}
            {status === "cancelled" && (
              <button type="button" onClick={() => saveInvoice({ ...invoice, cancelled: undefined })} className={quietButton}>{copy.restore}</button>
            )}
          </div>
        </section>
      </div>

      {open === "remind" && <RemindDialog invoice={invoice} onClose={() => setOpen(null)} />}
      {open === "cancel" && (
        <ConfirmDialog
          title={fill(copy.cancelConfirm, { number: invoice.number })}
          yes={copy.cancelYes}
          no={copy.cancelNo}
          onYes={() => saveInvoice({ ...invoice, cancelled: true })}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  );
}
