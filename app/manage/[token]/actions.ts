"use server";

import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/session";

export type LoginFormState = { error?: string };

export async function loginAction(
  token: string,
  _prevState: LoginFormState,
  formData: FormData
): Promise<LoginFormState> {
  const password = String(formData.get("password") ?? "");

  if (!password || password !== process.env.ADMIN_PASSWORD) {
    return { error: "Incorrect password." };
  }

  const session = await getAdminSession();
  session.isAdmin = true;
  await session.save();

  redirect(`/manage/${token}/dashboard`);
}

export async function logoutAction(token: string) {
  const session = await getAdminSession();
  session.destroy();
  redirect(`/manage/${token}`);
}
