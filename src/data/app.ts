/**
 * ALL editable content lives in this file: wording, the sample shop, its customers and invoices,
 * GST rates, units and states. Components never hard-code copy.
 * Text in {braces} is filled in by the app.
 */
import { addDays, todayISO } from "../lib/dates.ts";
import { nextNumber } from "../lib/invoices.ts";
import type { Book, Invoice, Line, Party, Settings } from "../lib/types";

export const app = {
  name: "Laal Bahi",
  title: "Laal Bahi | GST invoices and payment reminders",
  description:
    "Make a GST invoice on your phone, see who hasn’t paid and send a reminder on WhatsApp. A demo by HeadScratch.",
  skipLink: "Skip to content",
  newTab: "(opens in a new tab)",
  /** Personal previews for cold messages: ?for=Business+Name&city=City. See PreviewFor. */
  preview: {
    names: ["Mithu & Daughters"],
    madeFor: "Preview made for {name}.",
    note: "The shop and its customers are made up. Yours would make invoices with your own GST details.",
    cta: "Make it mine",
    dismiss: "Close the preview bar",
    whatsapp: "919555895510",
    message: "Hi Priyanshu! I saw the GST invoice preview you made for {name}. I’d like to talk about one like it.",
    newTab: "(opens in a new tab)",
  },
  nav: [
    { label: "Invoices", href: "/" },
    { label: "Monthly GST", href: "/month" },
    { label: "Your shop", href: "/shop" },
  ],
  newInvoice: "New invoice",
  demo: {
    text: "This is a demo. The shop and its customers are made up, and anything you type stays in this browser.",
    link: "Want one for your business?",
    href: "https://headscratch.in/#contact",
  },
  loading: "Opening the book…",
  saveFailed: "This browser isn’t letting the app save. Your changes will be lost when you close the page.",

  home: {
    heading: "Money to collect",
    nothing: "Nobody owes you anything right now.",
    late: "{amount} of it is late.",
    notLate: "None of it is late.",
    collected: "Collected this month: {amount}",
    filterLabel: "Show",
    filters: { unpaid: "Unpaid", paid: "Paid", all: "All" },
    empty: {
      unpaid: "No unpaid invoices.",
      paid: "No paid invoices yet. Open an invoice and mark it as paid when the money arrives.",
      all: "No invoices yet. Make your first one and it will show up here.",
    },
    andMore: "{item} and {count} more",
  },

  status: {
    lateOne: "1 day late",
    late: "{days} days late",
    dueToday: "Due today",
    dueOne: "Due tomorrow",
    due: "Due in {days} days",
    paid: "Paid on {date}",
    cancelled: "Cancelled",
    reminded: "Reminded on {date}",
  },

  remind: {
    button: "Remind",
    buttonFor: "Remind {name} about invoice {number}",
    heading: "Remind {name}",
    toneLabel: "How should it sound?",
    tones: [
      {
        id: "friendly",
        label: "Friendly",
        text: "Hi {name}, a small reminder that invoice {number} for {amount} {was} {due}.{upi}\n\nIf you’ve already paid, please ignore this. Thank you!\n{shop}",
        upi: " You can pay by UPI to {upi}.",
        was: ["is due on", "was due on"],
      },
      {
        id: "firm",
        label: "Firm",
        text: "Hello {name}, invoice {number} for {amount} {was} {due} and is still unpaid. Please pay it this week, or tell us which day to expect it.{upi}\n\n{shop}",
        upi: " UPI: {upi}.",
        was: ["is due on", "was due on"],
      },
      {
        id: "hindi",
        label: "हिंदी",
        text: "नमस्ते {name}, इनवॉइस {number} की {amount} की राशि अभी बाकी है। भुगतान की तारीख {due} {was}।{upi}\n\nअगर आपने भुगतान कर दिया है तो इस संदेश को अनदेखा करें। धन्यवाद!\n{shop}",
        upi: " आप UPI से {upi} पर भुगतान कर सकते हैं।",
        was: ["है", "थी"],
      },
    ],
    messageLabel: "Message",
    noPhone: "There’s no phone number saved for this customer, so WhatsApp will ask who to send it to.",
    withPhone: "Opens a WhatsApp chat with {phone}. Nothing is sent until you press send there.",
    send: "Open WhatsApp",
    close: "Close",
  },

  invoice: {
    back: "All invoices",
    heading: "Tax invoice",
    number: "Invoice no.",
    date: "Date",
    due: "Pay by",
    billTo: "Bill and deliver to",
    supply: "Place of supply",
    gstin: "GSTIN",
    phone: "Phone",
    item: "Item",
    hsn: "HSN/SAC",
    qty: "Qty",
    rate: "Price",
    gst: "GST",
    amount: "Before tax",
    includes: "Prices include GST",
    taxable: "Before tax",
    cgst: "CGST",
    igst: "IGST",
    taxOn: "{tax} {rate}% on {amount}",
    roundOff: "Round off",
    total: "Total",
    reverse: "Tax payable on reverse charge: No",
    payBy: "Pay by UPI",
    qrAlt: "QR code to pay {amount} by UPI",
    terms: "Terms",
    signFor: "For {shop}",
    sign: "Authorised signature",
    stampPaid: "Paid",
    stampCancelled: "Cancelled",
    actions: "What you can do",
    print: "Print or save as PDF",
    printHint: "To send the invoice itself, save it as a PDF and attach it in WhatsApp or email.",
    markPaid: "Mark as paid",
    markUnpaid: "Not paid after all",
    edit: "Change this invoice",
    cancel: "Cancel this invoice",
    cancelConfirm: "Cancel invoice {number}? It keeps its number and stays in the book, but you can’t collect on it.",
    cancelYes: "Cancel the invoice",
    cancelNo: "Keep it",
    restore: "Bring it back",
    missing: "This invoice isn’t in the book",
    missingText: "Invoices are saved in the browser they were made in, so a link from another phone or computer won’t open one.",
  },

  form: {
    newHeading: "New invoice",
    editHeading: "Change invoice {number}",
    customer: "Customer",
    name: "Name",
    nameHint: "Pick someone you’ve billed before and their details fill in.",
    phone: "WhatsApp number",
    optional: "optional",
    address: "Address",
    state: "State",
    gstin: "GSTIN",
    gstinHint: "Only if they’re registered for GST.",
    details: "Invoice details",
    number: "Invoice number",
    date: "Date",
    due: "Pay by",
    items: "Items",
    itemLegend: "Item {n}",
    item: "What is it?",
    hsn: "HSN/SAC",
    qty: "Quantity",
    unit: "Unit",
    rate: "Price each (₹)",
    gst: "GST",
    addItem: "Add another item",
    removeItem: "Remove",
    removeItemFull: "Remove item {n}",
    inclusive: "My prices already include GST",
    taxSame: "CGST and {tax}",
    taxOther: "IGST",
    beforeTax: "Before tax",
    total: "Total",
    save: "Save invoice",
    saveChanges: "Save changes",
    leave: "Don’t save",
    fix: "Some details need fixing before this can be saved.",
    errors: {
      name: "Enter the customer’s name.",
      phone: "Enter a 10-digit number, or leave it empty.",
      address: "Enter an address. GST rules ask for one when the customer is registered, or the sale is ₹50,000 or more.",
      format: "A GSTIN has 15 characters, like 27AAPFU0939F1ZV.",
      check: "This GSTIN has a typing mistake in it. Check it against their certificate.",
      state: "This GSTIN belongs to a different state from the one picked.",
      numberFormat: "Use up to 16 letters, numbers, hyphens or slashes.",
      numberTaken: "You’ve already used this number this financial year.",
      date: "Pick a date.",
      due: "This can’t be before the invoice date.",
      item: "Say what you sold.",
      hsn: "Use 4, 6 or 8 digits, or leave it empty.",
      qty: "Enter a quantity above 0.",
      rate: "Enter a price above 0, like 450 or 450.50.",
    },
  },

  month: {
    heading: "Monthly GST",
    intro: "The figures your accountant asks for, worked out from your invoices.",
    pick: "Month",
    sales: "Sales before tax",
    cgst: "CGST",
    sgst: "SGST or UTGST",
    igst: "IGST",
    roundOff: "Round off",
    total: "Total billed",
    download: "Download for Excel",
    fileName: "gst-{month}.csv",
    listHeading: "Invoices in {month}",
    columns: { number: "Invoice", customer: "Customer", tax: "GST", total: "Total" },
    cancelled: "Cancelled",
    empty: "Make an invoice and its month will show up here.",
    note: "This adds up your sales invoices only. It doesn’t file a return or count GST you paid on purchases.",
    csv: ["Invoice no.", "Date", "Customer", "GSTIN", "Place of supply", "GST rate %", "Before tax", "CGST", "SGST or UTGST", "IGST", "Invoice total"],
  },

  shop: {
    heading: "Your shop",
    intro: "These details go at the top of every new invoice. Invoices you’ve already made stay as they were.",
    name: "Shop name",
    address: "Address",
    phone: "Phone",
    state: "State",
    gstin: "GSTIN",
    upi: "UPI ID",
    upiHint: "Add one and every new invoice gets a QR code for the exact amount. Left empty here because this shop is made up.",
    prefix: "Invoice numbers start with",
    prefixHint: "The next one will be {number}.",
    dueDays: "Days to pay",
    terms: "Terms printed on the invoice",
    save: "Save shop details",
    saved: "Saved",
    errors: {
      name: "Enter your shop’s name.",
      address: "Enter your shop’s address.",
      phone: "Enter a 10-digit number, or leave it empty.",
      upi: "A UPI ID looks like name@bank.",
      prefix: "Use 1 to 5 letters or numbers.",
      dueDays: "Enter a number of days from 0 to 365.",
    },
    resetHeading: "Start over",
    resetText: "Bring back the sample shop, or empty the book and try it with your own. Both remove every invoice saved in this browser.",
    sample: "Bring back the samples",
    blank: "Empty the book",
    confirmSample: "Replace everything with the sample shop?",
    confirmBlank: "Remove every invoice in this browser?",
    yes: "Yes, go ahead",
    no: "Keep my book",
  },

  notFound: { heading: "This page isn’t in the book", link: "Go to your invoices" },
};

