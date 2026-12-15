import type { Metadata } from "next";
import { Suspense } from "react";
import { EditInvoice } from "@/components/InvoiceForm";
import { app } from "@/data/app";

export const metadata: Metadata = { title: app.invoice.edit };

export default function EditPage() {
  return (
    <Suspense fallback={<p className="text-faded">{app.loading}</p>}>
      <EditInvoice />
    </Suspense>
  );
}
