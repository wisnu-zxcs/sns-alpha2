"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth/client";

const field = "min-h-11 rounded-xl border border-line bg-surface px-3 py-2";

export function SignInForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);
    const data = new FormData(event.currentTarget);
    try {
      const { error: signInError } = await authClient.signIn.email({
        email: String(data.get("email") ?? "").trim(),
        password: String(data.get("password") ?? ""),
      });
      if (signInError) {
        setError("That email and password do not match.");
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setError("Could not sign in. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate={false}>
      <label className="flex flex-col gap-1">
        <span>Email</span>
        <input
          type="email"
          name="email"
          autoComplete="username"
          required
          className={field}
        />
      </label>
      <label className="flex flex-col gap-1">
        <span>Password</span>
        <input
          type="password"
          name="password"
          autoComplete="current-password"
          required
          className={field}
        />
      </label>
      <p role="alert" className="min-h-6 text-sm text-danger-ink">
        {error && <>⚠ {error}</>}
      </p>
      <button
        type="submit"
        disabled={pending}
        className="min-h-11 w-full rounded-xl bg-primary px-5 py-2 font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-60"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