/** Rates most shops use. Check the rate for your own goods: this list doesn't choose for you. */
export const gstRates = [0, 0.25, 3, 5, 18, 40];
export const units = ["pcs", "set", "pair", "metre", "kg", "box", "hour", "visit"];

/** GST state codes */
export const states: [code: string, name: string][] = [
  ["35", "Andaman and Nicobar Islands"],
  ["37", "Andhra Pradesh"],
  ["12", "Arunachal Pradesh"],
  ["18", "Assam"],
  ["10", "Bihar"],
  ["04", "Chandigarh"],
  ["22", "Chhattisgarh"],
  ["26", "Dadra and Nagar Haveli and Daman and Diu"],
  ["07", "Delhi"],
  ["30", "Goa"],
  ["24", "Gujarat"],
  ["06", "Haryana"],
  ["02", "Himachal Pradesh"],
  ["01", "Jammu and Kashmir"],
  ["20", "Jharkhand"],
  ["29", "Karnataka"],
  ["32", "Kerala"],
  ["38", "Ladakh"],
  ["31", "Lakshadweep"],
  ["23", "Madhya Pradesh"],
  ["27", "Maharashtra"],
  ["14", "Manipur"],
  ["17", "Meghalaya"],
  ["15", "Mizoram"],
  ["13", "Nagaland"],
  ["21", "Odisha"],
  ["34", "Puducherry"],
  ["03", "Punjab"],
  ["08", "Rajasthan"],
  ["11", "Sikkim"],
  ["33", "Tamil Nadu"],
  ["36", "Telangana"],
  ["16", "Tripura"],
  ["09", "Uttar Pradesh"],
  ["05", "Uttarakhand"],
  ["19", "West Bengal"],
];
export const stateName = (code: string) => states.find(([c]) => c === code)?.[1] ?? code;

