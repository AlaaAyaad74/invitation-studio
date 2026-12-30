"use client";

import { useActionState } from "react";
import { loginAction, type ActionState } from "../actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(loginAction, {});
  return (
    <form action={action} className="space-y-4">
      <label className="block text-sm text-ink-muted">
        Password
        <input
          name="password"
          type="password"
          required
          autoFocus
          autoComplete="current-password"
          className="mt-1.5 w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-ink outline-none focus:border-gold"
        />
      </label>
      {state.error ? <p className="text-sm text-rose">{state.error}</p> : null}
      <button
        disabled={pending}
        className="w-full rounded-full bg-ink px-5 py-3 text-white disabled:opacity-60"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
