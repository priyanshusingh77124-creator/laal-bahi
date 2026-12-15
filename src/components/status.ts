import { app, fill } from "@/data/app";
import { daysBetween, formatDate, todayISO } from "@/lib/dates";
import { statusOf } from "@/lib/invoices";
import type { Invoice } from "@/lib/types";

export function statusText(invoice: Invoice): string {
  const today = todayISO();
  const copy = app.status;
  const status = statusOf(invoice, today);
  if (status === "cancelled") return copy.cancelled;
  if (status === "paid") return fill(copy.paid, { date: formatDate(invoice.paidOn!) });
  const days = daysBetween(today, invoice.due);
  if (days < 0) return days === -1 ? copy.lateOne : fill(copy.late, { days: -days });
  if (days === 0) return copy.dueToday;
  return days === 1 ? copy.dueOne : fill(copy.due, { days });
}

/** Colours follow the copies in a bill book: yellow slip while it waits, red once late, green when paid */
export const stubColour = {
  late: "bg-cloth text-white",
  due: "bg-slip",
  paid: "bg-paid-tint",
  cancelled: "bg-copy text-faded",
};
