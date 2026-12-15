"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { app } from "@/data/app";

export function NavLinks() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="-mx-2 flex w-full gap-1 sm:w-auto">
      {app.nav.map(({ label, href }) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          className="flex min-h-11 items-center px-2 font-medium decoration-2 underline-offset-[6px] hover:underline aria-[current=page]:underline"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
