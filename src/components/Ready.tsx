"use client";

import type { ReactNode } from "react";
import { app } from "@/data/app";
import { useBook, useSaveFailed } from "@/lib/store";
import type { Book } from "@/lib/types";

/** Waits for the browser's saved book, then hands it over */
export function Ready({ children }: { children: (book: Book) => ReactNode }) {
  const book = useBook();
  const saveFailed = useSaveFailed();
  if (!book) return <p className="text-faded">{app.loading}</p>;
  return (
    <>
      {saveFailed && (
        <p role="alert" className="mb-6 bg-slip px-4 py-3 font-medium print:hidden">
          {app.saveFailed}
        </p>
      )}
      {children(book)}
    </>
  );
}
