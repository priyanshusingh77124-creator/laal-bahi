"use client";

import { useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { app, emptyBook, fill, sampleBook, states } from "@/data/app";
import { todayISO } from "@/lib/dates";
import { gstinProblem } from "@/lib/gst";
import { nextNumber, whatsappNumber } from "@/lib/invoices";
import { parseScaled } from "@/lib/money";
import { saveBook } from "@/lib/store";
import type { Book, Settings } from "@/lib/types";
import { ConfirmDialog } from "./Dialog";
import { Input, Select, showErrors } from "./Field";
import { Ready } from "./Ready";

const copy = app.shop;

export function ShopView() {
  // Starting over replaces the book, so the form starts again with it
  const [round, setRound] = useState(0);
  return (
    <div className="mt-7 max-w-3xl">
      <Ready>
        {(book) => (
          <>
            <ShopForm key={round} book={book} />
            <StartOver book={book} onDone={() => setRound(round + 1)} />
          </>
        )}
      </Ready>
    </div>
  );
}

function ShopForm({ book }: { book: Book }) {
  const form = useRef<HTMLFormElement>(null);
  const [shop, setShop] = useState(book.settings);
  const [dueDays, setDueDays] = useState(String(book.settings.dueDays));
  const [errors, setErrors] = useState<Partial<Record<keyof Settings, string>>>({});
  const [saved, setSaved] = useState(false);
  useLayoutEffect(() => () => setSaved(false), []);

  const change = (key: keyof Settings) => (event: { target: { value: string } }) => {
    const { value } = event.target;
    setSaved(false);
    setShop({ ...shop, [key]: key === "gstin" || key === "prefix" ? value.toUpperCase() : value });
  };

  function save(event: FormEvent) {
    event.preventDefault();
    const text = copy.errors;
    const days = parseScaled(dueDays, 0, 365);
    const next = Object.fromEntries(
      Object.entries({ ...shop, dueDays: days ?? 0 }).map(([key, value]) => [key, typeof value === "string" ? value.trim() : value]),
    ) as Settings;
    const gstinIssue = gstinProblem(next.gstin, next.state);
    const found: typeof errors = {
      ...(!next.name && { name: text.name }),
      ...(!next.address && { address: text.address }),
      ...(next.phone && !whatsappNumber(next.phone) && { phone: text.phone }),
      ...(gstinIssue && { gstin: app.form.errors[gstinIssue] }),
      ...(next.upi && !/^[\w.-]{2,}@[a-z][a-z0-9]+$/i.test(next.upi) && { upi: text.upi }),
      ...(!/^[A-Z0-9]{1,5}$/.test(next.prefix) && { prefix: text.prefix }),
      ...(days === null && { dueDays: text.dueDays }),
    };
    if (Object.keys(found).length) return showErrors(form.current, () => setErrors(found));
    setErrors({});
    saveBook({ ...book, settings: next });
    setShop(next);
    setSaved(true);
  }

  return (
    <form ref={form} onSubmit={save} noValidate className="bill-set mr-2.5 bg-sheet">
      <div className="h-3 bg-cloth" />
      <div className="grid gap-x-5 gap-y-4 px-4 py-6 sm:grid-cols-2 sm:px-8">
        <Input label={copy.name} error={errors.name} value={shop.name} onChange={change("name")} className="sm:col-span-2" autoComplete="organization" />
        <Input label={copy.address} error={errors.address} value={shop.address} onChange={change("address")} className="sm:col-span-2" autoComplete="street-address" />
        <Select label={copy.state} value={shop.state} onChange={change("state")}>
          {states.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
        </Select>
        <Input label={copy.gstin} error={errors.gstin} value={shop.gstin} onChange={change("gstin")} maxLength={15} autoComplete="off" spellCheck={false} />
        <Input label={copy.phone} error={errors.phone} optional type="tel" value={shop.phone} onChange={change("phone")} autoComplete="tel" />
        <Input label={copy.upi} hint={copy.upiHint} error={errors.upi} optional value={shop.upi} onChange={change("upi")} autoComplete="off" autoCapitalize="none" spellCheck={false} />
        <Input
          label={copy.prefix} hint={fill(copy.prefixHint, { number: nextNumber(book.invoices, shop.prefix, todayISO()) })} error={errors.prefix}
          value={shop.prefix} onChange={change("prefix")} maxLength={5} autoComplete="off" spellCheck={false}
        />
        <Input
          label={copy.dueDays} error={errors.dueDays} inputMode="numeric" value={dueDays} autoComplete="off"
          onChange={(event) => {
            setSaved(false);
            setDueDays(event.target.value);
          }}
        />
        <Input label={copy.terms} optional value={shop.terms} onChange={change("terms")} className="sm:col-span-2" autoComplete="off" />
        <div className="mt-2 flex items-center gap-4 sm:col-span-2">
          <button type="submit" className="btn btn-main">{copy.save}</button>
          <p role="status" className="font-semibold text-paid">{saved && copy.saved}</p>
        </div>
      </div>
    </form>
  );
}

function StartOver({ book, onDone }: { book: Book; onDone: () => void }) {
  const [asking, setAsking] = useState<"sample" | "blank" | null>(null);
  return (
    <section className="mt-14">
      <h2 className="text-xl font-semibold">{copy.resetHeading}</h2>
      <p className="mt-1 max-w-xl">{copy.resetText}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" onClick={() => setAsking("sample")} className="btn btn-line">{copy.sample}</button>
        <button type="button" onClick={() => setAsking("blank")} className="btn btn-line">{copy.blank}</button>
      </div>
      {asking && (
        <ConfirmDialog
          title={asking === "sample" ? copy.confirmSample : copy.confirmBlank}
          yes={copy.yes}
          no={copy.no}
          onYes={() => {
            saveBook(asking === "sample" ? sampleBook() : emptyBook(book.settings));
            onDone();
          }}
          onClose={() => setAsking(null)}
        />
      )}
    </section>
  );
}
