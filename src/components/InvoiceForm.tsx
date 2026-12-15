"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useId, useRef, useState, type FormEvent } from "react";
import { app, fill, gstRates, sellerFrom, states, units } from "@/data/app";
import { addDays, todayISO } from "@/lib/dates";
import { gstinProblem, invoiceTotals } from "@/lib/gst";
import { customersFrom, newId, nextNumber, numberProblem, whatsappNumber } from "@/lib/invoices";
import { amount, formatQty, parseScaled, rupees } from "@/lib/money";
import { saveInvoice } from "@/lib/store";
import type { Book, Invoice, Line, Party } from "@/lib/types";
import { Input, Select, showErrors } from "./Field";
import { Missing } from "./InvoiceView";
import { Ready } from "./Ready";

const copy = app.form;

/** What is typed in one item, before it is checked */
type DraftLine = { key: number; name: string; hsn: string; qty: string; unit: string; rate: string; gst: number };
type Errors = Record<string, string | undefined>;

/**
 * Next keeps a page's state after you leave it. That saves a half-written invoice,
 * but once it is saved or thrown away the form has to start fresh, so it gets a new key.
 */
function useFreshForm() {
  const [round, setRound] = useState(0);
  return { round, startFresh: () => setRound((now) => now + 1) };
}

export function NewInvoice() {
  const { round, startFresh } = useFreshForm();
  return <Ready>{(book) => <Form key={round} book={book} onDone={startFresh} />}</Ready>;
}

export function EditInvoice() {
  const id = useSearchParams().get("id");
  const { round, startFresh } = useFreshForm();
  return (
    <Ready>
      {(book) => {
        const invoice = book.invoices.find((other) => other.id === id);
        const open = invoice && !invoice.paidOn && !invoice.cancelled;
        return open ? <Form key={`${invoice.id} ${round}`} book={book} invoice={invoice} onDone={startFresh} /> : <Missing />;
      }}
    </Ready>
  );
}

const blankLine = (key: number, gst: number): DraftLine => ({ key, name: "", hsn: "", qty: "1", unit: units[0], rate: "", gst });

const draftLine = (line: Line, key: number): DraftLine => ({
  key, name: line.name, hsn: line.hsn, unit: line.unit, gst: line.gst,
  qty: formatQty(line.qtyMilli), rate: String(line.ratePaise / 100),
});

