import type { Metadata } from "next";
import { ShopView } from "@/components/ShopView";
import { app } from "@/data/app";

export const metadata: Metadata = { title: app.shop.heading };

export default function ShopPage() {
  return (
    <>
      <h1 className="text-3xl leading-tight font-bold">{app.shop.heading}</h1>
      <p className="mt-2 max-w-xl">{app.shop.intro}</p>
      <ShopView />
    </>
  );
}
