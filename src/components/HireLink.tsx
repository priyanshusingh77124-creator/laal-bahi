"use client";

import { useSyncExternalStore } from "react";
import { app } from "@/data/app";

const never = () => () => {};

/** Opening the app with ?plain hides this link for the visit, for freelance sites that don't allow contact links. */
function openedPlain(): boolean {
  try {
    if (new URLSearchParams(window.location.search).has("plain")) sessionStorage.setItem("plain", "1");
    return sessionStorage.getItem("plain") === "1";
  } catch {
    return false;
  }
}

export function HireLink() {
  const plain = useSyncExternalStore(never, openedPlain, () => false);
  if (plain) return null;
  return (
    <a href={app.demo.href} target="_blank" rel="noopener" className="inline-block font-semibold underline underline-offset-4">
      {app.demo.link}
      <span className="sr-only"> {app.newTab}</span>
    </a>
  );
}
