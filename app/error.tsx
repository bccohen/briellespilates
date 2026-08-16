"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const [locale] = useState<"en" | "he">(() =>
    typeof document !== "undefined" && document.cookie.includes("locale=he") ? "he" : "en"
  );

  useEffect(() => {
    console.error(error);
  }, [error]);

  const t =
    locale === "he"
      ? {
          title: "משהו השתבש",
          body: "אירעה שגיאה לא צפויה. אפשר לנסות שוב.",
          retry: "נסו שוב",
          home: "חזרה ללוח הזמנים",
        }
      : {
          title: "Something went wrong",
          body: "An unexpected error occurred. You can try again.",
          retry: "Try again",
          home: "Back to schedule",
        };

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-6 py-20 text-center">
      <h1 className="font-heading text-3xl font-bold text-foreground">{t.title}</h1>
      <p className="mt-3 text-foreground-muted">{t.body}</p>
      <div className="mt-6 flex gap-3">
        <button
          onClick={() => reset()}
          className="rounded-full bg-button-bg px-5 py-2.5 text-sm font-semibold text-button-ink shadow-sm transition hover:bg-button-hover"
        >
          {t.retry}
        </button>
        <Link
          href="/"
          className="rounded-full border border-white/40 px-5 py-2.5 text-sm font-medium text-foreground transition hover:bg-white/10"
        >
          {t.home}
        </Link>
      </div>
    </main>
  );
}
