"use client";

import { useState } from "react";
import { app, fill } from "@/data/app";
import { formatDate, todayISO } from "@/lib/dates";
import { invoiceTotals } from "@/lib/gst";
import { whatsappLink, whatsappNumber } from "@/lib/invoices";
import { rupees } from "@/lib/money";
import { saveInvoice } from "@/lib/store";
import type { Invoice } from "@/lib/types";
import { Dialog } from "./Dialog";

const copy = app.remind;

function write(invoice: Invoice, tone: (typeof copy.tones)[number]) {
  const { upi, name: shop } = invoice.seller;
  return fill(tone.text, {
    name: invoice.buyer.name,
    number: invoice.number,
    amount: rupees(invoiceTotals(invoice).payable),
    due: formatDate(invoice.due),
    was: tone.was[invoice.due < todayISO() ? 1 : 0],
    upi: upi ? fill(tone.upi, { upi }) : "",
    shop,
  });
}

export function RemindDialog({ invoice, onClose }: { invoice: Invoice; onClose: () => void }) {
  const [toneId, setToneId] = useState(copy.tones[0].id);
  const [message, setMessage] = useState(() => write(invoice, copy.tones[0]));
  const { phone } = invoice.buyer;

  return (
    <Dialog title={fill(copy.heading, { name: invoice.buyer.name })} onClose={onClose}>
      <fieldset className="mt-5">
        <legend className="font-semibold">{copy.toneLabel}</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {copy.tones.map((tone) => (
            <label
              key={tone.id}
              className="flex min-h-11 cursor-pointer items-center rounded-sm border-[1.5px] border-edge px-4 font-medium has-checked:border-cloth has-checked:bg-cloth has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-cloth"
            >
              <input
                type="radio"
                name="tone"
                className="sr-only"
                checked={toneId === tone.id}
                onChange={() => {
                  setToneId(tone.id);
                  setMessage(write(invoice, tone));
                }}
              />
              {tone.label}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="mt-5 block">
        <span className="font-semibold">{copy.messageLabel}</span>
        <textarea
          rows={9}
          value={message}
          lang={toneId === "hindi" ? "hi" : undefined}
          onChange={(event) => setMessage(event.target.value)}
          className="field mt-2 leading-normal"
        />
      </label>
      <p className="mt-2 text-faded">{whatsappNumber(phone) ? fill(copy.withPhone, { phone }) : copy.noPhone}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <a
          href={whatsappLink(phone, message)}
          target="_blank"
          rel="noopener"
          onClick={() => saveInvoice({ ...invoice, remindedOn: todayISO() })}
          className="btn btn-main"
        >
          {copy.send}
          <span className="sr-only"> {app.newTab}</span>
        </a>
        <button type="button" onClick={onClose} className="btn btn-line">{copy.close}</button>
      </div>
    </Dialog>
  );
}
