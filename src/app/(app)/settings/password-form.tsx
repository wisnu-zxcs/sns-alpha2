"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth/client";

const field = "min-h-11 rounded-xl border border-line bg-surface px-3 py-2";

export function PasswordForm() {
  const [status, setStatus] = useState<
    { kind: "idle" } | { kind: "ok" } | { kind: "error"; message: string }
  >({ kind: "idle" });
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const currentPassword = String(data.get("currentPassword") ?? "");
    const newPassword = String(data.get("newPassword") ?? "");
    const confirm = String(data.get("confirm") ?? "");

    if (newPassword.length < 12) {
      setStatus({ kind: "error", message: "Use at least 12 characters." });
      return;
    }
    if (newPassword !== confirm) {
      setStatus({ kind: "error", message: "The new passwords do not match." });
      return;
    }
    setPending(true);
    try {
      const { error } = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      });
      if (error) {
        setStatus({
          kind: "error",
          message: "Could not change the password. Check your current password.",
        });
        return;
      }
      form.reset();
      setStatus({ kind: "ok" });
    } catch {
      setStatus({ kind: "error", message: "Something went wrong. Try again." });
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="space-y-3 rounded-2xl border border-line bg-surface p-5"
    >
      <h2 className="font-serif text-lg font-semibold">Change password</h2>
      <label className="flex flex-col gap-1">
        <span>Current password</span>
        <input
          type="password"
          name="currentPassword"
          autoComplete="current-password"
          required
          className={field}
        />
      </label>
      <label className="flex flex-col gap-1">
        <span>New password (12+ characters)</span>
        <input
          type="password"
          name="newPassword"
          autoComplete="new-password"
          minLength={12}
          required
          className={field}
        />
      </label>
      <label className="flex flex-col gap-1">
        <span>Confirm new password</span>
        <input
          type="password"
          name="confirm"
          autoComplete="new-password"
          minLength={12}
          required
          className={field}
        />
      </label>
      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="min-h-11 rounded-xl bg-primary px-5 py-2 font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-60"
        >
          {pending ? "Changing…" : "Change password"}
        </button>
        <p role="status" aria-live="polite" className="text-sm">
          {status.kind === "ok" && (
            <span className="text-success-ink">
              ✓ Password changed. Other sessions were signed out.
            </span>
          )}
          {status.kind === "error" && (
            <span className="text-danger-ink">⚠ {status.message}</span>
          )}
        </p>
      </div>
    </form>
  );
}
