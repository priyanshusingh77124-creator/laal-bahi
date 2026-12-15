import { app } from "@/data/app";

export function Footer() {
  return (
    <footer className="bg-cloth-dark text-white print:hidden">
      <p className="mx-auto max-w-5xl px-4 py-6 sm:px-8">
        {app.demo.text}{" "}
        <a href={app.demo.href} target="_blank" rel="noopener" className="inline-block font-semibold underline underline-offset-4">
          {app.demo.link}
          <span className="sr-only"> {app.newTab}</span>
        </a>
      </p>
    </footer>
  );
}
