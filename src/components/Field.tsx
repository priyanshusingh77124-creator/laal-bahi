"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { app } from "@/data/app";

type Base = { label: string; hint?: string; error?: string; optional?: boolean; className?: string };

function useField({ hint, error }: Base) {
  const id = useId();
  const described = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(" ");
  return { id, "aria-invalid": error ? true : undefined, "aria-describedby": described || undefined };
}

function Wrap({ id, label, hint, error, optional, className = "", children }: Base & { id: string; children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block font-medium">
        {label}
        {optional && <span className="font-normal text-faded"> ({app.form.optional})</span>}
      </label>
      {children}
      {error && <p id={`${id}-error`} className="mt-1 font-medium text-cloth">{error}</p>}
      {hint && <p id={`${id}-hint`} className="mt-1 text-[0.9375rem] text-faded">{hint}</p>}
    </div>
  );
}

export function Input({ label, hint, error, optional, className, ...input }: Base & ComponentProps<"input">) {
  const field = useField({ label, hint, error });
  return (
    <Wrap {...{ label, hint, error, optional, className }} id={field.id}>
      <input {...input} {...field} className="field" />
    </Wrap>
  );
}

export function Select({ label, hint, error, optional, className, ...select }: Base & ComponentProps<"select">) {
  const field = useField({ label, hint, error });
  return (
    <Wrap {...{ label, hint, error, optional, className }} id={field.id}>
      <select {...select} {...field} className="field" />
    </Wrap>
  );
}

/** Puts the errors on the page straight away, then moves to the first field with a problem */
export function showErrors(form: HTMLFormElement | null, update: () => void) {
  flushSync(update);
  form?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
}
