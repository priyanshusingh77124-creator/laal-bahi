import type { Metadata } from "next";
import { Suspense } from "react";
import { InvoiceView } from "@/components/InvoiceView";
import { app } from "@/data/app";

export const metadata: Metadata = { title: app.invoice.heading };

export default function InvoicePage() {
  return (
    <Suspense fallback={<p className="text-faded">{app.loading}</p>}>
      <InvoiceView />
    </Suspense>
  );
}
