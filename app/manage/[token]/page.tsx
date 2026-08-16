import { notFound, redirect } from "next/navigation";
import { getAdminSession } from "@/lib/session";
import { LoginForm } from "@/components/LoginForm";

export default async function ManageLoginPage(props: PageProps<"/manage/[token]">) {
  const { token } = await props.params;
  if (token !== process.env.ADMIN_LINK_TOKEN) notFound();

  const session = await getAdminSession();
  if (session.isAdmin) redirect(`/manage/${token}/dashboard`);

  return (
    <main className="mx-auto w-full max-w-sm flex-1 px-6 py-14 sm:py-20">
      <h1 className="font-heading text-3xl font-bold text-foreground">Brielle&apos;s dashboard</h1>
      <p className="mt-2 text-foreground-muted">Enter your password to manage the class schedule.</p>
      <LoginForm token={token} />
    </main>
  );
}
