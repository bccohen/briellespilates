import Link from "next/link";
import { Logo } from "@/components/Logo";
import { getLocale } from "@/lib/i18n";
import { setLocaleAction } from "@/lib/i18n-actions";

export async function SiteHeader() {
  const locale = await getLocale();
  const switchTo = locale === "en" ? "he" : "en";

  const switchLocale = async () => {
    "use server";
    await setLocaleAction(switchTo);
  };

  return (
    <header className="bg-accent shadow-sm">
      <div className="mx-auto flex w-full max-w-3xl items-center justify-between px-6 py-3">
        <Link href="/" className="transition hover:opacity-90">
          <Logo markSize={34} />
        </Link>
        <form action={switchLocale}>
          <button
            type="submit"
            className="rounded-full border border-white/40 px-3 py-1 text-sm font-medium text-white transition hover:bg-white/10"
          >
            {switchTo === "he" ? "עברית" : "English"}
          </button>
        </form>
      </div>
    </header>
  );
}
