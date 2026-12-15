import { InvoiceList } from "@/components/InvoiceList";
import { app } from "@/data/app";

export default function Home() {
  return (
    <>
      <h1 className="text-xl font-semibold">{app.home.heading}</h1>
      <InvoiceList />
    </>
  );
}
