"use client";

import { useEffect, useRef, useState } from "react";

export function ConfirmSubmitForm({
  action,
  confirmMessage,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  children,
  className,
}: {
  action: () => Promise<void>;
  confirmMessage: string;
  confirmLabel?: string;
  cancelLabel?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const confirmedRef = useRef(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  return (
    <>
      <form
        ref={formRef}
        action={action}
        className={className}
        onSubmit={(e) => {
          if (confirmedRef.current) {
            confirmedRef.current = false;
            return;
          }
          e.preventDefault();
          setOpen(true);
        }}
      >
        {children}
      </form>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-6"
        >
          <div className="w-full max-w-sm rounded-2xl bg-card p-6 shadow-lg">
            <p className="text-sm text-card-foreground">{confirmMessage}</p>
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full px-4 py-2 text-sm font-medium text-card-foreground-muted transition hover:text-card-foreground"
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                onClick={() => {
                  confirmedRef.current = true;
                  setOpen(false);
                  formRef.current?.requestSubmit();
                }}
                className="rounded-full bg-button-bg px-4 py-2 text-sm font-semibold text-button-ink transition hover:bg-button-hover"
              >
                {confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
