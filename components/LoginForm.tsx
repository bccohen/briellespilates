"use client";

import { useActionState } from "react";
import { loginAction, type LoginFormState } from "@/app/manage/[token]/actions";

const initialState: LoginFormState = {};

export function LoginForm({ token }: { token: string }) {
  const [state, formAction, pending] = useActionState(loginAction.bind(null, token), initialState);

  return (
    <form action={formAction} className="mt-8 space-y-5">
      <div>
        <label htmlFor="password" className="block text-sm font-medium text-foreground-muted">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoFocus
          className="mt-1.5 w-full rounded-xl border border-card-border bg-card px-4 py-2.5 text-card-foreground outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
        />
      </div>

      {state.error && <p className="text-sm font-medium text-white">{state.error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-button-bg px-4 py-3 font-semibold text-button-ink shadow-sm transition hover:bg-button-hover disabled:opacity-60"
      >
        {pending ? "Checking..." : "Log in"}
      </button>
    </form>
  );
}
