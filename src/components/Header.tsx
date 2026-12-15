import Link from "next/link";
import { app } from "@/data/app";
import { NavLinks } from "./NavLinks";

export function Header() {
  return (
    <header className="bg-cloth text-white print:hidden">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-8 px-4 pt-3 sm:px-8 sm:pb-3">
        <Link href="/" className="wide flex min-h-11 items-center text-2xl font-bold">
          {app.name}
        </Link>
        <Link href="/new" className="btn ml-auto bg-white text-cloth hover:bg-copy sm:order-last">
          {app.newInvoice}
        </Link>
        <NavLinks />
      </div>
      <div className="stitch" />
      <div className="h-1.5" />
    </header>
  );
}
