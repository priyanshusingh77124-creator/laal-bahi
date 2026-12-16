import { InvoiceList } from "@/components/InvoiceList";
import { app } from "@/data/app";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: `${app.name} (demo)`,
  url: "https://laal-bahi.vercel.app",
  description: app.description,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Any",
  creator: { "@type": "Organization", name: "HeadScratch", url: "https://headscratch.vercel.app" },
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <h1 className="text-xl font-semibold">{app.home.heading}</h1>
      <InvoiceList />
    </>
  );
}
