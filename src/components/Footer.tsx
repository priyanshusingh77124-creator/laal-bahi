import { app } from "@/data/app";
import { HireLink } from "./HireLink";

export function Footer() {
  return (
    <footer className="bg-cloth-dark text-white print:hidden">
      <p className="mx-auto max-w-5xl px-4 py-6 sm:px-8">
        {app.demo.text} <HireLink />
      </p>
    </footer>
  );
}
