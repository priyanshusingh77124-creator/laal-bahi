import { app, fill, stateName } from "@/data/app";
import { formatDate } from "@/lib/dates";
import { invoiceTotals } from "@/lib/gst";
import { upiLink } from "@/lib/invoices";
import { amount, formatQty, rupees, rupeesInWords } from "@/lib/money";
import type { Invoice } from "@/lib/types";
import { PayQr } from "./PayQr";

const copy = app.invoice;
/** Columns that phones hide; the same facts appear under the item name there */
const wideCell = "py-2.5 pl-4 max-sm:hidden print:table-cell";

/** The invoice itself, on screen and on paper. The fields follow Rule 46 of the CGST Rules. */
export function InvoiceSheet({ invoice, justPaid }: { invoice: Invoice; justPaid: boolean }) {
  const { seller, buyer } = invoice;
  const totals = invoiceTotals(invoice);
  const stamp = invoice.cancelled ? copy.stampCancelled : invoice.paidOn ? copy.stampPaid : null;

  return (
    <article className="bill-set relative mr-2.5 self-start bg-sheet print:mr-0">
      <div className="h-3 bg-cloth print:hidden" />
      <div className="px-4 pt-5 pb-7 sm:px-8 sm:pt-7 print:p-0">
        <div className="flex flex-wrap justify-between gap-x-8 gap-y-4 sm:flex-nowrap print:flex-nowrap">
          <div>
            <p className="wide text-2xl leading-tight font-bold">{seller.name}</p>
            <p className="mt-1">{seller.address}, {stateName(seller.state)}</p>
            <p>{copy.gstin} {seller.gstin}</p>
            {seller.phone && <p>{copy.phone} {seller.phone}</p>}
          </div>
          <div className="sm:text-right print:text-right">
            <h1 className="text-2xl leading-tight font-semibold text-cloth">{copy.heading}</h1>
            <dl className="mt-1 grid grid-cols-[auto_auto] justify-start gap-x-3 whitespace-nowrap sm:justify-end print:justify-end">
              {[[copy.number, invoice.number], [copy.date, formatDate(invoice.date)], [copy.due, formatDate(invoice.due)]].map(([label, value]) => (
                <div key={label} className="contents">
                  <dt className="text-faded">{label}</dt>
                  <dd className="font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <dl className="mt-6 grid gap-x-8 gap-y-3 border-y border-rule py-4 sm:grid-cols-[1fr_auto] print:grid-cols-[1fr_auto]">
          <div>
            <dt className="text-faded">{copy.billTo}</dt>
            <dd>
              <span className="block text-lg leading-snug font-semibold">{buyer.name}</span>
              {buyer.address && <span className="block">{buyer.address}</span>}
              {buyer.gstin && <span className="block">{copy.gstin} {buyer.gstin}</span>}
              {buyer.phone && <span className="block">{copy.phone} {buyer.phone}</span>}
            </dd>
          </div>
          <div>
            <dt className="text-faded">{copy.supply}</dt>
            <dd>{stateName(buyer.state)} ({buyer.state})</dd>
          </div>
        </dl>

        <table className="mt-4 w-full text-left">
          <thead>
            <tr className="border-b-2 border-ink align-bottom">
              <th scope="col" className="py-2.5 font-semibold">{copy.item}</th>
              {[copy.hsn, copy.qty, copy.rate, copy.gst].map((label, index) => (
                <th key={label} scope="col" className={`${wideCell} font-semibold ${index ? "text-right" : ""}`}>{label}</th>
              ))}
              <th scope="col" className="py-2.5 pl-4 text-right font-semibold whitespace-nowrap">{copy.amount}</th>
            </tr>
          </thead>
          <tbody>
            {invoice.lines.map((line, index) => (
              <tr key={index} className="border-b border-rule align-top">
                <td className="py-2.5">
                  <span className="font-medium">{line.name}</span>
                  <span className="block text-faded sm:hidden print:hidden">
                    {formatQty(line.qtyMilli)} {line.unit} × ₹{amount(line.ratePaise)}, {copy.gst} {line.gst}%
                    {line.hsn && <span className="block">{copy.hsn} {line.hsn}</span>}
                  </span>
                </td>
                <td className={wideCell}>{line.hsn}</td>
                <td className={`${wideCell} text-right whitespace-nowrap`}>{formatQty(line.qtyMilli)} {line.unit}</td>
                <td className={`${wideCell} text-right`}>{amount(line.ratePaise)}</td>
                <td className={`${wideCell} text-right`}>{line.gst}%</td>
                <td className="py-2.5 pl-4 text-right">{amount(totals.lines[index].taxable)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {invoice.inclusive && <p className="mt-2 text-faded">{copy.includes}</p>}

        <div className="keep mt-4 flex flex-col-reverse gap-x-10 gap-y-6 sm:flex-row sm:justify-between print:flex-row print:justify-between">
          <div className="max-w-xs flex-1">
            {seller.upi && !stamp && (
              <PayQr text={upiLink(invoice)} label={fill(copy.qrAlt, { amount: rupees(totals.payable) })} caption={copy.payBy} upi={seller.upi} />
            )}
            {stamp && (
              <p
                className={`stamp wide mt-4 ml-2 inline-block px-5 pt-1.5 pb-1 text-center text-4xl leading-none font-extrabold ${
                  invoice.cancelled ? "text-cloth" : "text-paid"
                } ${justPaid ? "stamp-press" : ""}`}
              >
                {stamp}
                {!invoice.cancelled && <span className="mt-1 block text-base font-semibold">{formatDate(invoice.paidOn!)}</span>}
              </p>
            )}
          </div>
          <div className="w-full sm:max-w-sm print:max-w-sm">
            <dl className="space-y-1">
              <Sum label={copy.taxable} value={amount(totals.taxable)} />
              {totals.rates.filter((rate) => rate.gst > 0).flatMap((rate) =>
                (totals.interState
                  ? [[copy.igst, rate.gst, rate.igst] as const]
                  : [[copy.cgst, rate.gst / 2, rate.cgst] as const, [totals.stateTax, rate.gst / 2, rate.sgst] as const]
                ).map(([tax, percent, value]) => (
                  <Sum
                    key={`${tax}${percent}`}
                    label={fill(copy.taxOn, { tax, rate: percent, amount: amount(rate.taxable) })}
                    value={amount(value)}
                  />
                )),
              )}
              {totals.roundOff !== 0 && <Sum label={copy.roundOff} value={amount(totals.roundOff)} />}
              <div className="mt-2 flex items-baseline justify-between gap-4 border-t-2 border-ink pt-2">
                <dt className="text-lg font-semibold">{copy.total}</dt>
                <dd className="wide text-3xl leading-tight font-bold">{rupees(totals.payable)}</dd>
              </div>
            </dl>
            <p className="text-right text-faded">{rupeesInWords(totals.payable)}</p>
          </div>
        </div>

        <div className="keep mt-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-6 border-t border-rule pt-4">
          <div className="max-w-sm">
            {seller.terms && <p>{copy.terms}: {seller.terms}</p>}
            <p className="text-faded">{copy.reverse}</p>
          </div>
          <div className="ml-auto text-right">
            <p>{fill(copy.signFor, { shop: seller.name })}</p>
            <p className="mt-12 border-t border-edge pt-1 text-faded">{copy.sign}</p>
          </div>
        </div>
      </div>
    </article>
  );
}

function Sum({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-faded">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