/** The made-up shop. Its GSTIN is built from a dummy PAN, and phone and UPI are empty so nobody real is contacted or paid. */
const sampleSettings: Settings = {
  name: "Mithu & Daughters",
  address: "Shop 4, Weavers’ Lane, Nagpur 440002",
  state: "27",
  gstin: "27AAAAA0000A1Z2",
  phone: "",
  upi: "",
  terms: "Please check the cloth within 7 days. Cut lengths can’t be returned.",
  prefix: "MD",
  dueDays: 15,
};

const party = (name: string, address: string, state: string, gstin = ""): Party => ({ name, address, state, gstin, phone: "" });
const guesthouse = party("Banyan Courtyard Guesthouse", "12 Temple Road, Wardha 442001", "27", "27BBBBB0000B1ZT");
const studio = party("Studio Kapas", "3rd Cross, Indiranagar, Bengaluru 560038", "29", "29CCCCC0000C1ZG");
const cafe = party("The Paper Lantern Café", "FC Road, Pune 411004", "27");
const meher = party("Meher Contractor", "Civil Lines, Nagpur 440001", "27");
const yoga = party("Sunday Yoga Room", "Panjim 403001", "30");

const line = (name: string, hsn: string, qty: number, unit: string, rupees: number, gst = 5): Line => ({
  name, hsn, unit, gst, qtyMilli: qty * 1000, ratePaise: rupees * 100,
});