function Form({ book, invoice, onDone }: { book: Book; invoice?: Invoice; onDone: () => void }) {
  const { settings, invoices } = book;
  const router = useRouter();
  const listId = useId();
  const form = useRef<HTMLFormElement>(null);
  const [buyer, setBuyer] = useState<Party>(invoice?.buyer ?? { name: "", address: "", state: settings.state, gstin: "", phone: "" });
  const [date, setDate] = useState(() => invoice?.date ?? todayISO());
  const [due, setDue] = useState(() => invoice?.due ?? addDays(todayISO(), settings.dueDays));
  const [number, setNumber] = useState(() => invoice?.number ?? nextNumber(invoices, settings.prefix, todayISO()));
  const [inclusive, setInclusive] = useState(invoice?.inclusive ?? false);
  const [lines, setLines] = useState<DraftLine[]>(() => invoice?.lines.map(draftLine) ?? [blankLine(0, 5)]);
  const [errors, setErrors] = useState<Errors>({});

  const customers = customersFrom(invoices);
  const setLine = (key: number, change: Partial<DraftLine>) =>
    setLines((all) => all.map((line) => (line.key === key ? { ...line, ...change } : line)));

  // Unfinished items count as zero, so the total below is live from the first price typed
  const parsed: Line[] = lines.map((line) => ({
    name: line.name.trim(),
    hsn: line.hsn.trim(),
    unit: line.unit,
    gst: line.gst,
    qtyMilli: parseScaled(line.qty, 3, 100_000) ?? 0,
    ratePaise: parseScaled(line.rate, 2) ?? 0,
  }));
  const totals = invoiceTotals({ seller: settings, buyer, lines: parsed, inclusive });

  function pickName(name: string) {
    const known = customers.find((customer) => customer.name.toLowerCase() === name.trim().toLowerCase());
    setBuyer((now) => (known ? { ...known } : { ...now, name }));
  }

  function pickDate(next: string) {
    if (!next) return setDate(next);
    // Keep a suggested number and due date in step, unless they were typed by hand
    if (!invoice && date && number === nextNumber(invoices, settings.prefix, date)) setNumber(nextNumber(invoices, settings.prefix, next));
    if (date && due === addDays(date, settings.dueDays)) setDue(addDays(next, settings.dueDays));
    setDate(next);
  }

  function findErrors(): Errors {
    const text = copy.errors;
    const found: Errors = {};
    const gstin = buyer.gstin.trim().toUpperCase();
    if (!buyer.name.trim()) found.name = text.name;
    if (buyer.phone.trim() && !whatsappNumber(buyer.phone)) found.phone = text.phone;
    if (!buyer.address.trim() && (gstin || totals.taxable >= 50_000_00)) found.address = text.address;
    const gstinIssue = gstin && gstinProblem(gstin, buyer.state);
    if (gstinIssue) found.gstin = text[gstinIssue];
    if (!date) found.date = text.date;
    if (!due) found.due = text.date;
    else if (date && due < date) found.due = text.due;
    const numberIssue = date && numberProblem(number.trim(), date, invoices, invoice?.id);
    if (numberIssue) found.number = numberIssue === "taken" ? text.numberTaken : text.numberFormat;
    lines.forEach((line, index) => {
      if (!parsed[index].name) found[`name${line.key}`] = text.item;
      if (parsed[index].hsn && !/^(\d{4}|\d{6}|\d{8})$/.test(parsed[index].hsn)) found[`hsn${line.key}`] = text.hsn;
      if (!parsed[index].qtyMilli) found[`qty${line.key}`] = text.qty;
      if (!parsed[index].ratePaise) found[`rate${line.key}`] = text.rate;
    });
    return found;
  }

  function save(event: FormEvent) {
    event.preventDefault();
    const found = findErrors();
    if (Object.keys(found).length) return showErrors(form.current, () => setErrors(found));

    const id = invoice?.id ?? newId();
    saveInvoice({
      ...invoice,
      id,
      number: number.trim(),
      date,
      due,
      seller: sellerFrom(settings),
      buyer: {
        name: buyer.name.trim(),
        address: buyer.address.trim(),
        state: buyer.state,
        gstin: buyer.gstin.trim().toUpperCase(),
        phone: buyer.phone.trim(),
      },
      lines: parsed,
      inclusive,
    });
    onDone();
    router.push(`/invoice?id=${id}`);
  }

  return (
    <form ref={form} onSubmit={save} noValidate className="mx-auto max-w-3xl">
      <h1 className="text-3xl leading-tight font-bold">
        {invoice ? fill(copy.editHeading, { number: invoice.number }) : copy.newHeading}
      </h1>

      <div className="bill-set mt-6 mr-2.5 bg-sheet">
        <div className="h-3 bg-cloth" />
        <fieldset className="grid gap-x-5 gap-y-4 px-4 py-6 sm:grid-cols-2 sm:px-8">
          <legend className="float-left text-xl font-semibold sm:col-span-2">{copy.customer}</legend>
          <Input
            label={copy.name} hint={customers.length ? copy.nameHint : undefined} error={errors.name} className="sm:col-span-2"
            list={listId} autoComplete="off" value={buyer.name} onChange={(event) => pickName(event.target.value)}
          />
          <datalist id={listId}>{customers.map(({ name }) => <option key={name} value={name} />)}</datalist>
          <Input
            label={copy.address} error={errors.address} optional className="sm:col-span-2" autoComplete="off"
            value={buyer.address} onChange={(event) => setBuyer({ ...buyer, address: event.target.value })}
          />
          <Select label={copy.state} value={buyer.state} onChange={(event) => setBuyer({ ...buyer, state: event.target.value })}>
            {states.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
          </Select>
          <Input
            label={copy.phone} error={errors.phone} optional type="tel" autoComplete="off"
            value={buyer.phone} onChange={(event) => setBuyer({ ...buyer, phone: event.target.value })}
          />
          <Input
            label={copy.gstin} hint={copy.gstinHint} error={errors.gstin} optional autoComplete="off" autoCapitalize="characters"
            spellCheck={false} maxLength={15} value={buyer.gstin}
            onChange={(event) => setBuyer({ ...buyer, gstin: event.target.value.toUpperCase() })}
          />
        </fieldset>

        <fieldset className="grid grid-cols-2 gap-x-4 gap-y-4 border-t border-rule px-4 py-6 sm:grid-cols-3 sm:gap-x-5 sm:px-8">
          <legend className="float-left col-span-full text-xl font-semibold">{copy.details}</legend>
          <Input label={copy.number} error={errors.number} className="max-sm:col-span-2" autoComplete="off" spellCheck={false} value={number} onChange={(event) => setNumber(event.target.value)} />
          <Input label={copy.date} error={errors.date} type="date" value={date} onChange={(event) => pickDate(event.target.value)} />
          <Input label={copy.due} error={errors.due} type="date" value={due} onChange={(event) => setDue(event.target.value)} />
        </fieldset>

        <div className="border-t border-rule px-4 py-6 sm:px-8">
          <h2 className="text-xl font-semibold">{copy.items}</h2>
          {lines.map((line, index) => (
            <fieldset key={line.key} className="mt-4 grid grid-cols-6 gap-x-3 gap-y-3 border-l-4 border-slip pl-3 sm:grid-cols-12 sm:gap-x-4 sm:pl-4">
              <legend className="sr-only">{fill(copy.itemLegend, { n: index + 1 })}</legend>
              <Input label={copy.item} error={errors[`name${line.key}`]} className="col-span-6 sm:col-span-9" autoComplete="off" value={line.name} onChange={(event) => setLine(line.key, { name: event.target.value })} />
              <Input label={copy.hsn} error={errors[`hsn${line.key}`]} className="col-span-3" inputMode="numeric" autoComplete="off" maxLength={8} value={line.hsn} onChange={(event) => setLine(line.key, { hsn: event.target.value })} />
              <Input label={copy.qty} error={errors[`qty${line.key}`]} className="col-span-3" inputMode="decimal" autoComplete="off" value={line.qty} onChange={(event) => setLine(line.key, { qty: event.target.value })} />
              <Select label={copy.unit} className="col-span-3" value={line.unit} onChange={(event) => setLine(line.key, { unit: event.target.value })}>
                {units.map((unit) => <option key={unit}>{unit}</option>)}
              </Select>
              <Input label={copy.rate} error={errors[`rate${line.key}`]} className="col-span-3" inputMode="decimal" autoComplete="off" value={line.rate} onChange={(event) => setLine(line.key, { rate: event.target.value })} />
              <Select label={copy.gst} className="col-span-3" value={line.gst} onChange={(event) => setLine(line.key, { gst: Number(event.target.value) })}>
                {gstRates.map((rate) => <option key={rate} value={rate}>{rate}%</option>)}
              </Select>
              {lines.length > 1 && (
                <button
                  type="button"
                  aria-label={fill(copy.removeItemFull, { n: index + 1 })}
                  onClick={() => setLines(lines.filter((other) => other.key !== line.key))}
                  className="text-link col-span-full min-h-11 cursor-pointer justify-self-start"
                >
                  {copy.removeItem}
                </button>
              )}
            </fieldset>
          ))}
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
            <button type="button" onClick={() => setLines([...lines, blankLine(Math.max(...lines.map((line) => line.key)) + 1, lines.at(-1)!.gst)])} className="btn btn-line">
              {copy.addItem}
            </button>
            <label className="flex min-h-11 cursor-pointer items-center gap-3">
              <input type="checkbox" checked={inclusive} onChange={(event) => setInclusive(event.target.checked)} className="size-5 accent-cloth" />
              {copy.inclusive}
            </label>
          </div>
        </div>

        <div className="border-t-2 border-ink px-4 py-6 sm:px-8">
          <dl className="ml-auto max-w-sm space-y-1">
            {[[copy.beforeTax, totals.taxable], [totals.interState ? copy.taxOther : fill(copy.taxSame, { tax: totals.stateTax }), totals.cgst + totals.sgst + totals.igst]].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4">
                <dt className="text-faded">{label}</dt>
                <dd>{amount(Number(value))}</dd>
              </div>
            ))}
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-lg font-semibold">{copy.total}</dt>
              <dd className="wide text-3xl font-bold">{rupees(totals.payable)}</dd>
            </div>
          </dl>
          <p role="alert" className="mt-4 font-medium text-cloth">{Object.keys(errors).length > 0 && copy.fix}</p>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-3 sm:justify-end">
            <Link href={invoice ? `/invoice?id=${invoice.id}` : "/"} onNavigate={onDone} className="text-link inline-flex min-h-11 items-center">{copy.leave}</Link>
            <button type="submit" className="btn btn-main max-sm:order-first">{invoice ? copy.saveChanges : copy.save}</button>
          </div>
        </div>
      </div>
    </form>
  );
}
