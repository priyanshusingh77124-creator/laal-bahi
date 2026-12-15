import type { Metadata } from "next";
import { Suspense } from "react";
import { NewInvoice } from "@/components/InvoiceForm";
import { app } from "@/data/app";

export const metadata: Metadata = { title: app.form.newHeading };

export default function NewPage() {
  return (
    <Suspense fallback={<p className="text-faded">{app.loading}</p>}>
      <NewInvoice />
    </Suspense>
  );
}
