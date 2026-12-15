"use client";

import { useId, useLayoutEffect, useRef, type ReactNode } from "react";

/** The browser's own dialog: it keeps focus inside, closes with Escape and returns focus afterwards */
export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();

  // A layout effect closes it while it is still on the page, so focus can go back where it was
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className="m-auto max-h-[calc(100svh-2rem)] w-[min(34rem,calc(100%-2rem))] overflow-y-auto rounded-md bg-sheet text-ink"
    >
      <div className="p-5 sm:p-7">
        <h2 id={id} className="text-2xl leading-tight font-bold">{title}</h2>
        {children}
      </div>
    </dialog>
  );
}

export function ConfirmDialog({ title, yes, no, onYes, onClose }: { title: string; yes: string; no: string; onYes: () => void; onClose: () => void }) {
  return (
    <Dialog title={title} onClose={onClose}>
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" className="btn btn-line" onClick={onClose}>{no}</button>
        <button
          type="button"
          className="btn btn-main"
          onClick={() => {
            onYes();
            onClose();
          }}
        >
          {yes}
        </button>
      </div>
    </Dialog>
  );
}
