"use client";

import { useSyncExternalStore } from "react";
import { sampleBook } from "@/data/app";
import type { Book, Invoice } from "./types";

/** The whole book lives in this browser's storage. Nothing is sent to a server. */
const KEY = "laal-bahi";

let book: Book | null = null;
let saveFailed = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

function read(): Book | null {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return saved?.version === 1 && Array.isArray(saved.invoices) && saved.settings ? saved : null;
  } catch {
    return null;
  }
}

function current(): Book {
  book ??= read() ?? sampleBook();
  return book;
}

export function saveBook(next: Book) {
  book = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
    saveFailed = false;
  } catch {
    saveFailed = true;
  }
  notify();
}

export function saveInvoice(invoice: Invoice) {
  const { invoices, ...rest } = current();
  const exists = invoices.some((other) => other.id === invoice.id);
  saveBook({
    ...rest,
    invoices: exists ? invoices.map((other) => (other.id === invoice.id ? invoice : other)) : [...invoices, invoice],
  });
}

function subscribe(listener: () => void) {
  // Another tab changed the book
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY && event.key !== null) return;
    book = null;
    notify();
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Null on the server and until the browser's copy has been read */
export const useBook = () => useSyncExternalStore(subscribe, current, () => null);
export const useSaveFailed = () => useSyncExternalStore(subscribe, () => saveFailed, () => false);
