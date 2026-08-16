import Link from "next/link";
import { getDictionary } from "@/lib/i18n";

export default async function NotFound() {
  const { t } = await getDictionary();
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-6 py-20 text-center">
      <h1 className="font-heading text-3xl font-bold text-foreground">{t.pageNotFound}</h1>
      <p className="mt-3 text-foreground-muted">{t.noLeadAnywhere}</p>
      <Link
        href="/"
        className="mt-6 rounded-full bg-button-bg px-5 py-2.5 text-sm font-semibold text-button-ink shadow-sm transition hover:bg-button-hover"
      >
        {t.backToScheduleBtn}
      </Link>
    </main>
  );
}