/** Oldest first. Days are counted back from the day the demo is opened, so it never looks stale. */
const sampleSales: { daysAgo: number; buyer: Party; lines: Line[]; inclusive?: boolean; paidAfter?: number; remindedDaysAgo?: number; cancelled?: boolean }[] = [
  { daysAgo: 58, buyer: cafe, lines: [line("Table runner, indigo block print", "6302", 12, "pcs", 420)], paidAfter: 9 },
  { daysAgo: 47, buyer: studio, lines: [line("Khadi cotton, natural", "5208", 40, "metre", 310), line("Ikat cotton, rust", "5208", 18, "metre", 465)], paidAfter: 15 },
  { daysAgo: 41, buyer: yoga, lines: [line("Cotton floor mat", "5702", 10, "pcs", 890)], cancelled: true },
  { daysAgo: 33, buyer: guesthouse, lines: [line("Bedcover, double, handwoven", "6304", 8, "pcs", 1850), line("Curtain, 7 ft", "6303", 14, "pcs", 940), line("Curtain fitting at site", "9987", 1, "visit", 2500, 18)], remindedDaysAgo: 6 },
  { daysAgo: 24, buyer: meher, lines: [line("Tussar silk stole", "6214", 2, "pcs", 2100)], inclusive: true },
  { daysAgo: 13, buyer: studio, lines: [line("Khadi cotton, natural", "5208", 55, "metre", 310)] },
  { daysAgo: 8, buyer: cafe, lines: [line("Napkin, set of 6", "6302", 10, "set", 360), line("Cushion cover, 16 in", "6304", 16, "pcs", 275)], paidAfter: 5 },
  { daysAgo: 3, buyer: yoga, lines: [line("Cotton floor mat", "5702", 24, "pcs", 890)] },
];

export function sampleBook(): Book {
  const today = todayISO();
  const seller = sellerFrom(sampleSettings);
  const invoices: Invoice[] = [];
  sampleSales.forEach((sale, index) => {
    const date = addDays(today, -sale.daysAgo);
    invoices.push({
      id: `sample-${index + 1}`,
      number: nextNumber(invoices, sampleSettings.prefix, date),
      date,
      due: addDays(date, sampleSettings.dueDays),
      seller,
      buyer: sale.buyer,
      lines: sale.lines,
      inclusive: sale.inclusive ?? false,
      ...(sale.paidAfter !== undefined && { paidOn: addDays(date, sale.paidAfter) }),
      ...(sale.remindedDaysAgo !== undefined && { remindedOn: addDays(today, -sale.remindedDaysAgo) }),
      ...(sale.cancelled && { cancelled: true }),
    });
  });
  return { version: 1, settings: sampleSettings, invoices };
}

export const emptyBook = (settings: Settings): Book => ({ version: 1, settings, invoices: [] });

export function sellerFrom({ name, address, state, gstin, phone, upi, terms }: Settings) {
  return { name, address, state, gstin, phone, upi, terms };
}

/** Fills {gaps} in a sentence */
export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (gap, key) => (key in values ? String(values[key]) : gap));
