export type Party = {
  name: string;
  address: string;
  /** Two-digit GST state code, e.g. "27" for Maharashtra */
  state: string;
  gstin: string;
  phone: string;
};

export type Seller = Party & {
  upi: string;
  terms: string;
};

export type Settings = Seller & {
  /** Letters at the start of every invoice number */
  prefix: string;
  /** Days a customer gets to pay */
  dueDays: number;
};

/** Quantities are stored in thousandths and money in paise, so totals never drift. */
export type Line = {
  name: string;
  hsn: string;
  qtyMilli: number;
  unit: string;
  ratePaise: number;
  gst: number;
};

export type Invoice = {
  id: string;
  number: string;
  /** yyyy-mm-dd */
  date: string;
  due: string;
  seller: Seller;
  buyer: Party;
  lines: Line[];
  /** True when the typed prices already include GST */
  inclusive: boolean;
  paidOn?: string;
  remindedOn?: string;
  cancelled?: boolean;
};

export type Book = { version: 1; settings: Settings; invoices: Invoice[] };
