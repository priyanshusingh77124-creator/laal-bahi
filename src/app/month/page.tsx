import type { Metadata } from "next";
import { MonthView } from "@/components/MonthView";
import { app } from "@/data/app";

export const metadata: Metadata = { title: app.month.heading };

export default function MonthPage() {
  return (
    <>
      <h1 className="text-3xl leading-tight font-bold">{app.month.heading}</h1>
      <p className="mt-2 max-w-xl">{app.month.intro}</p>
      <MonthView />
    </>
  );
}
