import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { app } from "@/data/app";
import { PreviewFor } from "@/components/PreviewFor";
import "./globals.css";

/** Anek Latin cut down to the characters used here (₹ included): 70 KB, where Google's two files are 182 KB */
const anek = localFont({
  src: "../fonts/AnekLatin-subset.woff2",
  variable: "--font-anek",
  weight: "400 800",
  declarations: [{ prop: "font-stretch", value: "82% 112%" }],
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: app.title, template: `%s | ${app.name}` },
  description: app.description,
  openGraph: { title: app.title, description: app.description, type: "website", locale: "en_IN" },
};

export const viewport: Viewport = { themeColor: "#a11a2f" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${anek.variable} antialiased`}>
      <body className="flex min-h-svh flex-col font-sans">
        <a href="#main" className="btn btn-line sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-10">
          {app.skipLink}
        </a>
        <PreviewFor copy={app.preview} />
        <Header />
        <main id="main" className="mx-auto min-h-svh w-full max-w-5xl px-4 pt-8 pb-20 sm:px-8 sm:pt-12 print:min-h-0 print:max-w-none print:p-0">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
